import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopBar } from '@/components/ui/TopBar';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { type ApiStatus, handleCheckHealth } from '@/handlers/home.handler';

export function HomePage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    const controller = new AbortController();
    handleCheckHealth(controller.signal)
      .then(setApiStatus)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <div className="page-shell">
      <TopBar apiStatus={apiStatus} />

      <main className="hero">
        <span className="hero-badge">{t.app.badge}</span>
        <h1 className="hero-title">{t.app.title}</h1>
        <p className="hero-tagline">{t.app.tagline}</p>
        <h2 className="hero-headline">{t.home.headline}</h2>
        <p className="hero-description">{t.home.description}</p>

        <div className="hero-cta">
          <Link to="/play" className="btn btn-primary">
            {user ? t.home.playNow : t.home.playGuest}
          </Link>
          {!user && (
            <Link to="/login" className="btn btn-secondary">
              {t.home.signIn}
            </Link>
          )}
        </div>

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
