import { useLanguage } from '@/context/LanguageContext';
import type { Locale } from '@/i18n/types';

const LOCALES: Locale[] = ['es', 'en'];

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div className="lang-switcher" role="group" aria-label={t.language.label}>
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          className={`lang-btn ${locale === code ? 'is-active' : ''}`}
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
