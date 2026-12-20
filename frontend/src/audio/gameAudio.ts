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

export function stopClubMusic() {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function startClubMusic() {
  stopClubMusic();
  const ctx = getContext();
  if (!ctx) return;
  musicStep = 0;
  const bassNotes = [55, 55, 65.41, 73.42, 55, 82.41, 73.42, 65.41];

  musicTimer = window.setInterval(() => {
    const step = musicStep++;
    tone(bassNotes[step % bassNotes.length], 0.19, 0.018, 'sawtooth');
    if (step % 2 === 0) tone(110 * (1 + (step % 4) * 0.01), 0.055, 0.012, 'square');
    if (step % 4 === 2) {
      tone(2200, 0.025, 0.006, 'square', 700);
    }
  }, 240);
}
