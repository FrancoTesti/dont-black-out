import { useEffect, useState } from 'react';
import { TopBar } from '@/components/ui/TopBar';
import { useLanguage } from '@/context/LanguageContext';
import { handleLoadLeaderboard } from '@/handlers/catalog.handler';
import type { LeaderboardEntry } from '@/types/api';

export function LeaderboardPage() {
  const { locale, t } = useLanguage();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    handleLoadLeaderboard(locale)
      .then((items) => {
        if (active) setEntries(items);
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
  }, [locale, t.app.errorGeneric]);

  return (
    <div className="page-shell">
      <TopBar />
      <main>
        <h1>{t.leaderboardPage.title}</h1>
        <p className="muted-text">{t.leaderboardPage.subtitle}</p>
        {error && <p className="error-banner">{error}</p>}

        {loading ? (
          <p className="muted-text">{t.app.loading}</p>
        ) : entries.length === 0 ? (
          <p className="muted-text">{t.leaderboardPage.empty}</p>
        ) : (
          <div className="table-wrap">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>{t.leaderboardPage.rank}</th>
                  <th>{t.leaderboardPage.player}</th>
                  <th>{t.leaderboardPage.archetype}</th>
                  <th>{t.leaderboardPage.ending}</th>
                  <th>{t.leaderboardPage.friends}</th>
                  <th>{t.leaderboardPage.score}</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((row) => (
                  <tr key={`${row.rank}-${row.username}-${row.endedAt}`}>
                    <td>{row.rank}</td>
                    <td>@{row.username}</td>
                    <td>{row.archetype}</td>
                    <td>{row.ending ?? '—'}</td>
                    <td>{row.friends}</td>
                    <td>
                      <strong>{row.score}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
