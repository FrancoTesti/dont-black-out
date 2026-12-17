import type { Locale } from '@/i18n/types';
import { getArchetypes, getEndings } from '@/services/catalog.service';
import { getLeaderboard } from '@/services/game.service';
import type { ArchetypeView, EndingView, LeaderboardEntry } from '@/types/api';

export async function handleLoadArchetypes(locale: Locale): Promise<ArchetypeView[]> {
  const { archetypes } = await getArchetypes(locale);
  return archetypes;
}

export async function handleLoadEndings(locale: Locale): Promise<EndingView[]> {
  const { endings } = await getEndings(locale);
  return endings;
}

export async function handleLoadLeaderboard(locale: Locale): Promise<LeaderboardEntry[]> {
  const { leaderboard } = await getLeaderboard(locale);
  return leaderboard;
}
