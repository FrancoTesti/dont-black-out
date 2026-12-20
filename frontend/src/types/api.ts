export type NightPhase = 'pregame' | 'club';

export type NightPlan =
  'pending' | 'pregame_friends' | 'direct_friends' | 'direct_solo' | 'friends' | 'solo';

export type SelectableNightPlan = 'pregame_friends' | 'direct_friends' | 'direct_solo';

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

export interface ZoneNpcView {
  id: string;
  name: string;
  bio: string;
  greeting: string;
  affinity: number;
  befriended: boolean;
  hostile: boolean;
  talkedTopics: string[];
  favoriteTopics?: string[];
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

export type BusChoice = 'chat' | 'drink' | 'rest';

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

export interface PublicUser {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

export interface ArchetypeView {
  code: string;
  name: string;
  description: string;
  startingCash: number;
  startingEnergy: number;
  startingHype: number;
  startingFriends: number;
}

export interface EndingView {
  code: string;
  title: string;
  description: string;
  category: 'victory' | 'defeat';
  unlocked: boolean;
}

export interface RunActionView {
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
}

export interface RunEventView {
  code: string;
  title: string;
  description: string;
  choices: Array<{
    code: string;
    label: string;
    allowed: boolean;
    lockReason?: 'friends' | 'alcohol' | 'cash';
  }>;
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
  zoneNpcs: ZoneNpcView[];
  availableActions: RunActionView[];
  pendingEvent: RunEventView | null;
  ending: {
    code: string;
    title: string;
    description: string;
    category: 'victory' | 'defeat';
  } | null;
  lastMessage: string | null;
  madeNewFriend: boolean;
}

export interface RunSummaryChoice {
  clock: string;
  eventCode: string;
  eventTitle: string;
  choiceCode: string | null;
  choiceLabel: string | null;
  percentage: number;
}

export interface RunSummary {
  run: RunView;
  choices: RunSummaryChoice[];
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  archetype: string;
  ending: string | null;
  status: RunStatus;
  score: number;
  friends: number;
  endedAt: string | null;
}

export interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
}
