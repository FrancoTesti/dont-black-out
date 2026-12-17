import type { Request } from 'express';
import { isLocale, type Locale } from '../types/i18n';

export function resolveRequestLocale(req: Request): Locale {
  const queryLang = typeof req.query.lang === 'string' ? req.query.lang.trim().toLowerCase() : '';
  if (isLocale(queryLang)) return queryLang;

  const header = req.headers['accept-language'];
  if (typeof header === 'string') {
    const primary = header.split(',')[0]?.trim().slice(0, 2).toLowerCase();
    if (isLocale(primary)) return primary;
  }

  return 'es';
}
