// Persistent player settings (localStorage) with a tiny subscribe API.
export type PlayerGender = 'male' | 'female';

export interface GameSettings {
  masterVolume: number; // 0-1, sound effects + music
  voiceVolume: number; // 0-1, NPC / player voices
  voiceEnabled: boolean;
  playerGender: PlayerGender;
  sensitivity: number; // 0.3 - 2.5 multiplier
  invertY: boolean;
  showControlsHint: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  voiceVolume: 1,
  voiceEnabled: true,
  playerGender: 'male',
  sensitivity: 1,
  invertY: false,
  showControlsHint: true,
};

const KEY = 'dbo-settings';
let current: GameSettings = load();
const listeners = new Set<() => void>();

function load(): GameSettings {
  try {
    const raw = localStorage.getItem(KEY);
    const legacyMuted = localStorage.getItem('dbo-voice-muted') === '1';
    const parsed = raw ? (JSON.parse(raw) as Partial<GameSettings>) : {};
    const s = { ...DEFAULT_SETTINGS, ...parsed };
    if (!raw && legacyMuted) s.voiceEnabled = false;
    return s;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function getSettings(): GameSettings {
  return current;
}

export function updateSettings(patch: Partial<GameSettings>): void {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function resetSettings(keys: (keyof GameSettings)[]): void {
  const patch: Partial<GameSettings> = {};
  for (const k of keys) (patch as Record<string, unknown>)[k] = DEFAULT_SETTINGS[k];
  updateSettings(patch);
}

export function subscribeSettings(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
