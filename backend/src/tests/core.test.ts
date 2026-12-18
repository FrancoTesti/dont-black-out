import { describe, expect, it } from 'vitest';
import { evaluateNpcTopicExchange, getNpcProfile } from '../services/npc-catalog';
import { HttpError } from '../shared/http-error';
import { isLocale, resolveLocalizedText } from '../types/i18n';

describe('i18n helpers', () => {
  it('validates supported locales', () => {
    expect(isLocale('es')).toBe(true);
    expect(isLocale('en')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale(null)).toBe(false);
  });

  it('resolves requested locale and falls back to Spanish when empty', () => {
    const label = { es: 'Agua', en: 'Water' };
    expect(resolveLocalizedText(label, 'es')).toBe('Agua');
    expect(resolveLocalizedText(label, 'en')).toBe('Water');

    const spanishOnly = { es: 'Patio', en: '' };
    expect(resolveLocalizedText(spanishOnly, 'en')).toBe('Patio');
  });
});

describe('HttpError', () => {
  it('stores status code, message and optional details', () => {
    const err = new HttpError(404, 'Not found', { id: 1 });
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe('Not found');
    expect(err.details).toEqual({ id: 1 });
  });
});

describe('NPC topic conversations & affinity', () => {
  it('boosts affinity on favorite topics and penalizes repeats or rude comments', () => {
    const santi = getNpcProfile('santi')!;
    expect(santi.name).toBe('Santi');

    const fav = evaluateNpcTopicExchange(santi, 'football', false, 0);
    expect(fav.affinityDelta).toBeGreaterThan(15);

    const repeated = evaluateNpcTopicExchange(santi, 'football', true, 0);
    expect(repeated.affinityDelta).toBeLessThan(0);

    const rude = evaluateNpcTopicExchange(santi, 'rude', false, 0);
    expect(rude.affinityDelta).toBeLessThanOrEqual(-25);
  });

  it('uses distinct football subtopics for longer conversations', () => {
    const santi = getNpcProfile('santi')!;
    const match = evaluateNpcTopicExchange(santi, 'football', false, 0, 'fb_match');
    const nationalTeam = evaluateNpcTopicExchange(santi, 'football', false, 0, 'fb_argentina');

    expect(match.playerLine.es).not.toBe(nationalTeam.playerLine.es);
    expect(match.reply.es).not.toBe(nationalTeam.reply.es);
  });
});
