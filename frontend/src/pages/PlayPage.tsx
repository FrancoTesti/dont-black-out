import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { EndingSummary } from '@/components/game/EndingSummary';
import { EventModal } from '@/components/game/EventModal';
import { SceneView } from '@/components/game/SceneView';
import { TopBar } from '@/components/ui/TopBar';
import { useLanguage } from '@/context/LanguageContext';
import { updateSettings, type PlayerGender } from '@/utils/settings';
import { getPlayerVoiceId, speak, stopSpeaking, unlockSpeechAudio } from '@/utils/speech';
import { handleLoadArchetypes } from '@/handlers/catalog.handler';
import {
  handleBoardCombi,
  handleBuyTicket,
  handleChoosePlan,
  handleExitCombi,
  handleGoToClub,
  handleLoadRun,
  handleLoadSummary,
  handleMoveZone,
  handlePerformAction,
  handlePickupId,
  handleResolveEventChoice,
  handleShareDrink,
  handleStartRun,
  handleTalkToNpc,
} from '@/handlers/game.handler';
import type { ActionOptions } from '@/services/game.service';
import type {
  ArchetypeView,
  GameZone,
  NpcDialogueView,
  NpcSubtopic,
  NpcTopic,
  RunSummary,
  RunView,
  SelectableNightPlan,
} from '@/types/api';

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
  const [selectedGender, setSelectedGender] = useState<PlayerGender | null>(null);

  useEffect(() => () => stopSpeaking(), []);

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

  const handleSelectGender = (gender: PlayerGender) => {
    setSelectedGender(gender);
    updateSettings({ playerGender: gender });
    unlockSpeechAudio();
  };

  const handlePreviewPlayerVoice = (gender: PlayerGender) => {
    unlockSpeechAudio();
    const isEs = locale === 'es';
    speak(
      isEs
        ? '¡Qué noche se armó! Hoy salimos con todo pero sin quebrar.'
        : "What a night! Let's go out, have fun, and make it to 6 AM.",
      isEs ? 'es' : 'en',
      getPlayerVoiceId(gender),
      { isNpc: false },
    );
  };

  const handleSelectArchetype = async (archetypeCode: string) => {
    if (!selectedGender) {
      setError(t.game.genderRequiredHint);
      return;
    }
    updateSettings({ playerGender: selectedGender });
    stopSpeaking();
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

  const handleCombiBoard = async () => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handleBoardCombi(run.id, locale));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleCombiExit = async () => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handleExitCombi(run.id, locale));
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

  const handlePlanSelect = async (plan: SelectableNightPlan) => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handleChoosePlan(run.id, plan, locale));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleNpcTalk = async (
    npcId: string,
    topic: NpcTopic,
    subtopic?: NpcSubtopic,
  ): Promise<NpcDialogueView | null> => {
    if (!run || busy) return null;
    setError(null);
    setBusy(true);
    try {
      const result = await handleTalkToNpc(run.id, npcId, topic, locale, subtopic);
      await syncRunResult(result.run);
      return result.dialogue;
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleIdPickup = async () => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handlePickupId(run.id, locale));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleTicketBuy = async () => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handleBuyTicket(run.id, locale));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleCupShare = async (npcId: string, drinkCode: string): Promise<string | null> => {
    if (!run || busy) return null;
    setError(null);
    setBusy(true);
    try {
      const result = await handleShareDrink(run.id, npcId, drinkCode, locale);
      await syncRunResult(result.run);
      return result.reply;
    } catch (err) {
      setError(err instanceof Error ? err.message : t.app.errorGeneric);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleActionClick = async (code: string, options?: ActionOptions) => {
    if (!run || busy) return;
    setError(null);
    setBusy(true);
    try {
      await syncRunResult(await handlePerformAction(run.id, code, locale, options));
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
    setSelectedGender(null);
    navigate('/play');
  };

  if (!loading && run && run.status === 'active') {
    return (
      <>
        <SceneView
          run={run}
          busy={busy}
          error={error}
          onAction={handleActionClick}
          onMoveZone={handleZoneClick}
          onBoardCombi={handleCombiBoard}
          onExitCombi={handleCombiExit}
          onGoToClub={handleClubClick}
          onChoosePlan={handlePlanSelect}
          onPickupId={handleIdPickup}
          onBuyTicket={handleTicketBuy}
          onTalkToNpc={handleNpcTalk}
          onShareDrink={handleCupShare}
        />
        {run.pendingEvent && (
          <EventModal event={run.pendingEvent} busy={busy} onSelectChoice={handleChoiceClick} />
        )}
      </>
    );
  }

  return (
    <div className="page-shell">
      <TopBar />

      {error && <p className="error-banner">{error}</p>}

      {loading ? (
        <p className="muted-text center-text">{t.app.loading}</p>
      ) : summary && run && run.status !== 'active' ? (
        <EndingSummary summary={summary} onPlayAgain={handlePlayAgain} />
      ) : (
        <main className="archetype-section">
          <section className="gender-picker" aria-label={t.game.chooseCharacterGender}>
            <h2>{t.game.chooseCharacterGender}</h2>
            <p className="muted-text">{t.game.chooseCharacterGenderSub}</p>
            <div className="gender-options">
              {(['male', 'female'] as const).map((gender) => {
                const isSelected = selectedGender === gender;
                return (
                  <div
                    key={gender}
                    className={`gender-card ${isSelected ? 'is-selected' : ''}`}
                  >
                    <button
                      type="button"
                      className="gender-select-btn"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectGender(gender)}
                    >
                      <span className="gender-emoji" aria-hidden="true">
                        {gender === 'male' ? '👨' : '👩'}
                      </span>
                      <strong>
                        {gender === 'male' ? t.game.genderMale : t.game.genderFemale}
                      </strong>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary gender-preview-btn"
                      onClick={() => handlePreviewPlayerVoice(gender)}
                    >
                      🔊 {t.game.testMyVoice}
                    </button>
                  </div>
                );
              })}
            </div>
            {!selectedGender && <p className="gender-hint">{t.game.genderRequiredHint}</p>}
          </section>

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
                  disabled={busy || !selectedGender}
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
