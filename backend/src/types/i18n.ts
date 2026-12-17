export type Locale = 'es' | 'en';

export interface LocalizedText {
  es: string;
  en: string;
}

export function isLocale(value: unknown): value is Locale {
  return value === 'es' || value === 'en';
}

export function resolveLocalizedText(text: LocalizedText, locale: Locale): string {
  const primary = text[locale]?.trim();
  if (primary) return primary;
  return text.es.trim() || text.en.trim();
}
