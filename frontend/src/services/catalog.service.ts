import type { Locale } from '@/i18n/types';
import type { ArchetypeView, EndingView } from '@/types/api';
import { api } from './api';

export function getArchetypes(locale: Locale) {
  return api<{ archetypes: ArchetypeView[] }>(`/archetypes?lang=${locale}`, 'GET', undefined, {
    locale,
  });
}

export function getEndings(locale: Locale) {
  return api<{ endings: EndingView[] }>(`/endings?lang=${locale}`, 'GET', undefined, { locale });
}
