import { useEffect, useState } from 'react';
import { TopBar } from '@/components/ui/TopBar';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { handleLoadEndings } from '@/handlers/catalog.handler';
import type { EndingView } from '@/types/api';

export function EndingsPage() {
  const { locale, t } = useLanguage();
  const { user } = useAuth();
  const [endings, setEndings] = useState<EndingView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    handleLoadEndings(locale)
      .then((items) => {
        if (active) setEndings(items);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : t.app.errorGeneric);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [locale, user, t.app.errorGeneric]);

  const unlockedCount = endings.filter((e) => e.unlocked).length;

  return (
    <div className="page-shell">
      <TopBar />
      <main>
        <h1>{t.endingsPage.title}</h1>
        <p className="muted-text">{t.endingsPage.subtitle}</p>
        {user ? (
          <p className="unlocked-counter">
            {unlockedCount} / {endings.length} {t.endingsPage.unlockedCount}
          </p>
        ) : (
          <p className="guest-hint">{t.endingsPage.guestNotice}</p>
        )}

        {error && <p className="error-banner">{error}</p>}
        {loading ? (
          <p className="muted-text">{t.app.loading}</p>
        ) : (
          <div className="endings-grid">
            {endings.map((item) => (
              <article
                key={item.code}
                className={`ending-tile ${item.unlocked ? 'is-unlocked' : 'is-locked'}`}
              >
                <span className={`category-pill cat-${item.category}`}>
                  {item.category === 'victory' ? t.endingsPage.victory : t.endingsPage.defeat}
                </span>
                <h2>{item.unlocked ? item.title : `??? (${t.endingsPage.lockedLabel})`}</h2>
                <p>{item.unlocked ? item.description : '—'}</p>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
