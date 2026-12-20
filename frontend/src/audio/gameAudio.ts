type AudioWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

let context: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let musicTimer: number | null = null;
let musicStep = 0;
let stepFlip = false;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
  if (!AudioContextClass) return null;
  context ??= new AudioContextClass();
  if (context.state === 'suspended') void context.resume();
  return context;
}

export function unlockGameAudio() {
  getContext();
}

import { getSettings } from '@/utils/settings';

function master(): number {
  return getSettings().masterVolume;
}

function tone(
  frequency: number,
  duration: number,
  volume = 0.04,
  type: OscillatorType = 'sine',
  slideTo?: number,
) {
  const ctx = getContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (slideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * master()), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function noiseBurst(
  duration: number,
  volume: number,
  filterType: BiquadFilterType,
  frequency: number,
  q = 1,
) {
  const ctx = getContext();
  if (!ctx) return;
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(frequency, ctx.currentTime);
  filter.Q.setValueAtTime(q, ctx.currentTime);

  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * master()), now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
  source.stop(now + duration + 0.02);
}

export function playPickupSound() {
  noiseBurst(0.055, 0.025, 'highpass', 1400, 1.2);
  tone(520, 0.09, 0.035, 'triangle', 760);
  window.setTimeout(() => tone(760, 0.08, 0.028, 'triangle'), 80);
}

export function playFootstepSound(zone = 'bedroom') {
  stepFlip = !stepFlip;
  const isWood = zone === 'bedroom' || zone === 'living_room';
  tone(
    isWood ? (stepFlip ? 92 : 84) : stepFlip ? 118 : 108,
    0.075,
    0.026,
    'sine',
    isWood ? 46 : 58,
  );
  noiseBurst(
    0.05,
    0.018,
    isWood ? 'lowpass' : 'bandpass',
    isWood ? 460 : 880,
    1.1,
  );
}

export function playGetUpSound() {
  noiseBurst(0.18, 0.028, 'bandpass', 520, 1.0);
  tone(135, 0.13, 0.022, 'triangle', 90);
  window.setTimeout(() => {
    tone(88, 0.09, 0.03, 'sine', 48);
    noiseBurst(0.055, 0.02, 'lowpass', 420);
  }, 110);
}

export function playDoorSound(locked = false) {
  if (locked) {
    tone(310, 0.045, 0.024, 'square', 210);
    window.setTimeout(() => tone(270, 0.05, 0.022, 'square', 180), 70);
    return;
  }
  noiseBurst(0.05, 0.025, 'bandpass', 1100, 1.6);
  tone(128, 0.14, 0.032, 'sine', 62);
}

export function playLightSwitchSound(turningOn: boolean) {
  noiseBurst(0.028, 0.032, 'bandpass', turningOn ? 2400 : 1850, 2.2);
  tone(turningOn ? 980 : 760, 0.032, 0.026, 'triangle', turningOn ? 1320 : 520);
}


export function playPhoneToggleSound(opening: boolean) {
  tone(opening ? 540 : 460, 0.055, 0.02, 'sine', opening ? 740 : 320);
}

export function playPhoneActionSound() {
  tone(620, 0.055, 0.022, 'sine', 880);
}

export function playRestroomSound() {
  // 1. Soft door latch click ("Ocupado")
  noiseBurst(0.045, 0.032, 'bandpass', 1100, 1.8);
  tone(150, 0.09, 0.03, 'sine', 75);

  // 2. Family-friendly flush whoosh
  window.setTimeout(() => {
    noiseBurst(0.45, 0.055, 'bandpass', 720, 0.85);
    tone(260, 0.36, 0.032, 'sine', 95);
    window.setTimeout(() => noiseBurst(0.32, 0.035, 'lowpass', 520, 0.8), 220);
  }, 1050);

  // 3. Quick handwash rinse + clean sparkle chime
  window.setTimeout(() => {
    noiseBurst(0.28, 0.032, 'highpass', 1800, 0.9);
    window.setTimeout(() => tone(523.25, 0.09, 0.028, 'triangle'), 160);
    window.setTimeout(() => tone(659.25, 0.09, 0.028, 'triangle'), 250);
    window.setTimeout(() => tone(783.99, 0.16, 0.032, 'triangle'), 340);
  }, 1950);
}

export function playFreshAirSound() {
  noiseBurst(0.28, 0.018, 'bandpass', 380, 0.7);
  tone(392, 0.16, 0.016, 'sine', 523.25);
}

export function playDanceSound() {
  tone(196, 0.1, 0.025, 'triangle', 392);
  window.setTimeout(() => tone(392, 0.09, 0.02, 'triangle', 523.25), 95);
}

export function playDrinkSound() {
  tone(180, 0.16, 0.05, 'sine', 110);
  window.setTimeout(() => tone(260, 0.08, 0.025, 'triangle'), 90);
}

export function playFoodSound() {
  tone(240, 0.07, 0.025, 'triangle', 340);
  window.setTimeout(() => tone(390, 0.06, 0.018, 'triangle', 260), 90);
}

export function playSipSound(drinkCode?: string) {
  // Audible liquid sip + two resonant gulps ("glug-glug") + subtle ice clink
  noiseBurst(0.095, 0.085, 'bandpass', 1250, 2.0);
  tone(320, 0.085, 0.065, 'sine', 165);

  // First throat gulp
  window.setTimeout(() => {
    tone(250, 0.11, 0.105, 'sine', 118);
    noiseBurst(0.075, 0.06, 'lowpass', 480, 1.1);
  }, 85);

  // Second swallow + liquid bubble
  window.setTimeout(() => {
    tone(220, 0.12, 0.095, 'sine', 102);
    tone(520, 0.045, 0.035, 'triangle', 760);
    noiseBurst(0.06, 0.045, 'bandpass', 620, 1.4);
  }, 210);

  // Subtle ice-in-glass clink for iced drinks
  if (drinkCode === 'fernet' || drinkCode === 'vodka' || drinkCode === 'water') {
    window.setTimeout(() => {
      tone(2950, 0.032, 0.022, 'sine', 3400);
      tone(3900, 0.028, 0.016, 'sine', 3550);
    }, 35);
  }
}

export function playTalkSound() {
  tone(340, 0.055, 0.018, 'sine', 420);
  window.setTimeout(() => tone(420, 0.06, 0.014, 'sine'), 65);
}

export function playShareDrinkSound() {
  tone(260, 0.12, 0.025, 'triangle', 520);
  window.setTimeout(() => playDrinkSound(), 120);
}

export type MusicTrackId = 'cachengue' | 'cumbia' | 'house' | 'techno' | 'lofi';

export interface MusicTrackInfo {
  id: MusicTrackId;
  nameEs: string;
  nameEn: string;
  bpm: number;
}

export const MUSIC_TRACKS: readonly MusicTrackInfo[] = [
  { id: 'cachengue', nameEs: 'Cachengue Previa', nameEn: 'Pregame Reggaeton', bpm: 102 },
  { id: 'cumbia', nameEs: 'Cumbia 420 / RKT', nameEn: 'Argentine Cumbia Bounce', bpm: 96 },
  { id: 'house', nameEs: 'Deep House Neon', nameEn: 'Neon Deep House', bpm: 124 },
  { id: 'techno', nameEs: 'Techno Boliche', nameEn: 'Club Techno', bpm: 132 },
  { id: 'lofi', nameEs: 'Lo-Fi Chill', nameEn: 'Lo-Fi Chill', bpm: 84 },
];

let currentTrackId: MusicTrackId = 'cachengue';
let customAudioEl: HTMLAudioElement | null = null;
let customTrackUrl: string | null = null;
let customTrackName: string | null = null;

function kick(volume = 0.085) {
  tone(135, 0.13, volume, 'sine', 42);
}

function snare(volume = 0.04) {
  noiseBurst(0.11, volume, 'bandpass', 1750, 1.1);
  tone(210, 0.06, volume * 0.65, 'triangle', 110);
}

function hihat(volume = 0.022) {
  noiseBurst(0.035, volume, 'highpass', 6500, 1.4);
}

export function stopCustomMusic() {
  if (customAudioEl) {
    customAudioEl.pause();
    customAudioEl.currentTime = 0;
  }
}

export function stopClubMusic() {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  stopCustomMusic();
}

export function setCustomMusicFile(file: File): string {
  if (customTrackUrl) URL.revokeObjectURL(customTrackUrl);
  customTrackUrl = URL.createObjectURL(file);
  customTrackName = file.name.replace(/\.[^.]+$/, '');
  if (!customAudioEl) {
    customAudioEl = new Audio();
    customAudioEl.loop = true;
  }
  customAudioEl.src = customTrackUrl;
  customAudioEl.volume = Math.max(0, Math.min(1, master() * 0.6));
  return customTrackName;
}

export function getCustomTrackName(): string | null {
  return customTrackName;
}

export function playCustomMusic(): boolean {
  if (!customAudioEl || !customTrackUrl) return false;
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  customAudioEl.volume = Math.max(0, Math.min(1, master() * 0.6));
  void customAudioEl.play().catch(() => {});
  return true;
}

export function startMusicTrack(trackId: MusicTrackId = currentTrackId) {
  stopClubMusic();
  currentTrackId = trackId;
  const ctx = getContext();
  if (!ctx) return;
  musicStep = 0;

  const track = MUSIC_TRACKS.find((t) => t.id === trackId) ?? MUSIC_TRACKS[0];
  // 16th-note step interval
  const stepMs = Math.round((60_000 / track.bpm) / 4);

  musicTimer = window.setInterval(() => {
    const s = musicStep++ % 16;

    if (trackId === 'cachengue') {
      // Classic dembow bounce (kick on 0,4,8,12; snare on 3,6,11,14)
      if (s % 4 === 0) kick(0.08);
      if (s === 3 || s === 6 || s === 11 || s === 14) snare(0.036);
      if (s % 2 === 1) hihat(0.014);
      const bass = [65.41, 0, 0, 65.41, 73.42, 0, 65.41, 0, 82.41, 0, 0, 73.42, 55, 0, 65.41, 0];
      const lead = [261.63, 0, 329.63, 0, 392, 0, 329.63, 0, 440, 0, 392, 0, 329.63, 0, 293.66, 0];
      if (bass[s]) tone(bass[s], 0.16, 0.032, 'triangle');
      if (lead[s]) tone(lead[s], 0.11, 0.015, 'sine');
    } else if (trackId === 'cumbia') {
      // Syncopated Argentine cumbia groove + güiro offbeats
      if (s === 0 || s === 4 || s === 8 || s === 12) kick(0.075);
      if (s % 4 === 2 || s % 4 === 3) hihat(0.02);
      if (s === 4 || s === 12) snare(0.028);
      const bass = [73.42, 0, 0, 110, 0, 0, 146.83, 0, 65.41, 0, 0, 98, 0, 0, 130.81, 0];
      const keys = [293.66, 0, 349.23, 0, 440, 0, 349.23, 392, 329.63, 0, 392, 0, 523.25, 0, 440, 0];
      if (bass[s]) tone(bass[s], 0.17, 0.035, 'triangle');
      if (keys[s]) tone(keys[s], 0.12, 0.018, 'square');
    } else if (trackId === 'house') {
      // 4-on-the-floor deep house
      if (s % 4 === 0) kick(0.085);
      if (s === 4 || s === 12) snare(0.034);
      if (s % 4 === 2) hihat(0.024);
      const bass = [55, 0, 55, 0, 0, 65.41, 0, 73.42, 55, 0, 82.41, 0, 73.42, 0, 65.41, 0];
      const pad = [220, 0, 0, 261.63, 0, 0, 329.63, 0, 196, 0, 0, 246.94, 0, 0, 293.66, 0];
      if (bass[s]) tone(bass[s], 0.14, 0.034, 'sawtooth');
      if (pad[s]) tone(pad[s], 0.24, 0.015, 'sine');
    } else if (trackId === 'lofi') {
      // Mellow lo-fi chill beats + warm Rhodes-like chords
      if (s === 0 || s === 7 || s === 10) kick(0.06);
      if (s === 4 || s === 12) snare(0.025);
      if (s % 2 === 0) hihat(0.01);
      const chords: Record<number, number[]> = {
        0: [261.63, 329.63, 392, 493.88],
        8: [220, 261.63, 329.63, 392],
      };
      if (chords[s]) {
        for (const f of chords[s]) tone(f, 0.45, 0.011, 'sine');
      }
    } else {
      // Driving club techno
      if (s % 4 === 0) kick(0.09);
      if (s % 4 === 2) hihat(0.025);
      if (s === 4 || s === 12) snare(0.032);
      const bassNotes = [55, 55, 65.41, 73.42, 55, 82.41, 73.42, 65.41];
      if (s % 2 === 0) tone(bassNotes[(s / 2) % bassNotes.length], 0.12, 0.026, 'sawtooth');
      if (s % 4 === 3) tone(440 * (1 + (s % 3) * 0.12), 0.06, 0.012, 'square');
    }
  }, stepMs);
}

export function startClubMusic() {
  startMusicTrack('techno');
}
