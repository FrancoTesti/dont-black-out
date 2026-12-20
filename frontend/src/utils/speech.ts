// Neural AI text-to-speech via /api/tts (Piper) with Web Audio playback and fallback.
import { getSettings, updateSettings, type PlayerGender } from './settings';

type SpeechWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

const hasAudioCtx =
  typeof window !== 'undefined' &&
  Boolean(window.AudioContext ?? (window as SpeechWindow).webkitAudioContext);
const hasBrowserSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;

export const speechSupported = hasAudioCtx || hasBrowserSpeech;

let audioCtx: AudioContext | null = null;
let activeSource: AudioBufferSourceNode | null = null;
let playbackGeneration = 0;
let npcSpeaking = false;
let neuralReady: boolean | null = null;
let statusRequested = false;

const MAX_CACHE_CLIPS = 120;
const audioBufferCache = new Map<string, Promise<AudioBuffer | null>>();
const speakingListeners = new Set<() => void>();
const statusListeners = new Set<() => void>();

function notifySpeaking(next: boolean): void {
  if (npcSpeaking === next) return;
  npcSpeaking = next;
  speakingListeners.forEach((fn) => fn());
}

export function isNpcSpeaking(): boolean {
  return npcSpeaking;
}

export function subscribeNpcSpeaking(fn: () => void): () => void {
  speakingListeners.add(fn);
  return () => speakingListeners.delete(fn);
}

export function subscribeTtsStatus(fn: () => void): () => void {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as SpeechWindow).webkitAudioContext;
  if (!Ctor) return null;
  audioCtx ??= new Ctor();
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockSpeechAudio(): void {
  getAudioContext();
}

export function isVoiceMuted(): boolean {
  return !getSettings().voiceEnabled;
}

export function setVoiceMuted(muted: boolean): void {
  updateSettings({ voiceEnabled: !muted });
  if (muted) stopSpeaking();
}

export function refreshTtsStatus(): void {
  if (typeof window === 'undefined' || statusRequested) return;
  statusRequested = true;
  void fetch('/api/tts/status')
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { ready?: boolean } | null) => {
      neuralReady = Boolean(data?.ready);
      statusListeners.forEach((fn) => fn());
    })
    .catch(() => {
      neuralReady = false;
      statusListeners.forEach((fn) => fn());
    });
}

export function voiceStatus(lang: 'es' | 'en'): string {
  if (!speechSupported) return 'unsupported';
  if (neuralReady === null) refreshTtsStatus();
  if (neuralReady) return lang === 'es' ? 'neural-ar' : 'neural-en';
  const v = pickVoice(lang);
  return v ? `${v.name} (${v.lang})` : 'none';
}

const PREFERRED: Record<'es' | 'en', string[]> = {
  es: ['es-AR', 'es-419', 'es-UY', 'es-US', 'es-MX', 'es-CL', 'es-CO'],
  en: ['en-US', 'en-GB'],
};

function norm(l: string): string {
  return l.replace('_', '-').toLowerCase();
}

export function pickVoice(lang: 'es' | 'en'): SpeechSynthesisVoice | null {
  if (!hasBrowserSpeech) return null;
  const voices = window.speechSynthesis.getVoices().filter((v) => norm(v.lang).startsWith(lang));
  if (!voices.length) return null;
  for (const loc of PREFERRED[lang]) {
    const match = voices.filter((v) => norm(v.lang) === loc.toLowerCase());
    if (match.length) {
      return match.find((v) => /natural|online|google/i.test(v.name)) ?? match[0];
    }
  }
  return voices[0];
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function cleanSpeechText(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function fetchClipBuffer(cleanText: string, lang: 'es' | 'en', npcId: string): Promise<AudioBuffer | null> {
  const key = `${lang}:${npcId}:${cleanText}`;
  const existing = audioBufferCache.get(key);
  if (existing) return existing;

  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve(null);

  const url = `/api/tts?lang=${lang}&npcId=${encodeURIComponent(npcId)}&text=${encodeURIComponent(cleanText)}`;
  const promise = fetch(url)
    .then(async (res) => {
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      return ctx.decodeAudioData(arr);
    })
    .catch(() => null);

  if (audioBufferCache.size >= MAX_CACHE_CLIPS) {
    const oldestKey = audioBufferCache.keys().next().value;
    if (oldestKey !== undefined) audioBufferCache.delete(oldestKey);
  }
  audioBufferCache.set(key, promise);
  return promise;
}

export function prefetchSpeech(text: string, lang: 'es' | 'en', npcId: string): void {
  if (!speechSupported || isVoiceMuted()) return;
  const clean = cleanSpeechText(text);
  if (!clean) return;
  void fetchClipBuffer(clean, lang, npcId);
}

export async function prepareSpeech(
  text: string,
  lang: 'es' | 'en',
  npcId: string,
): Promise<void> {
  if (!speechSupported || isVoiceMuted()) return;
  const clean = cleanSpeechText(text);
  if (!clean) return;
  await fetchClipBuffer(clean, lang, npcId);
}

export function stopSpeaking(): void {
  playbackGeneration += 1;
  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
    } catch {
      /* ignore */
    }
    activeSource = null;
  }
  notifySpeaking(false);
  if (hasBrowserSpeech) window.speechSynthesis.cancel();
}

export function getPlayerVoiceId(gender: PlayerGender = getSettings().playerGender): string {
  return gender === 'female' ? 'player-female' : 'player-male';
}

function speakBrowserFallback(
  clean: string,
  lang: 'es' | 'en',
  speakerId: string,
  isNpc: boolean,
  onEnd?: () => void,
): void {
  if (!hasBrowserSpeech) {
    onEnd?.();
    return;
  }
  const voice = pickVoice(lang);
  if (!voice) {
    onEnd?.();
    return;
  }
  const u = new SpeechSynthesisUtterance(clean);
  u.voice = voice;
  u.lang = voice.lang;
  const h = hash(speakerId);
  u.pitch = speakerId === 'player-female' ? 1.15 : speakerId === 'player-male' ? 0.9 : 0.8 + (h % 7) * 0.08;
  u.volume = getSettings().voiceVolume;
  u.rate = isNpc ? 0.95 + ((h >> 3) % 4) * 0.04 : 1.02;
  u.onstart = () => {
    if (isNpc) notifySpeaking(true);
  };
  u.onend = () => {
    if (isNpc) notifySpeaking(false);
    onEnd?.();
  };
  u.onerror = () => {
    if (isNpc) notifySpeaking(false);
    onEnd?.();
  };
  window.speechSynthesis.speak(u);
}

export interface SpeakOptions {
  isNpc?: boolean;
  onEnd?: () => void;
}

export function speak(
  text: string,
  lang: 'es' | 'en',
  speakerId: string,
  options: SpeakOptions = {},
): void {
  const { isNpc = true, onEnd } = options;
  if (!speechSupported || isVoiceMuted()) {
    onEnd?.();
    return;
  }
  const clean = cleanSpeechText(text);
  if (!clean) {
    onEnd?.();
    return;
  }

  stopSpeaking();
  const token = playbackGeneration;
  const ctx = getAudioContext();

  if (!ctx) {
    speakBrowserFallback(clean, lang, speakerId, isNpc, onEnd);
    return;
  }

  void fetchClipBuffer(clean, lang, speakerId).then((buffer) => {
    if (token !== playbackGeneration || isVoiceMuted()) return;
    if (!buffer) {
      speakBrowserFallback(clean, lang, speakerId, isNpc, onEnd);
      return;
    }

    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const s = getSettings();
    gain.gain.value = Math.max(0, Math.min(1, s.voiceVolume * s.masterVolume));
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(ctx.destination);

    activeSource = source;
    if (isNpc) notifySpeaking(true);
    source.onended = () => {
      if (activeSource === source) {
        activeSource = null;
        if (isNpc) notifySpeaking(false);
      }
      if (token === playbackGeneration) {
        onEnd?.();
      }
    };
    source.start(0);
  });
}
