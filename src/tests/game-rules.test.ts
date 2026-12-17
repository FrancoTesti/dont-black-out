import { describe, expect, it } from 'vitest';
import {
  applyDeltas,
  type ArchetypeModifiers,
  calculateScore,
  canSelectChoice,
  evaluateEndingCode,
  friendHypeMultiplier,
  isZoneInPhase,
  type RunStats,
} from '../services/game-rules';
import { formatNightClock, type EventChoice } from '../types/game';

const NEUTRAL_MODS: ArchetypeModifiers = {
  alcoholMultiplier: 1,
  hypeMultiplier: 1,
  recoveryMultiplier: 1,
  bladderMultiplier: 1,
  friendBonusChance: 0,
  deescalateBonus: false,
};

const BASE_STATS: RunStats = {
  minuteOfNight: 60,
  alcohol: 30,
  hype: 40,
  bladder: 20,
  energy: 80,
  cash: 100,
  friends: 0,
};

describe('formatNightClock & zones', () => {
  it('formats 22:00 through 06:00 across midnight', () => {
    expect(formatNightClock(0)).toBe('22:00');
    expect(formatNightClock(120)).toBe('00:00');
    expect(formatNightClock(215)).toBe('01:35');
    expect(formatNightClock(480)).toBe('06:00');
  });

  it('validates zone membership per phase', () => {
    expect(isZoneInPhase('living_room', 'pregame')).toBe(true);
    expect(isZoneInPhase('dance_floor', 'pregame')).toBe(false);
    expect(isZoneInPhase('dance_floor', 'club')).toBe(true);
    expect(isZoneInPhase('kitchen', 'club')).toBe(false);
  });
});

describe('applyDeltas & multipliers', () => {
  it('clamps alcohol, bladder and energy between 0 and 100 and applies passive metabolism', () => {
    const next = applyDeltas(
      { ...BASE_STATS, alcohol: 95, bladder: 95, energy: 5, cash: 5 },
      {
        minutes: 15,
        cashDelta: -20,
        alcoholDelta: 30,
        hypeDelta: -100,
        bladderDelta: 30,
        energyDelta: -30,
      },
      NEUTRAL_MODS,
    );

    expect(next.alcohol).toBe(100);
    expect(next.bladder).toBe(100);
    expect(next.energy).toBe(0);
    expect(next.cash).toBe(0);
    expect(next.hype).toBe(0);
    expect(next.minuteOfNight).toBe(75);
  });

  it('scales hype gain by friends (capped at +50%) and archetype modifiers', () => {
    expect(friendHypeMultiplier(0)).toBe(1);
    expect(friendHypeMultiplier(4)).toBeCloseTo(1.2);
    expect(friendHypeMultiplier(20)).toBeCloseTo(1.5);

    const next = applyDeltas(
      { ...BASE_STATS, hype: 0, friends: 4 },
      {
        minutes: 10,
        cashDelta: 0,
        alcoholDelta: 20,
        hypeDelta: 10,
        bladderDelta: 10,
        energyDelta: 0,
      },
      { ...NEUTRAL_MODS, alcoholMultiplier: 0.85, hypeMultiplier: 1.2 },
    );

    // 10 * 1.2 (archetype) * 1.2 (friends) = 14.4 -> 14
    expect(next.hype).toBe(14);
    // 30 + 20 * 0.85 = 47
    expect(next.alcohol).toBe(47);
  });
});

describe('canSelectChoice', () => {
  const baseChoice: EventChoice = {
    code: 'test',
    label: { es: 'Test', en: 'Test' },
    outcomeText: { es: 'Ok', en: 'Ok' },
  };

  it('checks friend, alcohol and cash requirements', () => {
    expect(
      canSelectChoice(
        { ...baseChoice, requiresMinFriends: 2 },
        { friends: 1, alcohol: 20, cash: 50 },
        false,
      ),
    ).toEqual({ allowed: false, reason: 'friends' });

    expect(
      canSelectChoice(
        { ...baseChoice, requiresMinCash: 30 },
        { friends: 3, alcohol: 20, cash: 10 },
        false,
      ),
    ).toEqual({ allowed: false, reason: 'cash' });

    expect(
      canSelectChoice(
        { ...baseChoice, requiresMaxAlcohol: 49 },
        { friends: 0, alcohol: 55, cash: 50 },
        false,
      ),
    ).toEqual({ allowed: false, reason: 'alcohol' });

    // The Chill deescalateBonus extends max alcohol by +15
    expect(
      canSelectChoice(
        { ...baseChoice, requiresMaxAlcohol: 49 },
        { friends: 0, alcohol: 60, cash: 50 },
        true,
      ),
    ).toEqual({ allowed: true });
  });
});

describe('evaluateEndingCode & score', () => {
  it('returns forced defeat endings and stat-based defeat endings', () => {
    expect(evaluateEndingCode(BASE_STATS, 'er-visit')).toEqual({
      status: 'lost',
      endingCode: 'er-visit',
    });
    expect(evaluateEndingCode({ ...BASE_STATS, alcohol: 100 })).toEqual({
      status: 'lost',
      endingCode: 'black-out',
    });
    expect(evaluateEndingCode({ ...BASE_STATS, bladder: 100 })).toEqual({
      status: 'lost',
      endingCode: 'bathroom-emergency',
    });
    expect(evaluateEndingCode({ ...BASE_STATS, energy: 0 })).toEqual({
      status: 'lost',
      endingCode: 'asleep-on-couch',
    });
    expect(evaluateEndingCode(BASE_STATS)).toBeNull();
  });

  it('returns the right victory ending at 06:00', () => {
    const atSix = { ...BASE_STATS, minuteOfNight: 480 };
    expect(evaluateEndingCode({ ...atSix, hype: 90, friends: 4 })).toEqual({
      status: 'won',
      endingCode: 'legend-of-the-night',
    });
    expect(evaluateEndingCode({ ...atSix, alcohol: 20, hype: 60, friends: 2 })).toEqual({
      status: 'won',
      endingCode: 'smooth-operator',
    });
    expect(evaluateEndingCode({ ...atSix, alcohol: 85, hype: 50, friends: 1 })).toEqual({
      status: 'won',
      endingCode: 'the-survivor',
    });
    expect(evaluateEndingCode({ ...atSix, alcohol: 40, hype: 30, energy: 60 })).toEqual({
      status: 'won',
      endingCode: 'quiet-night',
    });
  });

  it('awards victory bonus in score', () => {
    const lostScore = calculateScore(BASE_STATS, 'lost');
    const wonScore = calculateScore(BASE_STATS, 'won');
    expect(wonScore - lostScore).toBe(500);
  });
});
