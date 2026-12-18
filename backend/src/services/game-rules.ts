import {
  type EventChoice,
  type GameZone,
  NIGHT_DURATION_MINUTES,
  type NightPhase,
} from '../types/game';
import type { LocalizedText } from '../types/i18n';

export const CLUB_ENTRY_FEE = 15;
export const MOVE_MINUTES = 5;
export const TRANSITION_MINUTES = 25;
export const EVENT_TRIGGER_CHANCE = 0.45;
export const DEESCALATE_ALCOHOL_BONUS = 15;

export const ZONES_BY_PHASE: Record<NightPhase, GameZone[]> = {
  pregame: ['bedroom', 'living_room', 'kitchen', 'pregame_restroom', 'pregame_patio'],
  club: ['dance_floor', 'bar', 'club_restroom', 'club_patio', 'food_stand'],
};

export const ZONE_LABELS: Record<GameZone, LocalizedText> = {
  bedroom: { es: 'Tu habitación', en: 'Your bedroom' },
  living_room: { es: 'Living', en: 'Living room' },
  kitchen: { es: 'Cocina / Heladera', en: 'Kitchen / Fridge' },
  pregame_restroom: { es: 'Baño', en: 'Restroom' },
  pregame_patio: { es: 'Patio', en: 'Patio' },
  combi: { es: 'La Combi', en: 'Party Van' },
  club_entrance: { es: 'Entrada del Boliche', en: 'Club Entrance' },
  dance_floor: { es: 'Pista de baile', en: 'Dance floor' },
  bar: { es: 'Barra', en: 'Bar' },
  club_restroom: { es: 'Baño del boliche', en: 'Club restroom' },
  club_patio: { es: 'Patio / Sector tranqui', en: 'Patio / Chill area' },
  food_stand: { es: 'Puesto de comida', en: 'Food stand' },
};

export interface ArchetypeModifiers {
  alcoholMultiplier: number;
  hypeMultiplier: number;
  recoveryMultiplier: number;
  bladderMultiplier: number;
  friendBonusChance: number;
  deescalateBonus: boolean;
}

export interface RunStats {
  minuteOfNight: number;
  alcohol: number;
  hype: number;
  bladder: number;
  energy: number;
  cash: number;
  friends: number;
}

export interface ActionDeltas {
  minutes: number;
  cashDelta: number;
  alcoholDelta: number;
  hypeDelta: number;
  bladderDelta: number;
  energyDelta: number;
  friendsDelta?: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function isZoneInPhase(zone: GameZone, phase: NightPhase): boolean {
  return ZONES_BY_PHASE[phase].includes(zone);
}

/** Each friend adds +5% hype gain, capped at +50%. */
export function friendHypeMultiplier(friends: number): number {
  return 1 + Math.min(10, Math.max(0, friends)) * 0.05;
}

export function applyDeltas(
  stats: RunStats,
  deltas: ActionDeltas,
  mods: ArchetypeModifiers,
): RunStats {
  const scaledAlcohol =
    deltas.alcoholDelta > 0
      ? deltas.alcoholDelta * mods.alcoholMultiplier
      : deltas.alcoholDelta * mods.recoveryMultiplier;

  const scaledHype =
    deltas.hypeDelta > 0
      ? deltas.hypeDelta * mods.hypeMultiplier * friendHypeMultiplier(stats.friends)
      : deltas.hypeDelta;

  const scaledBladder =
    deltas.bladderDelta > 0 ? deltas.bladderDelta * mods.bladderMultiplier : deltas.bladderDelta;

  const scaledEnergy =
    deltas.energyDelta > 0 ? deltas.energyDelta * mods.recoveryMultiplier : deltas.energyDelta;

  // Mild passive metabolism and fatigue as time passes.
  const passiveAlcoholDrop = Math.floor(deltas.minutes / 15) * 2;
  const passiveEnergyDrop = Math.floor(deltas.minutes / 20) * 1;

  return {
    minuteOfNight: Math.max(0, stats.minuteOfNight + deltas.minutes),
    alcohol: clamp(stats.alcohol + scaledAlcohol - passiveAlcoholDrop, 0, 100),
    hype: Math.max(0, Math.round(stats.hype + scaledHype)),
    bladder: clamp(stats.bladder + scaledBladder, 0, 100),
    energy: clamp(stats.energy + scaledEnergy - passiveEnergyDrop, 0, 100),
    cash: Math.max(0, Math.round(stats.cash + deltas.cashDelta)),
    friends: Math.max(0, Math.round(stats.friends + (deltas.friendsDelta ?? 0))),
  };
}

export function canSelectChoice(
  choice: EventChoice,
  stats: Pick<RunStats, 'friends' | 'alcohol' | 'cash'>,
  deescalateBonus: boolean,
): { allowed: boolean; reason?: 'friends' | 'alcohol' | 'cash' } {
  if (choice.requiresMinFriends !== undefined && stats.friends < choice.requiresMinFriends) {
    return { allowed: false, reason: 'friends' };
  }
  if (choice.requiresMaxAlcohol !== undefined) {
    const limit = choice.requiresMaxAlcohol + (deescalateBonus ? DEESCALATE_ALCOHOL_BONUS : 0);
    if (stats.alcohol > limit) {
      return { allowed: false, reason: 'alcohol' };
    }
  }
  if (choice.requiresMinCash !== undefined && stats.cash < choice.requiresMinCash) {
    return { allowed: false, reason: 'cash' };
  }
  return { allowed: true };
}

export function evaluateEndingCode(
  stats: RunStats,
  forcedEndingCode?: string,
): { status: 'won' | 'lost'; endingCode: string } | null {
  if (forcedEndingCode) {
    return { status: 'lost', endingCode: forcedEndingCode };
  }
  if (stats.alcohol >= 100) {
    return { status: 'lost', endingCode: 'black-out' };
  }
  if (stats.bladder >= 100) {
    return { status: 'lost', endingCode: 'bathroom-emergency' };
  }
  if (stats.energy <= 0) {
    return { status: 'lost', endingCode: 'asleep-on-couch' };
  }
  if (stats.minuteOfNight >= NIGHT_DURATION_MINUTES) {
    if (stats.hype >= 80 && stats.friends >= 4) {
      return { status: 'won', endingCode: 'legend-of-the-night' };
    }
    if (stats.alcohol <= 30 && stats.hype >= 50) {
      return { status: 'won', endingCode: 'smooth-operator' };
    }
    if (stats.energy < 20 || stats.alcohol > 80) {
      return { status: 'won', endingCode: 'the-survivor' };
    }
    return { status: 'won', endingCode: 'quiet-night' };
  }
  return null;
}

export function calculateScore(stats: RunStats, status: 'active' | 'won' | 'lost'): number {
  const timeBonus = Math.min(stats.minuteOfNight, NIGHT_DURATION_MINUTES);
  const base = stats.hype * 10 + stats.friends * 120 + timeBonus + stats.cash * 2;
  const victoryBonus = status === 'won' ? 500 : 0;
  return Math.max(0, Math.round(base + victoryBonus));
}
