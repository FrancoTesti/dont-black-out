import type { LocalizedText } from './i18n';

export type NightPhase = 'pregame' | 'club';

export type NightPlan =
  'pending' | 'pregame_friends' | 'direct_friends' | 'direct_solo' | 'friends' | 'solo';

export type NpcTopic = 'football' | 'university' | 'school' | 'music' | 'vibe' | 'rude';

export type NpcSubtopic =
  | 'uni_career'
  | 'uni_exams'
  | 'uni_future'
  | 'uni_mock'
  | 'fb_match'
  | 'fb_argentina'
  | 'fb_f5'
  | 'fb_mock'
  | 'sch_trip'
  | 'sch_teachers'
  | 'sch_nostalgia'
  | 'sch_mock'
  | 'mus_dj'
  | 'mus_taste'
  | 'mus_dance'
  | 'mus_mock'
  | 'vibe_compliment'
  | 'vibe_joke'
  | 'vibe_toast'
  | 'rude_direct';

export interface NpcRelationState {
  affinity: number;
  befriended: boolean;
  hostile: boolean;
  talkedTopics: string[];
}

export type GameZone =
  | 'bedroom'
  | 'living_room'
  | 'kitchen'
  | 'pregame_restroom'
  | 'pregame_patio'
  | 'combi'
  | 'club_entrance'
  | 'dance_floor'
  | 'bar'
  | 'club_restroom'
  | 'club_patio'
  | 'food_stand';

export type RunStatus = 'active' | 'won' | 'lost';

export type EndingCategory = 'victory' | 'defeat';

export type ActionType =
  'move' | 'consumable' | 'event_choice' | 'transition' | 'npc_talk' | 'share_drink';

export interface EventChoice {
  code: string;
  label: LocalizedText;
  outcomeText: LocalizedText;
  requiresMinFriends?: number;
  requiresMaxAlcohol?: number;
  requiresMinCash?: number;
  minutesDelta?: number;
  cashDelta?: number;
  alcoholDelta?: number;
  hypeDelta?: number;
  bladderDelta?: number;
  energyDelta?: number;
  friendsDelta?: number;
  endingCode?: string;
}

export const NIGHT_START_HOUR = 22;
export const NIGHT_DURATION_MINUTES = 480; // 22:00 -> 06:00

export function formatNightClock(minuteOfNight: number): string {
  const totalMinutes = (NIGHT_START_HOUR * 60 + Math.max(0, minuteOfNight)) % (24 * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
