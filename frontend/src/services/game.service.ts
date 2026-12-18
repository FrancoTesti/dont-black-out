import type { Locale } from '@/i18n/types';
import type {
  BusChoice,
  GameZone,
  LeaderboardEntry,
  NpcDialogueView,
  NpcSubtopic,
  NpcTopic,
  RunSummary,
  RunView,
  SelectableNightPlan,
} from '@/types/api';
import { api } from './api';

export function createRun(archetypeCode: string, locale: Locale) {
  return api<{ run: RunView; guestToken?: string }>('/runs', 'POST', { archetypeCode }, { locale });
}

export function getRun(runId: number, locale: Locale, guestToken?: string) {
  return api<{ run: RunView }>(`/runs/${runId}?lang=${locale}`, 'GET', undefined, {
    locale,
    guestToken,
  });
}

export function moveZone(runId: number, zone: GameZone, locale: Locale, guestToken?: string) {
  return api<{ run: RunView }>(`/runs/${runId}/move`, 'POST', { zone }, { locale, guestToken });
}

export function choosePlan(
  runId: number,
  plan: SelectableNightPlan,
  locale: Locale,
  guestToken?: string,
) {
  return api<{ run: RunView }>(`/runs/${runId}/plan`, 'POST', { plan }, { locale, guestToken });
}

export function pickupId(runId: number, locale: Locale, guestToken?: string) {
  return api<{ run: RunView }>(`/runs/${runId}/pickup-id`, 'POST', undefined, {
    locale,
    guestToken,
  });
}

export function buyTicket(runId: number, locale: Locale, guestToken?: string) {
  return api<{ run: RunView }>(`/runs/${runId}/buy-ticket`, 'POST', undefined, {
    locale,
    guestToken,
  });
}

export function boardCombi(runId: number, locale: Locale, guestToken?: string) {
  return api<{ run: RunView }>(`/runs/${runId}/board-combi`, 'POST', undefined, {
    locale,
    guestToken,
  });
}

export function exitCombi(runId: number, locale: Locale, guestToken?: string) {
  return api<{ run: RunView }>(`/runs/${runId}/exit-combi`, 'POST', undefined, {
    locale,
    guestToken,
  });
}

export function shareDrink(
  runId: number,
  npcId: string,
  drinkCode: string,
  locale: Locale,
  guestToken?: string,
) {
  return api<{ run: RunView; reply: string; affinityAfter: number; becameFriends: boolean }>(
    `/runs/${runId}/share-drink`,
    'POST',
    { npcId, drinkCode },
    { locale, guestToken },
  );
}

export function goToClub(
  runId: number,
  locale: Locale,
  guestToken?: string,
  busChoice?: BusChoice,
) {
  return api<{ run: RunView }>(
    `/runs/${runId}/go-to-club`,
    'POST',
    busChoice ? { busChoice } : {},
    {
      locale,
      guestToken,
    },
  );
}

export type DrinkPace = 'slow' | 'normal' | 'fast';

export interface ActionOptions {
  mixRatio?: number;
  pace?: DrinkPace;
  drinkFraction?: number;
}

export function performAction(
  runId: number,
  consumableCode: string,
  locale: Locale,
  guestToken?: string,
  options?: ActionOptions,
) {
  return api<{ run: RunView }>(
    `/runs/${runId}/action`,
    'POST',
    {
      consumableCode,
      ...(typeof options?.mixRatio === 'number' ? { mixRatio: options.mixRatio } : {}),
      ...(options?.pace ? { pace: options.pace } : {}),
      ...(typeof options?.drinkFraction === 'number'
        ? { drinkFraction: options.drinkFraction }
        : {}),
    },
    { locale, guestToken },
  );
}

export function talkToNpc(
  runId: number,
  npcId: string,
  topic: NpcTopic,
  locale: Locale,
  guestToken?: string,
  subtopic?: NpcSubtopic,
) {
  return api<{ run: RunView; dialogue: NpcDialogueView }>(
    `/runs/${runId}/npc-talk`,
    'POST',
    { npcId, topic, ...(subtopic ? { subtopic } : {}) },
    { locale, guestToken },
  );
}

export function resolveEventChoice(
  runId: number,
  choiceCode: string,
  locale: Locale,
  guestToken?: string,
) {
  return api<{ run: RunView }>(
    `/runs/${runId}/event-choice`,
    'POST',
    { choiceCode },
    { locale, guestToken },
  );
}

export function getRunSummary(runId: number, locale: Locale, guestToken?: string) {
  return api<RunSummary>(`/runs/${runId}/summary?lang=${locale}`, 'GET', undefined, {
    locale,
    guestToken,
  });
}

export function getLeaderboard(locale: Locale) {
  return api<{ leaderboard: LeaderboardEntry[] }>(`/leaderboard?lang=${locale}`, 'GET', undefined, {
    locale,
  });
}
