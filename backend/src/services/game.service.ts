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
  type RunStatus,
} from '../types/game';
import { type Locale, resolveLocalizedText } from '../types/i18n';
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

    return {
      id: run.id,
      status: run.status,
      phase: run.phase,
      zone: run.zone,
      zoneLabel: resolveLocalizedText(ZONE_LABELS[run.zone], locale),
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
      availableZones: ZONES_BY_PHASE[run.phase].map((code) => ({
        code,
        label: resolveLocalizedText(ZONE_LABELS[code], locale),
        current: code === run.zone,
      })),
      canGoToClub:
        run.status === 'active' &&
        run.phase === 'pregame' &&
        !pending &&
        run.cash >= CLUB_ENTRY_FEE,
      clubEntryFee: CLUB_ENTRY_FEE,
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
      zone: 'living_room',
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

      if (!isZoneInPhase(zone, run.phase)) {
        throw new HttpError(400, 'Zone is not accessible in the current phase');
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

  async goToClub(runId: number, caller: CallerContext, locale: Locale): Promise<RunView> {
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
      if (run.cash < CLUB_ENTRY_FEE) {
        throw new HttpError(400, 'Not enough cash for the club entry fee');
      }

      run.phase = 'club';
      run.zone = 'dance_floor';
      const nextStats = applyDeltas(
        this.readStats(run),
        {
          minutes: TRANSITION_MINUTES,
          cashDelta: -CLUB_ENTRY_FEE,
          alcoholDelta: 0,
          hypeDelta: 10,
          bladderDelta: 0,
          energyDelta: -5,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'transition', 'go-to-club');
      await this.applyEndingIfNeeded(tx, run);
      await tx.flush();

      return this.serializeRun(tx, run, locale);
    });
  }

  async performAction(
    runId: number,
    consumableCode: string,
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

      const item = await tx.findOne(Consumable, { code: consumableCode });
      if (!item) throw new HttpError(404, 'Action not found');
      if (!item.zones.includes(run.zone)) {
        throw new HttpError(400, 'Action is not available in this zone');
      }

      const cost = run.phase === 'pregame' ? item.pregameCost : item.clubCost;
      if (run.cash < cost) {
        throw new HttpError(400, 'Not enough cash for this action');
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
          alcoholDelta: item.alcoholDelta,
          hypeDelta: item.hypeDelta,
          bladderDelta: item.bladderDelta,
          energyDelta: item.energyDelta,
          friendsDelta: madeNewFriend ? 1 : 0,
        },
        this.getModifiers(run.archetype),
      );
      this.writeStats(run, nextStats);
      this.logTurn(tx, run, 'consumable', item.code);

      await this.applyEndingIfNeeded(tx, run);
      await this.rollRandomEvent(tx, run);
      await tx.flush();

      return this.serializeRun(
        tx,
        run,
        locale,
        resolveLocalizedText(item.name, locale),
        madeNewFriend,
      );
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
