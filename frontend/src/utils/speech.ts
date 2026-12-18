// Free text-to-speech using the browser's built-in Web Speech API.
import { getSettings, updateSettings } from './settings';

export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function isVoiceMuted(): boolean {
  return !getSettings().voiceEnabled;
}

export function setVoiceMuted(muted: boolean): void {
  updateSettings({ voiceEnabled: !muted });
  if (muted) stopSpeaking();
}

export function voiceStatus(lang: 'es' | 'en'): string {
  if (!speechSupported) return 'unsupported';
  const v = pickVoice(lang);
  return v ? `${v.name} (${v.lang})` : 'none';
}

// Preferred locales, best first. Argentine Spanish when the system has it.
const PREFERRED: Record<'es' | 'en', string[]> = {
  es: ['es-AR', 'es-419', 'es-UY', 'es-US', 'es-MX', 'es-CL', 'es-CO'],
  en: ['en-US', 'en-GB'],
};

function norm(l: string): string {
  return l.replace('_', '-').toLowerCase();
}

export function pickVoice(lang: 'es' | 'en'): SpeechSynthesisVoice | null {
  if (!speechSupported) return null;
  const voices = window.speechSynthesis.getVoices().filter((v) => norm(v.lang).startsWith(lang));
  if (!voices.length) return null;
  for (const loc of PREFERRED[lang]) {
    const match = voices.filter((v) => norm(v.lang) === loc.toLowerCase());
    if (match.length) {
      // Prefer natural/online voices when present.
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

export function stopSpeaking(): void {
  if (speechSupported) window.speechSynthesis.cancel();
}

export function speak(text: string, lang: 'es' | 'en', speakerId: string, isPlayer = false): void {
  if (!speechSupported || isVoiceMuted() || !text.trim()) return;
  stopSpeaking();
  const u = new SpeechSynthesisUtterance(text.replace(/[\p{Extended_Pictographic}]/gu, ''));
  const voice = pickVoice(lang);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? (lang === 'es' ? 'es-AR' : 'en-US');
  const h = hash(speakerId);
  u.pitch = isPlayer ? 0.9 : 0.8 + (h % 7) * 0.08; // 0.8 - 1.28
  u.volume = getSettings().voiceVolume;
  u.rate = isPlayer ? 1.05 : 0.95 + ((h >> 3) % 4) * 0.04;
  window.speechSynthesis.speak(u);
}
