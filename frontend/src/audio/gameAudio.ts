type AudioWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

let context: AudioContext | null = null;
let musicTimer: number | null = null;
let musicStep = 0;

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
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

export function playPickupSound() {
  tone(520, 0.09, 0.035, 'triangle', 760);
  window.setTimeout(() => tone(760, 0.08, 0.028, 'triangle'), 80);
}

export function playDrinkSound() {
  tone(180, 0.16, 0.05, 'sine', 110);
  window.setTimeout(() => tone(260, 0.08, 0.025, 'triangle'), 90);
}

export function playFoodSound() {
  tone(240, 0.07, 0.025, 'triangle', 340);
  window.setTimeout(() => tone(390, 0.06, 0.018, 'triangle', 260), 90);
}

export function playSipSound() {
  tone(420, 0.09, 0.018, 'sine', 280);
  tone(110, 0.12, 0.018, 'triangle', 80);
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
