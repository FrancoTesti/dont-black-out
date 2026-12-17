import { describe, expect, it } from 'vitest';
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
