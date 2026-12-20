import { describe, expect, it } from 'vitest';
import {
  getNpcVoiceSpec,
  NPC_VOICE_PROFILES,
  resolveVoiceModelName,
  sanitizeTtsText,
} from '../services/tts.service';

describe('TTS service voice profiles & helpers', () => {
  it('uses genuine Argentine Spanish models for every character while keeping distinct pitch/timbre', () => {
    const playerMale = getNpcVoiceSpec('player-male');
    const playerFemale = getNpcVoiceSpec('player-female');
    const santi = getNpcVoiceSpec('santi');
    const mica = getNpcVoiceSpec('mica');
    const tomi = getNpcVoiceSpec('tomi');
    const marcos = getNpcVoiceSpec('marcos');

    // All Spanish voices use native Argentine models (es-ar-male / es-ar-female)
    expect(resolveVoiceModelName('es', playerMale)).toBe('es-ar-male');
    expect(resolveVoiceModelName('es', santi)).toBe('es-ar-male');
    expect(resolveVoiceModelName('es', tomi)).toBe('es-ar-male');
    expect(resolveVoiceModelName('es', marcos)).toBe('es-ar-male');
    expect(resolveVoiceModelName('es', playerFemale)).toBe('es-ar-female');
    expect(resolveVoiceModelName('es', mica)).toBe('es-ar-female');

    // Player & nearby NPCs have clearly separated pitch & timbre
    expect(Math.abs(santi.pitch - playerMale.pitch)).toBeGreaterThanOrEqual(0.1);
    expect(Math.abs(tomi.pitch - playerMale.pitch)).toBeGreaterThanOrEqual(0.08);
    expect(Math.abs(mica.pitch - playerFemale.pitch)).toBeGreaterThanOrEqual(0.1);
    expect(santi.timbre).not.toBe(playerMale.timbre);
    expect(mica.timbre).not.toBe(playerFemale.timbre);
  });

  it('gives every known NPC a unique (gender, pitch, tempo, timbre) signature', () => {
    const signatures = new Set<string>();
    const nonNpcIds = new Set(['test', 'player-male', 'player-female']);
    for (const [id, spec] of Object.entries(NPC_VOICE_PROFILES)) {
      if (nonNpcIds.has(id)) continue;
      expect(spec.esModel).toBe(spec.gender === 'male' ? 'es-ar-male' : 'es-ar-female');
      const sig = `${spec.gender}:${spec.pitch}:${spec.tempo}:${spec.timbre}`;
      expect(signatures.has(sig)).toBe(false);
      signatures.add(sig);
    }
    expect(signatures.size).toBe(32);
  });

  it('sanitizes emojis and excessive whitespace for TTS input', () => {
    const cleaned = sanitizeTtsText('  ¡Hermano! 🍻🔥  Qué noche   se armó.  ');
    expect(cleaned).toBe('¡Hermano! Qué noche se armó.');
  });
});
