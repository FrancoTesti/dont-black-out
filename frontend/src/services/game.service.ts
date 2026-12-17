import type { Locale } from '@/i18n/types';
import type { GameZone, LeaderboardEntry, RunSummary, RunView } from '@/types/api';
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

export function goToClub(runId: number, locale: Locale, guestToken?: string) {
  return api<{ run: RunView }>(`/runs/${runId}/go-to-club`, 'POST', undefined, {
    locale,
    guestToken,
  });
}

export function performAction(
  runId: number,
  consumableCode: string,
  locale: Locale,
  guestToken?: string,
) {
  return api<{ run: RunView }>(
    `/runs/${runId}/action`,
    'POST',
    { consumableCode },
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
