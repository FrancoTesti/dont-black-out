import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { EndingSummary } from '@/components/game/EndingSummary';
import { EventModal } from '@/components/game/EventModal';
import { SceneView } from '@/components/game/SceneView';
import { StatsBar } from '@/components/game/StatsBar';
import { TopBar } from '@/components/ui/TopBar';
import { useLanguage } from '@/context/LanguageContext';
import { handleLoadArchetypes } from '@/handlers/catalog.handler';
import {
  handleGoToClub,
  handleLoadRun,
  handleLoadSummary,
  handleMoveZone,
  handlePerformAction,
  handleResolveEventChoice,
  handleStartRun,
} from '@/handlers/game.handler';
import type { ArchetypeView, GameZone, RunSummary, RunView } from '@/types/api';

function formatDelta(label: string, value: number, suffix = ''): string | null {
  if (value === 0) return null;
  const sign = value > 0 ? '+' : '';
  return `${label} ${sign}${value}${suffix}`;
}

export function PlayPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { locale, t } = useLanguage();

  const [archetypes, setArchetypes] = useState<ArchetypeView[]>([]);
  const [run, setRun] = useState<RunView | null>(null);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);
    setLoading(true);

    if (id) {
      const numericId = Number(id);
      if (!Number.isInteger(numericId) || numericId <= 0) {
        navigate('/play', { replace: true });
        return;
      }

      handleLoadRun(numericId, locale)
        .then(async (loaded) => {
          if (!active) return;
          setRun(loaded);
          if (loaded.status !== 'active') {
            const loadedSummary = await handleLoadSummary(loaded.id, locale);
            if (active) setSummary(loadedSummary);
          } else {
            setSummary(null);
          }
        })
        .catch((err) => {
          if (active) {
            setRun(null);
            setError(err instanceof Error ? err.message : t.app.errorGeneric);
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setRun(null);
      setSummary(null);
      handleLoadArchetypes(locale)
        .then((items) => {
          if (active) setArchetypes(items);
        })
        .catch((err) => {
          if (active) setError(err instanceof Error ? err.message : t.app.errorGeneric);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [id, locale, navigate, t.app.errorGeneric]);

  const syncRunResult = async (next: RunView) => {
    setRun(next);
    if (next.status !== 'active') {
      const loadedSummary = await handleLoadSummary(next.id, locale);
      setSummary(loadedSummary);
    }
  };

  const handleSelectArchetype = async (archetypeCode: string) => {
    setError(null);
    setBusy(true);
    try {
      const created = await handleStartRun(archetypeCode, locale);
      setRun(created);
      navigate(`/play/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleZoneClick = async (zone: GameZone) => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handleMoveZone(run.id, zone, locale));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleClubClick = async () => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handleGoToClub(run.id, locale));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleActionClick = async (code: string) => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handlePerformAction(run.id, code, locale));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleChoiceClick = async (choiceCode: string) => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handleResolveEventChoice(run.id, choiceCode, locale));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handlePlayAgain = () => {
    setRun(null);
    setSummary(null);
    navigate('/play');
  };

  return (
    <div className="page-shell">
      <TopBar />

      {error && <p className="error-banner">{error}</p>}

      {loading ? (
        <p className="muted-text center-text">{t.app.loading}</p>
      ) : summary && run && run.status !== 'active' ? (
        <EndingSummary summary={summary} onPlayAgain={handlePlayAgain} />
      ) : run ? (
        <main className="game-layout">
          <SceneView
            zone={run.zone}
            zoneLabel={run.zoneLabel}
            phase={run.phase}
            clock={run.clock}
            alcohol={run.stats.alcohol}
            friends={run.stats.friends}
            lastMessage={run.lastMessage}
            madeNewFriend={run.madeNewFriend}
          />

          <StatsBar stats={run.stats} />

          <section className="panel">
            <div className="panel-head">
              <h2>{t.game.zonesTitle}</h2>
              {run.phase === 'pregame' && (
                <button
                  type="button"
                  className="btn btn-club"
                  disabled={!run.canGoToClub || busy}
                  onClick={handleClubClick}
                >
                  {t.game.goToClub} (${run.clubEntryFee})
                </button>
              )}
            </div>
            <div className="zone-row">
              {run.availableZones.map((zone) => (
                <button
                  key={zone.code}
                  type="button"
                  className={`zone-btn ${zone.current ? 'is-current' : ''}`}
                  disabled={zone.current || busy || Boolean(run.pendingEvent)}
                  onClick={() => handleZoneClick(zone.code)}
                >
                  {zone.label}
                </button>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2>{t.game.actionsTitle}</h2>
            <div className="actions-grid">
              {run.availableActions.map((action) => {
                const tags = [
                  formatDelta(t.game.stats.alcohol, action.alcoholDelta, '%'),
                  formatDelta(t.game.stats.hype, action.hypeDelta),
                  formatDelta(t.game.stats.bladder, action.bladderDelta, '%'),
                  formatDelta(t.game.stats.energy, action.energyDelta, '%'),
                ].filter((tag): tag is string => tag !== null);

                return (
                  <button
                    key={action.code}
                    type="button"
                    className="action-card"
                    disabled={!action.canAfford || busy || Boolean(run.pendingEvent)}
                    onClick={() => handleActionClick(action.code)}
                  >
                    <div className="action-head">
                      <strong>{action.name}</strong>
                      <span className="action-meta">
                        {action.cost > 0 ? `$${action.cost}` : t.game.free} · {action.minutes}{' '}
                        {t.game.minutes}
                      </span>
                    </div>
                    <p className="action-desc">{action.description}</p>
                    <div className="action-tags">
                      {tags.map((tag) => (
                        <span key={tag} className="tag-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {run.pendingEvent && (
            <EventModal event={run.pendingEvent} busy={busy} onSelectChoice={handleChoiceClick} />
          )}
        </main>
      ) : (
        <main className="archetype-section">
          <h1>{t.game.chooseArchetype}</h1>
          <p className="muted-text">{t.game.chooseArchetypeSub}</p>
          <div className="archetype-grid">
            {archetypes.map((item) => (
              <article key={item.code} className="archetype-card">
                <h2>{item.name}</h2>
                <p>{item.description}</p>
                <div className="action-tags">
                  <span className="tag-chip">
                    {t.game.stats.cash}: ${item.startingCash}
                  </span>
                  <span className="tag-chip">
                    {t.game.stats.energy}: {item.startingEnergy}%
                  </span>
                  <span className="tag-chip">
                    {t.game.stats.hype}: {item.startingHype}
                  </span>
                  <span className="tag-chip">
                    {t.game.stats.friends}: {item.startingFriends}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy}
                  onClick={() => handleSelectArchetype(item.code)}
                >
                  {t.game.startNight}
                </button>
              </article>
            ))}
          </div>
        </main>
      )}
    </div>
  );
}
