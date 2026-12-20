import { LockMode } from '@mikro-orm/core';
import type { EntityManager } from '@mikro-orm/postgresql';
import { Archetype } from '../entities/Archetype.entity';
import { Consumable } from '../entities/Consumable.entity';
import { Ending } from '../entities/Ending.entity';
import { GameEvent } from '../entities/GameEvent.entity';
import { NightRun } from '../entities/NightRun.entity';
import { TurnLog } from '../entities/TurnLog.entity';
import { User } from '../entities/User.entity';
import { UserEnding } from '../entities/UserEnding.entity';
import { generateGuestToken, hashGuestToken, verifyGuestToken } from '../security/auth';
import { HttpError } from '../shared/http-error';
import {
  type ActionType,
  formatNightClock,
  type GameZone,
  NIGHT_DURATION_MINUTES,
  type NightPhase,
  type NightPlan,
  type NpcRelationState,
  type NpcSubtopic,
  type NpcTopic,
  type RunStatus,
} from '../types/game';
import { type Locale, resolveLocalizedText } from '../types/i18n';
import { evaluateNpcTopicExchange, getNpcProfile, NPC_PROFILES } from './npc-catalog';
import {
  applyDeltas,
  type ArchetypeModifiers,
  calculateScore,
  canSelectChoice,
  CLUB_ENTRY_FEE,
  evaluateEndingCode,
  EVENT_TRIGGER_CHANCE,
  isZoneInPhase,
  MOVE_MINUTES,
  type RunStats,
  TRANSITION_MINUTES,
  ZONE_LABELS,
  ZONES_BY_PHASE,
} from './game-rules';

export interface CallerContext {
  userId?: number;
  guestToken?: string;
}

export interface RunView {
  id: number;
  status: RunStatus;
  phase: NightPhase;
  zone: GameZone;
  zoneLabel: string;
  plan: NightPlan;
  hasId: boolean;
  hasTicket: boolean;
  clock: string;
  minuteOfNight: number;
  maxMinutes: number;
  turnCount: number;
  archetype: {
    code: string;
    name: string;
  };
  stats: {
    alcohol: number;
    hype: number;
    bladder: number;
    energy: number;
    cash: number;
    friends: number;
    score: number;
  };
  availableZones: Array<{ code: GameZone; label: string; current: boolean }>;
  canGoToClub: boolean;
  clubEntryFee: number;
  zoneNpcs: Array<{
    id: string;
    name: string;
    bio: string;
    greeting: string;
    affinity: number;
    befriended: boolean;
    hostile: boolean;
    talkedTopics: string[];
    favoriteTopics?: string[];
  }>;
  availableActions: Array<{
    code: string;
    name: string;
    description: string;
    minutes: number;
    cost: number;
    canAfford: boolean;
    alcoholDelta: number;
    hypeDelta: number;
    bladderDelta: number;
    energyDelta: number;
    isDrink: boolean;
  }>;
  pendingEvent: {
    code: string;
    title: string;
    description: string;
    choices: Array<{
      code: string;
      label: string;
      allowed: boolean;
      lockReason?: 'friends' | 'alcohol' | 'cash';
    }>;
  } | null;
  ending: {
    code: string;
    title: string;
    description: string;
    category: 'victory' | 'defeat';
  } | null;
  lastMessage: string | null;
  madeNewFriend: boolean;
}

export interface NpcDialogueView {
  npcId: string;
  npcName: string;
  topic: NpcTopic;
  playerLine: string;
  npcReply: string;
  affinityBefore: number;
  affinityAfter: number;
  affinityDelta: number;
  becameFriends: boolean;
  fightTriggered: boolean;
  fightOutcome: 'none' | 'friends_saved' | 'scuffle' | 'kicked_out' | 'hospital';
  situationBanner?: string | null;
}

export class GameService {
  constructor(private readonly getEm: () => EntityManager) {}

  private assertOwnership(run: NightRun, caller: CallerContext): void {
    if (run.user) {
      if (caller.userId !== run.user.id) {
        throw new HttpError(404, 'Run not found');
      }
      return;
    }

    if (!run.guestTokenHash || !caller.guestToken) {
      throw new HttpError(404, 'Run not found');
    }

    if (!verifyGuestToken(caller.guestToken, run.guestTokenHash)) {
      throw new HttpError(404, 'Run not found');
    }
  }

  private getModifiers(archetype: Archetype): ArchetypeModifiers {
    return {
      alcoholMultiplier: archetype.alcoholMultiplier,
      hypeMultiplier: archetype.hypeMultiplier,
      recoveryMultiplier: archetype.recoveryMultiplier,
      bladderMultiplier: archetype.bladderMultiplier,
      friendBonusChance: archetype.friendBonusChance,
      deescalateBonus: archetype.deescalateBonus,
    };
  }

  private readStats(run: NightRun): RunStats {
    return {
      minuteOfNight: run.minuteOfNight,
      alcohol: run.alcohol,
      hype: run.hype,
      bladder: run.bladder,
      energy: run.energy,
      cash: run.cash,
      friends: run.friends,
    };
  }

  private writeStats(run: NightRun, stats: RunStats): void {
    run.minuteOfNight = stats.minuteOfNight;
    run.alcohol = stats.alcohol;
    run.hype = stats.hype;
    run.bladder = stats.bladder;
    run.energy = stats.energy;
    run.cash = stats.cash;
    run.friends = stats.friends;
  }

  private logTurn(
    em: EntityManager,
    run: NightRun,
    actionType: ActionType,
    actionCode: string,
    choiceCode?: string,
  ): void {
    run.turnCount += 1;
    em.create(TurnLog, {
      run,
      turnNumber: run.turnCount,
      minuteOfNight: run.minuteOfNight,
      actionType,
      actionCode,
      choiceCode: choiceCode ?? null,
      zone: run.zone,
      createdAt: new Date(),
    });
  }

  private async applyEndingIfNeeded(
    em: EntityManager,
    run: NightRun,
    forcedEndingCode?: string,
  ): Promise<void> {
    const result = evaluateEndingCode(this.readStats(run), forcedEndingCode);
    if (!result) {
      run.score = calculateScore(this.readStats(run), 'active');
      return;
    }

    const ending = await em.findOne(Ending, { code: result.endingCode });
    if (!ending) {
      throw new HttpError(500, `Missing ending configuration: ${result.endingCode}`);
    }

    run.status = result.status;
    run.ending = ending;
    run.pendingEvent = null;
    run.endedAt = new Date();
    run.score = calculateScore(this.readStats(run), result.status);

    if (run.user) {
      const alreadyUnlocked = await em.findOne(UserEnding, {
        user: run.user,
        ending,
      });
      if (!alreadyUnlocked) {
        em.create(UserEnding, {
          user: run.user,
          ending,
          unlockedAt: new Date(),
        });
      }
    }
  }

  private async rollRandomEvent(em: EntityManager, run: NightRun): Promise<void> {
    if (run.status !== 'active' || run.pendingEvent) return;
    if (Math.random() > EVENT_TRIGGER_CHANCE) return;

    const allEvents = await em.find(GameEvent, {});
    const seenLogs = await em.find(
      TurnLog,
      { run, actionType: 'event_choice' },
      { fields: ['actionCode'] },
    );
    const seenCodes = new Set(seenLogs.map((row) => row.actionCode));

    const eligible = allEvents.filter(
      (ev) =>
        !seenCodes.has(ev.code) &&
        ev.phases.includes(run.phase) &&
        ev.zones.includes(run.zone) &&
        run.alcohol >= ev.minAlcohol &&
        run.alcohol <= ev.maxAlcohol &&
        run.minuteOfNight >= ev.minMinute &&
        run.minuteOfNight <= ev.maxMinute,
    );

    if (eligible.length === 0) return;

    const totalWeight = eligible.reduce((sum, ev) => sum + Math.max(1, ev.weight), 0);
    let roll = Math.random() * totalWeight;
    for (const ev of eligible) {
      roll -= Math.max(1, ev.weight);
      if (roll <= 0) {
        run.pendingEvent = ev;
        return;
      }
    }
    run.pendingEvent = eligible[0];
  }

  private async serializeRun(
    em: EntityManager,
    run: NightRun,
    locale: Locale,
    lastMessage: string | null = null,
    madeNewFriend = false,
  ): Promise<RunView> {
    await em.populate(run, ['archetype', 'pendingEvent', 'ending']);
    const consumables = await em.find(Consumable, {}, { orderBy: { id: 'asc' } });
    const zoneConsumables = consumables.filter((item) => item.zones.includes(run.zone));

    const stats = this.readStats(run);
    const pending = run.pendingEvent;
    const relations = run.npcRelations ?? {};
    const allowsHousePregame = run.plan === 'pregame_friends' || run.plan === 'friends';
    const isSoloPlan = run.plan === 'direct_solo' || run.plan === 'solo';
    const isTransitZone = run.zone === 'combi' || run.zone === 'club_entrance';
    const phaseZones: GameZone[] =
      run.phase === 'pregame'
        ? isTransitZone
          ? [run.zone]
          : allowsHousePregame
            ? ZONES_BY_PHASE.pregame
            : ['bedroom']
        : ZONES_BY_PHASE.club;
    const squadIds = new Set(['santi', 'mica', 'tomi']);
    const zoneNpcs = Object.values(NPC_PROFILES)
      .filter(
        (npc) =>
          npc.zones.includes(run.zone) &&
          !(run.zone === 'combi' && isSoloPlan && squadIds.has(npc.id)),
      )
      .map((npc) => {
        const rel = relations[npc.id];
        return {
          id: npc.id,
          name: npc.name,
          bio: resolveLocalizedText(npc.bio, locale),
          greeting: resolveLocalizedText(npc.greeting, locale),
          affinity: rel ? rel.affinity : npc.initialAffinity,
          befriended: rel?.befriended ?? false,
          hostile: rel?.hostile ?? false,
          talkedTopics: rel?.talkedTopics ?? [],
          favoriteTopics: npc.favoriteTopics,
        };
      });

    return {
      id: run.id,
      status: run.status,
      phase: run.phase,
      zone: run.zone,
      zoneLabel: resolveLocalizedText(ZONE_LABELS[run.zone], locale),
      plan: run.plan,
      hasId: run.hasId,
      hasTicket: run.hasTicket,
      clock: formatNightClock(run.minuteOfNight),
      minuteOfNight: run.minuteOfNight,
      maxMinutes: NIGHT_DURATION_MINUTES,
      turnCount: run.turnCount,
      archetype: {
        code: run.archetype.code,
        name: resolveLocalizedText(run.archetype.name, locale),
      },
      stats: {
        alcohol: run.alcohol,
        hype: run.hype,
        bladder: run.bladder,
        energy: run.energy,
        cash: run.cash,
        friends: run.friends,
        score: run.score,
      },
      availableZones: phaseZones.map((code) => ({
        code,
        label: resolveLocalizedText(ZONE_LABELS[code], locale),
        current: code === run.zone,
      })),
      canGoToClub:
        run.status === 'active' && run.phase === 'pregame' && run.plan !== 'pending' && !pending,
      clubEntryFee: CLUB_ENTRY_FEE,
      zoneNpcs,
      availableActions: zoneConsumables.map((item) => {
        const cost = run.phase === 'pregame' ? item.pregameCost : item.clubCost;
        return {
          code: item.code,
          name: resolveLocalizedText(item.name, locale),
          description: resolveLocalizedText(item.description, locale),
          minutes: item.minutes,
          cost,
          canAfford: run.cash >= cost,
          alcoholDelta: item.alcoholDelta,
          hypeDelta: item.hypeDelta,
          bladderDelta: item.bladderDelta,
          energyDelta: item.energyDelta,
          isDrink: item.isDrink,
        };
      }),
      pendingEvent: pending
        ? {
            code: pending.code,
            title: resolveLocalizedText(pending.title, locale),
            description: resolveLocalizedText(pending.description, locale),
            choices: pending.choices.map((choice) => {
              const check = canSelectChoice(choice, stats, run.archetype.deescalateBonus);
              return {
                code: choice.code,
                label: resolveLocalizedText(choice.label, locale),
                allowed: check.allowed,
                ...(check.reason ? { lockReason: check.reason } : {}),
              };
            }),
          }
        : null,
      ending: run.ending
        ? {
            code: run.ending.code,
            title: resolveLocalizedText(run.ending.title, locale),
            description: resolveLocalizedText(run.ending.description, locale),
            category: run.ending.category,
          }
        : null,
      lastMessage,
      madeNewFriend,
    };
  }

  async createRun(
    archetypeCode: string,
    caller: CallerContext,
    locale: Locale,
  ): Promise<{ run: RunView; guestToken?: string }> {
    const em = this.getEm();
    const archetype = await em.findOne(Archetype, { code: archetypeCode });
    if (!archetype) {
      throw new HttpError(404, 'Archetype not found');
    }

    let user: User | null = null;
    let guestToken: string | undefined;
    let guestTokenHash: string | null = null;

    if (caller.userId) {
      user = await em.findOne(User, { id: caller.userId });
      if (!user) throw new HttpError(401, 'Session expired');
    } else {
      guestToken = generateGuestToken();
      guestTokenHash = hashGuestToken(guestToken);
    }

    const run = em.create(NightRun, {
      user,
      guestTokenHash,
      archetype,
      phase: 'pregame',
      zone: 'bedroom',
      plan: 'pending',
      hasId: false,
      hasTicket: false,
      minuteOfNight: 0,
      turnCount: 0,
      alcohol: 0,
      hype: archetype.startingHype,
      bladder: 10,
      energy: archetype.startingEnergy,
      cash: archetype.startingCash,
      friends: archetype.startingFriends,
      score: 0,
      status: 'active',
      startedAt: new Date(),
    });
    run.score = calculateScore(this.readStats(run), 'active');

    await em.persist(run).flush();

    const view = await this.serializeRun(em, run, locale);
    return guestToken ? { run: view, guestToken } : { run: view };
  }

  async getRun(runId: number, caller: CallerContext, locale: Locale): Promise<RunView> {
    const em = this.getEm();
    const run = await em.findOne(NightRun, { id: runId });
    if (!run) throw new HttpError(404, 'Run not found');
    this.assertOwnership(run, caller);
    return this.serializeRun(em, run, locale);
  }

  private assertActiveAndNoPendingEvent(run: NightRun): void {
    if (run.status !== 'active') {
      throw new HttpError(409, 'This run has already ended');
    }
    if (run.pendingEvent) {
      throw new HttpError(409, 'Resolve the pending event before taking another action');
    }
  }

  async move(
    runId: number,
    zone: GameZone,
    caller: CallerContext,
    locale: Locale,
  ): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      await tx.populate(run, ['archetype']);

      if (run.zone === 'combi' || run.zone === 'club_entrance') {
        throw new HttpError(
          400,
          locale === 'es'
            ? 'Ya saliste de tu casa rumbo al boliche'
            : 'You already left home for the club',
        );
      }
      if (!isZoneInPhase(zone, run.phase)) {
        throw new HttpError(400, 'Zone is not accessible in the current phase');
      }
      if (run.phase === 'pregame') {
        if (run.plan === 'pending') {
          throw new HttpError(
            400,
            locale === 'es'
              ? 'Primero organizá el plan en tu celular [P]'
              : 'Organize your night plan on your phone [P] first',
          );
        }
        const allowsHousePregame = run.plan === 'pregame_friends' || run.plan === 'friends';
        if (!allowsHousePregame && zone !== 'bedroom') {
          throw new HttpError(
            400,
            locale === 'es'
              ? 'Elegiste salir directo al boliche sin previa en casa'
              : 'You chose to head straight to the club without a house pre-game',
          );
        }
      }
      if (run.zone === zone) {
        return this.serializeRun(tx, run, locale);
      }

      run.zone = zone;
      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes: MOVE_MINUTES,
          cashDelta: 0,
          alcoholDelta: 0,
          hypeDelta: 0,
          bladderDelta: 0,
          energyDelta: 0,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'move', zone);
      await this.applyEndingIfNeeded(tx, run);
      await tx.flush();

      return this.serializeRun(tx, run, locale);
    });
  }

  async choosePlan(
    runId: number,
    plan: Exclude<NightPlan, 'pending'>,
    caller: CallerContext,
    locale: Locale,
  ): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      await tx.populate(run, ['archetype']);

      if (run.plan !== 'pending') {
        throw new HttpError(409, 'Night plan was already chosen');
      }

      const normalizedPlan: Exclude<NightPlan, 'pending'> =
        plan === 'friends' ? 'pregame_friends' : plan === 'solo' ? 'direct_solo' : plan;

      run.plan = normalizedPlan;
      let madeFriend = false;
      let msg = '';

      if (normalizedPlan === 'pregame_friends') {
        run.friends += 1;
        run.hype += 8;
        madeFriend = true;
        msg =
          locale === 'es'
            ? 'Plan confirmado: ¡previa en casa con los pibes! Salí al living (+1 amigo, +8 hype)'
            : 'Plan set: house pre-game with the squad! Head to the living room (+1 friend, +8 hype)';
      } else if (normalizedPlan === 'direct_friends') {
        run.friends += 1;
        run.hype += 6;
        run.energy = Math.min(100, run.energy + 10);
        madeFriend = true;
        msg =
          locale === 'es'
            ? 'Plan confirmado: ¡directo al boliche con los pibes! Agarrá DNI + entrada QR y salí por la puerta.'
            : 'Plan set: straight to the club with the squad! Grab your ID + QR ticket and head out.';
      } else {
        run.cash += 15;
        run.hype += 4;
        msg =
          locale === 'es'
            ? 'Plan confirmado: directo al boliche solo (+$15 ahorrados). Agarrá DNI + QR y salí.'
            : 'Plan set: straight to the club solo (+$15 saved). Grab your ID + QR and head out.';
      }

      run.score = calculateScore(this.readStats(run), 'active');
      this.logTurn(tx, run, 'transition', `plan:${normalizedPlan}`);
      await tx.flush();

      return this.serializeRun(tx, run, locale, msg, madeFriend);
    });
  }

  async pickupId(runId: number, caller: CallerContext, locale: Locale): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      if (run.zone !== 'bedroom') {
        throw new HttpError(400, 'Your ID is in your bedroom');
      }
      if (run.hasId) {
        return this.serializeRun(tx, run, locale);
      }

      run.hasId = true;
      this.logTurn(tx, run, 'transition', 'pickup-id');
      await tx.flush();

      const msg =
        locale === 'es' ? 'Agarraste tu DNI. ¡No lo pierdas!' : 'Grabbed your ID. Do not lose it!';
      return this.serializeRun(tx, run, locale, msg);
    });
  }

  async buyTicket(runId: number, caller: CallerContext, locale: Locale): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      if (run.phase !== 'pregame') {
        throw new HttpError(409, 'You already left for the club');
      }
      if (run.hasTicket) {
        return this.serializeRun(tx, run, locale);
      }
      if (run.cash < CLUB_ENTRY_FEE) {
        throw new HttpError(400, 'Not enough cash for the club ticket');
      }

      run.cash -= CLUB_ENTRY_FEE;
      run.hasTicket = true;
      run.score = calculateScore(this.readStats(run), 'active');
      this.logTurn(tx, run, 'transition', 'buy-ticket');
      await tx.flush();

      const msg =
        locale === 'es'
          ? `¡Entrada QR comprada! (-$${CLUB_ENTRY_FEE})`
          : `QR club ticket purchased! (-$${CLUB_ENTRY_FEE})`;
      return this.serializeRun(tx, run, locale, msg);
    });
  }

  async boardCombi(runId: number, caller: CallerContext, locale: Locale): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      await tx.populate(run, ['archetype']);

      if (run.phase !== 'pregame' || run.zone === 'combi' || run.zone === 'club_entrance') {
        throw new HttpError(409, 'You already boarded the party van');
      }
      if (run.plan === 'pending') {
        throw new HttpError(
          400,
          locale === 'es'
            ? 'Primero organizá el plan en tu celular [P]'
            : 'Organize your night plan on your phone [P] first',
        );
      }

      const isDirect =
        run.plan === 'direct_friends' || run.plan === 'direct_solo' || run.plan === 'solo';
      const minutes = isDirect ? Math.max(15, 65 - run.minuteOfNight) : 15;

      run.zone = 'combi';
      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes,
          cashDelta: 0,
          alcoholDelta: -2,
          hypeDelta: 6,
          bladderDelta: 3,
          energyDelta: -2,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'transition', 'board-combi');
      await this.applyEndingIfNeeded(tx, run);
      await tx.flush();

      const msg =
        locale === 'es'
          ? '¡Subiste a la combi rumbo al boliche! Podés levantarte del asiento, tomar y compartir vaso.'
          : 'Boarded the party van! Stand up from your seat, grab a drink and share your cup.';
      return this.serializeRun(tx, run, locale, msg);
    });
  }

  async exitCombi(runId: number, caller: CallerContext, locale: Locale): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      await tx.populate(run, ['archetype']);

      if (run.zone !== 'combi') {
        throw new HttpError(400, 'You are not inside the party van');
      }

      run.zone = 'club_entrance';
      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes: 10,
          cashDelta: 0,
          alcoholDelta: -2,
          hypeDelta: 5,
          bladderDelta: 2,
          energyDelta: -2,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'transition', 'exit-combi');
      await this.applyEndingIfNeeded(tx, run);
      await tx.flush();

      const msg =
        locale === 'es'
          ? 'Te bajaste en la cuadra del boliche. Caminá hasta la entrada donde están los patovicas.'
          : 'Stepped out on the club block. Walk up to the bouncers at the entrance.';
      return this.serializeRun(tx, run, locale, msg);
    });
  }

  async shareDrink(
    runId: number,
    npcId: string,
    drinkCode: string,
    caller: CallerContext,
    locale: Locale,
  ): Promise<{ run: RunView; reply: string; affinityAfter: number; becameFriends: boolean }> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      await tx.populate(run, ['archetype']);

      const profile = getNpcProfile(npcId);
      if (!profile || !profile.zones.includes(run.zone)) {
        throw new HttpError(404, 'That person is not nearby');
      }

      if (npcId === 'marcos' || npcId === 'rolo') {
        const bouncerMsg =
          locale === 'es'
            ? `${profile.name}: "Estoy trabajando flaco, no se entra con vaso a la fila."`
            : `${profile.name}: "I am on duty pal, no open cups in the entry line."`;
        const view = await this.serializeRun(tx, run, locale, bouncerMsg);
        return {
          run: view,
          reply: bouncerMsg,
          affinityAfter: profile.initialAffinity,
          becameFriends: false,
        };
      }

      const relations = { ...(run.npcRelations ?? {}) };
      const current: NpcRelationState = relations[npcId] ?? {
        affinity: profile.initialAffinity,
        befriended: false,
        hostile: false,
        talkedTopics: [],
      };

      if (current.hostile) {
        const hostileMsg =
          locale === 'es'
            ? `${profile.name} te rechazó el vaso porque está todo mal con vos.`
            : `${profile.name} refused your cup after your earlier disrespect.`;
        const view = await this.serializeRun(tx, run, locale, hostileMsg);
        return {
          run: view,
          reply: hostileMsg,
          affinityAfter: current.affinity,
          becameFriends: false,
        };
      }

      const isSoft = drinkCode === 'water' || drinkCode === 'energy-drink';
      const boost = isSoft ? 11 : 16;
      const affinityAfter = Math.max(0, Math.min(100, current.affinity + boost));
      let becameFriends = false;
      let friendsDelta = 0;
      let hypeDelta = 7;

      const nextRel: NpcRelationState = {
        ...current,
        affinity: affinityAfter,
      };

      if (!nextRel.befriended && affinityAfter >= 80) {
        nextRel.befriended = true;
        becameFriends = true;
        friendsDelta = 1;
        hypeDelta += 10;
      }

      relations[npcId] = nextRel;
      run.npcRelations = relations;

      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes: 4,
          cashDelta: 0,
          alcoholDelta: 0,
          hypeDelta,
          bladderDelta: 0,
          energyDelta: -1,
          friendsDelta,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'share_drink', `${npcId}:${drinkCode}`);
      await this.applyEndingIfNeeded(tx, run);
      await tx.flush();

      const reply = becameFriends
        ? locale === 'es'
          ? `¡Compartiste tu vaso con ${profile.name} y pegaron alta onda! (+16% agrado, +1 Amigo)`
          : `Shared your cup with ${profile.name} and bonded instantly! (+16% affinity, +1 Friend)`
        : locale === 'es'
          ? `Compartiste el vaso con ${profile.name}: "¡Gracias genio, está buenísimo!" (+${boost}% agrado)`
          : `Shared your cup with ${profile.name}: "Cheers legend, tastes great!" (+${boost}% affinity)`;

      const view = await this.serializeRun(tx, run, locale, reply, becameFriends);
      return {
        run: view,
        reply,
        affinityAfter,
        becameFriends,
      };
    });
  }

  async goToClub(
    runId: number,
    caller: CallerContext,
    locale: Locale,
    busChoice?: 'chat' | 'drink' | 'rest',
  ): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      await tx.populate(run, ['archetype']);

      if (run.phase !== 'pregame') {
        throw new HttpError(409, 'You are already at the club');
      }
      if (run.plan === 'pending') {
        throw new HttpError(
          400,
          locale === 'es'
            ? 'Primero organizá el plan en tu celular [P]'
            : 'Organize your night plan on your phone [P] first',
        );
      }

      const isAtDoor = run.zone === 'club_entrance';
      const isDirect =
        run.plan === 'direct_friends' || run.plan === 'direct_solo' || run.plan === 'solo';
      const travelMinutes = isAtDoor
        ? 5
        : isDirect
          ? Math.max(TRANSITION_MINUTES, 80 - run.minuteOfNight)
          : TRANSITION_MINUTES;

      // Bus ride deltas
      let alcoholDelta = 0;
      let hypeDelta = 10;
      let bladderDelta = 0;
      let energyDelta = -5;
      let friendsDelta = 0;
      if (busChoice === 'chat') {
        hypeDelta += 10;
        alcoholDelta -= 3;
        if (Math.random() < 0.65) friendsDelta = 1;
      } else if (busChoice === 'drink') {
        alcoholDelta += 16;
        hypeDelta += 12;
        bladderDelta += 14;
      } else if (busChoice === 'rest') {
        alcoholDelta -= 10;
        energyDelta += 10;
      }

      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes: travelMinutes,
          cashDelta: 0,
          alcoholDelta,
          hypeDelta,
          bladderDelta,
          energyDelta,
          friendsDelta,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'transition', `go-to-club:${busChoice ?? 'none'}`);

      // Bouncer checks ID and QR ticket at the door!
      if (!run.hasId) {
        await this.applyEndingIfNeeded(tx, run, 'no-id');
        await tx.flush();
        return this.serializeRun(tx, run, locale);
      }
      if (!run.hasTicket) {
        await this.applyEndingIfNeeded(tx, run, 'no-ticket');
        await tx.flush();
        return this.serializeRun(tx, run, locale);
      }

      run.phase = 'club';
      run.zone = 'dance_floor';
      await this.applyEndingIfNeeded(tx, run);
      await tx.flush();

      const msg =
        locale === 'es'
          ? 'El patovica revisó tu DNI y QR. ¡Bienvenido al boliche!'
          : 'The bouncer checked your ID and QR ticket. Welcome to the club!';
      return this.serializeRun(tx, run, locale, msg, friendsDelta > 0);
    });
  }

  async performAction(
    runId: number,
    consumableCode: string,
    caller: CallerContext,
    locale: Locale,
    mixRatio?: number,
    pace: 'slow' | 'normal' | 'fast' = 'normal',
    drinkFraction = 1,
  ): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      await tx.populate(run, ['archetype']);

      const item = await tx.findOne(Consumable, { code: consumableCode });
      if (!item) throw new HttpError(404, 'Action not found');
      if (!item.zones.includes(run.zone)) {
        throw new HttpError(400, 'Action is not available in this zone');
      }

      const cost = run.phase === 'pregame' ? item.pregameCost : item.clubCost;
      if (run.cash < cost) {
        throw new HttpError(400, 'Not enough cash for this action');
      }

      const MIXABLE_DRINKS: Record<string, { es: string; en: string }> = {
        fernet: { es: 'Coca-Cola', en: 'Cola' },
        vodka: { es: 'jugo', en: 'juice' },
        'red-wine': { es: 'gaseosa', en: 'soda' },
        'white-wine': { es: 'soda', en: 'soda' },
      };

      let alcoholDelta = item.alcoholDelta;
      let hypeDelta = item.hypeDelta;
      let bladderDelta = item.bladderDelta;
      let energyDelta = item.energyDelta;
      let message = resolveLocalizedText(item.name, locale);
      const mixer = MIXABLE_DRINKS[item.code];

      if (mixer && typeof mixRatio === 'number') {
        const clamped = Math.max(0, Math.min(100, Math.round(mixRatio)));
        const mixerPct = 100 - clamped;
        const ratio = clamped / 100;
        const baseName = resolveLocalizedText(item.name, locale);
        const mixerName = mixer[locale];

        if (clamped === 0) {
          alcoholDelta = 0;
          hypeDelta = 2;
          bladderDelta = 14;
          energyDelta = 6;
          message =
            locale === 'es'
              ? `Te serviste solo ${mixerName} (0/100)`
              : `Poured pure ${mixerName} (0/100)`;
        } else {
          const multiplier = (clamped / 40) * (1 + Math.max(0, ratio - 0.5) * 0.45);
          alcoholDelta = Math.round(item.alcoholDelta * multiplier);
          hypeDelta = Math.round(item.hypeDelta * (0.55 + ratio * 0.75));
          energyDelta = item.energyDelta - (clamped >= 85 ? 8 : 0);

          if (clamped === 100) {
            message =
              locale === 'es'
                ? `¡Te clavaste ${baseName} 100% PURO! (+${alcoholDelta}% alcohol)`
                : `Downed 100% NEAT ${baseName}! (+${alcoholDelta}% alcohol)`;
          } else {
            message =
              locale === 'es'
                ? `Te armaste ${baseName} ${clamped}/${mixerPct} con ${mixerName} (+${alcoholDelta}% alcohol)`
                : `Mixed ${baseName} ${clamped}/${mixerPct} with ${mixerName} (+${alcoholDelta}% alcohol)`;
          }
        }
      }

      if (item.isDrink && alcoholDelta > 0) {
        const paceMultiplier = pace === 'fast' ? 1.4 : pace === 'slow' ? 0.72 : 1;
        alcoholDelta = Math.max(1, Math.round(alcoholDelta * paceMultiplier));
        if (pace === 'fast') {
          message += locale === 'es' ? ' · ¡Muy rápido! Te pegó fuerte' : ' · Too fast! Hit hard';
        } else if (pace === 'slow') {
          message += locale === 'es' ? ' · Despacio, bien controlado' : ' · Slow & steady';
        }
      }

      if (item.isDrink && drinkFraction < 0.99) {
        const clampedFrac = Math.max(0.1, Math.min(1, drinkFraction));
        alcoholDelta = Math.round(alcoholDelta * clampedFrac);
        bladderDelta = Math.max(2, Math.round(bladderDelta * clampedFrac));
        message +=
          locale === 'es'
            ? ' · Compartiste el vaso (menos alcohol para vos)'
            : ' · Shared your cup (less alcohol for you)';
      }

      const friendRollChance = Math.min(
        0.95,
        item.friendChance > 0 ? item.friendChance + run.archetype.friendBonusChance : 0,
      );
      const madeNewFriend = friendRollChance > 0 && Math.random() < friendRollChance;

      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes: item.minutes,
          cashDelta: -cost,
          alcoholDelta,
          hypeDelta,
          bladderDelta,
          energyDelta,
          friendsDelta: madeNewFriend ? 1 : 0,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      const logCode =
        mixer && typeof mixRatio === 'number' ? `${item.code}:${mixRatio}` : item.code;
      this.logTurn(tx, run, 'consumable', logCode);

      await this.applyEndingIfNeeded(tx, run);
      await this.rollRandomEvent(tx, run);
      await tx.flush();

      return this.serializeRun(tx, run, locale, message, madeNewFriend);
    });
  }

  async talkToNpc(
    runId: number,
    npcId: string,
    topic: NpcTopic,
    caller: CallerContext,
    locale: Locale,
    subtopic?: NpcSubtopic,
  ): Promise<{ run: RunView; dialogue: NpcDialogueView }> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      this.assertActiveAndNoPendingEvent(run);
      await tx.populate(run, ['archetype']);

      const profile = getNpcProfile(npcId);
      if (!profile || !profile.zones.includes(run.zone)) {
        throw new HttpError(404, 'That person is not in this area');
      }

      const relations = { ...(run.npcRelations ?? {}) };
      const current: NpcRelationState = relations[npcId] ?? {
        affinity: profile.initialAffinity,
        befriended: false,
        hostile: false,
        talkedTopics: [],
      };

      const affinityBefore = current.affinity;

      const isRudeAttempt =
        topic === 'rude' ||
        Boolean(subtopic && (subtopic.endsWith('_mock') || subtopic === 'rude_direct'));

      if (current.hostile && !isRudeAttempt) {
        const blockedReply =
          locale === 'es'
            ? 'Ni me hables, ya tiraste cualquiera recién. Cortala acá.'
            : 'Do not even talk to me after that disrespect. Walk away.';
        const view = await this.serializeRun(tx, run, locale);
        return {
          run: view,
          dialogue: {
            npcId: profile.id,
            npcName: profile.name,
            topic,
            playerLine:
              locale === 'es' ? 'Che, pará, hablemos bien...' : 'Hey, wait, let us talk...',
            npcReply: blockedReply,
            affinityBefore,
            affinityAfter: affinityBefore,
            affinityDelta: 0,
            becameFriends: false,
            fightTriggered: false,
            fightOutcome: 'none',
          },
        };
      }

      const talkKey = subtopic ?? topic;
      const alreadyTalked = current.talkedTopics.includes(talkKey);
      const exchange = evaluateNpcTopicExchange(
        profile,
        topic,
        alreadyTalked,
        run.alcohol,
        subtopic,
      );
      const affinityAfter = Math.max(0, Math.min(100, affinityBefore + exchange.affinityDelta));
      const actualDelta = affinityAfter - affinityBefore;

      let hypeDelta = exchange.hypeDelta;
      let energyDelta = -3;
      let minutes = 8;
      let friendsDelta = 0;
      let becameFriends = false;
      let fightTriggered = false;
      let fightOutcome: NpcDialogueView['fightOutcome'] = 'none';
      let forcedEndingCode: string | undefined;

      let replyText = resolveLocalizedText(exchange.reply, locale);
      const playerLine = resolveLocalizedText(exchange.playerLine, locale);

      const nextRel: NpcRelationState = {
        affinity: affinityAfter,
        befriended: current.befriended,
        hostile: current.hostile,
        talkedTopics: alreadyTalked ? current.talkedTopics : [...current.talkedTopics, talkKey],
      };

      let situationBanner: string | null = null;
      if (!nextRel.befriended && !nextRel.hostile && affinityAfter >= 80) {
        nextRel.befriended = true;
        becameFriends = true;
        friendsDelta = 1;
        hypeDelta += 10;
        replyText +=
          locale === 'es'
            ? ' ¡Me caíste genial, sumate a nuestro grupo esta noche!'
            : ' You are awesome, roll with us tonight!';
        situationBanner =
          locale === 'es'
            ? `★ ¡Pegaste re buena onda con ${profile.name}! (+1 Amigo)`
            : `★ You hit it off with ${profile.name}! (+1 Friend)`;
      }

      const provokesFight =
        (isRudeAttempt &&
          (current.hostile ||
            affinityAfter <= 28 ||
            (profile.temperament === 'hothead' && affinityAfter <= 36) ||
            (run.alcohol >= 58 && affinityAfter <= 40))) ||
        affinityAfter <= 15;

      if (provokesFight) {
        fightTriggered = true;
        nextRel.hostile = true;
        minutes = 14;

        if (npcId === 'marcos' || npcId === 'rolo') {
          fightOutcome = 'kicked_out';
          forcedEndingCode = 'kicked-out';
          replyText =
            locale === 'es'
              ? '¿Me venís a faltar el respeto en la puerta? Olvidate, hoy acá no entrás. ¡Afuera!'
              : 'Disrespecting door security? Forget it, you are not getting in tonight. Step out!';
          situationBanner =
            locale === 'es'
              ? '🚨 Los patovicas te sacaron de la fila.'
              : '🚨 The bouncers kicked you out of the line.';
        } else if (run.friends >= 2) {
          fightOutcome = 'friends_saved';
          hypeDelta -= 10;
          energyDelta -= 8;
          situationBanner =
            locale === 'es'
              ? '⚠️ ¡Se picó todo y casi se van a las piñas, pero tus amigos te frenaron a tiempo!'
              : '⚠️ A fight nearly broke out, but your friends stepped in and pulled you back!';
        } else if (run.alcohol >= 55 || current.hostile || run.energy <= 25) {
          if (run.phase === 'club' && Math.random() < 0.55) {
            fightOutcome = 'kicked_out';
            forcedEndingCode = 'kicked-out';
          } else {
            fightOutcome = 'hospital';
            forcedEndingCode = 'er-visit';
          }
        } else {
          fightOutcome = 'scuffle';
          hypeDelta -= 16;
          energyDelta -= 24;
          situationBanner =
            locale === 'es'
              ? '💥 ¡Se empujaron y ligaste un golpe por estar sin amigos cerca (-24% energía)! Una más y terminás afuera.'
              : '💥 Shoves turned ugly and you took a hit with no friends nearby (-24% energy)! One more and your night is over.';
        }
      }

      relations[npcId] = nextRel;
      run.npcRelations = relations;

      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes,
          cashDelta: 0,
          alcoholDelta: -2,
          hypeDelta,
          bladderDelta: 2,
          energyDelta,
          friendsDelta,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'npc_talk', `${npcId}:${talkKey}`);

      await this.applyEndingIfNeeded(tx, run, forcedEndingCode);
      await tx.flush();

      const summaryMsg = becameFriends
        ? locale === 'es'
          ? `¡Pegaste re buena onda con ${profile.name}! (+1 amigo)`
          : `Hit it off with ${profile.name}! (+1 friend)`
        : fightTriggered
          ? locale === 'es'
            ? `¡Tensión y pelea con ${profile.name}!`
            : `Fight broke out with ${profile.name}!`
          : `${profile.name}: "${replyText}"`;

      const view = await this.serializeRun(tx, run, locale, summaryMsg, becameFriends);
      return {
        run: view,
        dialogue: {
          npcId: profile.id,
          npcName: profile.name,
          topic,
          playerLine,
          npcReply: replyText,
          affinityBefore,
          affinityAfter,
          affinityDelta: actualDelta,
          becameFriends,
          fightTriggered,
          fightOutcome,
          situationBanner,
        },
      };
    });
  }

  async resolveEventChoice(
    runId: number,
    choiceCode: string,
    caller: CallerContext,
    locale: Locale,
  ): Promise<RunView> {
    return this.getEm().transactional(async (tx) => {
      const run = await tx.findOne(
        NightRun,
        { id: runId },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!run) throw new HttpError(404, 'Run not found');
      this.assertOwnership(run, caller);
      if (run.status !== 'active') {
        throw new HttpError(409, 'This run has already ended');
      }
      await tx.populate(run, ['archetype', 'pendingEvent']);

      const event = run.pendingEvent;
      if (!event) {
        throw new HttpError(409, 'There is no pending event to resolve');
      }

      const choice = event.choices.find((c) => c.code === choiceCode);
      if (!choice) {
        throw new HttpError(404, 'Event choice not found');
      }

      const check = canSelectChoice(choice, this.readStats(run), run.archetype.deescalateBonus);
      if (!check.allowed) {
        throw new HttpError(400, `Requirement not met: ${check.reason}`);
      }

      run.pendingEvent = null;

      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes: choice.minutesDelta ?? 0,
          cashDelta: choice.cashDelta ?? 0,
          alcoholDelta: choice.alcoholDelta ?? 0,
          hypeDelta: choice.hypeDelta ?? 0,
          bladderDelta: choice.bladderDelta ?? 0,
          energyDelta: choice.energyDelta ?? 0,
          friendsDelta: choice.friendsDelta ?? 0,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'event_choice', event.code, choice.code);

      await this.applyEndingIfNeeded(tx, run, choice.endingCode);
      await tx.flush();

      return this.serializeRun(
        tx,
        run,
        locale,
        resolveLocalizedText(choice.outcomeText, locale),
        (choice.friendsDelta ?? 0) > 0,
      );
    });
  }

  async getSummary(runId: number, caller: CallerContext, locale: Locale) {
    const em = this.getEm();
    const run = await em.findOne(NightRun, { id: runId });
    if (!run) throw new HttpError(404, 'Run not found');
    this.assertOwnership(run, caller);
    await em.populate(run, ['archetype', 'ending']);

    const choiceLogs = await em.find(
      TurnLog,
      { run, actionType: 'event_choice' },
      { orderBy: { turnNumber: 'asc' } },
    );

    const events = await em.find(GameEvent, {});
    const eventsByCode = new Map(events.map((ev) => [ev.code, ev]));

    const choices = await Promise.all(
      choiceLogs.map(async (log) => {
        const total = await em.count(TurnLog, {
          actionType: 'event_choice',
          actionCode: log.actionCode,
        });
        const same = await em.count(TurnLog, {
          actionType: 'event_choice',
          actionCode: log.actionCode,
          choiceCode: log.choiceCode,
        });
        const event = eventsByCode.get(log.actionCode);
        const choice = event?.choices.find((c) => c.code === log.choiceCode);
        return {
          clock: formatNightClock(log.minuteOfNight),
          eventCode: log.actionCode,
          eventTitle: event ? resolveLocalizedText(event.title, locale) : log.actionCode,
          choiceCode: log.choiceCode,
          choiceLabel: choice ? resolveLocalizedText(choice.label, locale) : log.choiceCode,
          percentage: total > 0 ? Math.round((same / total) * 100) : 100,
        };
      }),
    );

    return {
      run: await this.serializeRun(em, run, locale),
      choices,
    };
  }

  async getLeaderboard(locale: Locale) {
    const em = this.getEm();
    const runs = await em.find(
      NightRun,
      { user: { $ne: null }, status: { $in: ['won', 'lost'] } },
      {
        orderBy: { score: 'desc', endedAt: 'asc' },
        limit: 15,
        populate: ['user', 'archetype', 'ending'],
      },
    );

    return runs.map((run, index) => ({
      rank: index + 1,
      username: run.user?.username ?? 'player',
      archetype: resolveLocalizedText(run.archetype.name, locale),
      ending: run.ending ? resolveLocalizedText(run.ending.title, locale) : null,
      status: run.status,
      score: run.score,
      friends: run.friends,
      endedAt: run.endedAt,
    }));
  }
}
