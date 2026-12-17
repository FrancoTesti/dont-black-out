import { useEffect, useState } from 'react';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';

type ApiStatus = 'checking' | 'online' | 'offline';

export function HomePage() {
  const { t } = useLanguage();
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/health', { signal: controller.signal })
      .then((res) => setApiStatus(res.ok ? 'online' : 'offline'))
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus('offline');
        }
      });

    return () => controller.abort();
  }, []);

  const statusText =
    apiStatus === 'online'
      ? t.home.apiOnline
      : apiStatus === 'offline'
        ? t.home.apiOffline
        : t.home.apiChecking;

  return (
    <div className="home-shell">
      <header className="top-bar">
        <span className="brand-mark">{t.app.title}</span>
        <div className="top-bar-actions">
          <span className={`status-pill status-${apiStatus}`}>
            <span className="status-dot" aria-hidden="true" />
            {t.home.apiStatusLabel}: {statusText}
          </span>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="hero">
        <span className="hero-badge">{t.app.badge}</span>
        <h1 className="hero-title">{t.app.title}</h1>
        <p className="hero-tagline">{t.app.tagline}</p>
        <h2 className="hero-headline">{t.home.headline}</h2>
        <p className="hero-description">{t.home.description}</p>

        <div className="hero-cta">
          <button type="button" className="btn btn-primary" disabled>
            {t.home.playGuest}
          </button>
          <button type="button" className="btn btn-secondary" disabled>
            {t.home.signIn}
          </button>
        </div>
        <p className="hero-note">{t.home.comingSoon}</p>

        <section className="pillars" aria-label={t.home.headline}>
          <article className="pillar-card">
            <h3>{t.home.pillars.freedomTitle}</h3>
            <p>{t.home.pillars.freedomDesc}</p>
          </article>
          <article className="pillar-card">
            <h3>{t.home.pillars.balanceTitle}</h3>
            <p>{t.home.pillars.balanceDesc}</p>
          </article>
          <article className="pillar-card">
            <h3>{t.home.pillars.friendsTitle}</h3>
            <p>{t.home.pillars.friendsDesc}</p>
          </article>
        </section>
      </main>
    </div>
  );
}
