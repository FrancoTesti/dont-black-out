import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';
import type { RunView } from '@/types/api';
import type { HeldDrink } from './scene/FirstPersonHand';
import type { ResolvedInteractable } from './scene/interactables';

interface GameHudProps {
  run: RunView;
  focused: ResolvedInteractable | null;
  heldDrink: HeldDrink | null;
  locked: boolean;
  modalOpen: boolean;
  busy: boolean;
  hasStarted: boolean;
  error: string | null;
  localNotice: string | null;
  onRequestLock: () => void;
  onOpenPhone: () => void;
}

interface ObjectiveItem {
  id: string;
  text: string;
  done?: boolean;
  urgent?: boolean;
}

function getObjectives(
  run: RunView,
  hud: ReturnType<typeof useLanguage>['t']['game']['hud'],
): ObjectiveItem[] {
  const list: ObjectiveItem[] = [];

  if (run.stats.alcohol >= 75) {
    list.push({ id: 'urgent-water', text: hud.objUrgentWater, urgent: true });
  }
  if (run.stats.bladder >= 75) {
    list.push({ id: 'urgent-restroom', text: hud.objUrgentRestroom, urgent: true });
  }
  if (run.stats.energy <= 25) {
    list.push({ id: 'urgent-energy', text: hud.objUrgentEnergy, urgent: true });
  }

  if (run.phase === 'pregame') {
    list.push({
      id: 'plan',
      text: run.plan === 'pending' ? '📱 [P] Elegí tu plan en el celular' : '📱 Plan elegido',
      done: run.plan !== 'pending',
    });
    list.push({
      id: 'dni',
      text: '🪪 Agarrá tu DNI (mesa de luz)',
      done: run.hasId,
    });
    list.push({
      id: 'ticket',
      text: `🎟️ [P] Comprá la entrada QR ($${run.clubEntryFee})`,
      done: run.hasTicket,
    });
    list.push({
      id: 'go-club',
      text: hud.objGoToClub,
      done: false,
    });
  } else {
    list.push({
      id: 'club-enjoy',
      text: hud.objClubEnjoy,
      done: run.stats.hype >= 60,
    });
    list.push({
      id: 'friends',
      text: hud.objMakeFriends,
      done: run.stats.friends >= 2,
    });
    list.push({
      id: 'survive',
      text: hud.objSurvive,
      done: false,
    });
  }

  return list.slice(0, 4);
}

export function GameHud({
  run,
  focused,
  heldDrink,
  locked,
  modalOpen,
  busy,
  hasStarted,
  error,
  localNotice,
  onRequestLock,
  onOpenPhone,
}: GameHudProps) {
  const { locale, t } = useLanguage();
  const isEs = locale === 'es';
  const objectives = getObjectives(run, t.game.hud);
  const { alcohol, hype, bladder, energy, cash, friends, score } = run.stats;
  const showPauseOverlay = !locked && !run.pendingEvent && !modalOpen;
  const hasPhoneAlert =
    run.plan === 'pending' || (!run.hasTicket && run.phase === 'pregame');

  const meters = [
    { key: 'alcohol', label: t.game.stats.alcohol, value: alcohol, suffix: '%', color: alcohol >= 75 ? '#ff3b5c' : '#ff9f1c' },
    { key: 'hype', label: t.game.stats.hype, value: hype, suffix: '', color: '#38e8ff' },
    { key: 'bladder', label: t.game.stats.bladder, value: bladder, suffix: '%', color: bladder >= 75 ? '#ff3b5c' : '#ffd166' },
    { key: 'energy', label: t.game.stats.energy, value: energy, suffix: '%', color: energy <= 25 ? '#ff3b5c' : '#35e08a' },
  ];

  return (
    <div className="fps-hud">
      {/* Top row: Objectives (left) + Clock/Zone/Counters (right) */}
      <div className="fps-top">
        <aside className="fps-objectives">
          <div className="fps-obj-title">{t.game.hud.objectivesTitle}</div>
          <ul>
            {objectives.map((obj) => (
              <li
                key={obj.id}
                className={`${obj.done ? 'is-done' : ''} ${obj.urgent ? 'is-urgent' : ''}`}
              >
                <span className="fps-obj-dot">{obj.done ? '✓' : obj.urgent ? '!' : '•'}</span>
                <span>{obj.text}</span>
              </li>
            ))}
          </ul>
        </aside>

        <div className="fps-status-right">
          <div className="fps-zone-badge">
            <span className="scene-phase-pill">
              {run.phase === 'pregame' ? t.game.phasePregame : t.game.phaseClub}
            </span>
            <strong className="fps-zone-name">{run.zoneLabel}</strong>
          </div>
          <div className="fps-clock-row">
            <span className="scene-clock">{run.clock}</span>
          </div>
          <div className="fps-chips">
            <span>${cash}</span>
            <span>
              {t.game.stats.friends}: {friends}
            </span>
            <span>
              {t.game.stats.score}: {score}
            </span>
          </div>
          <div className="fps-chips">
            <span className={run.hasId ? 'chip-ok' : ''}>
              {run.hasId ? '🪪 DNI ✓' : '🪪 DNI ✕'}
            </span>
            <span className={run.hasTicket ? 'chip-ok' : ''}>
              {run.hasTicket ? '🎟️ QR ✓' : '🎟️ QR ✕'}
            </span>
            <button
              type="button"
              className={`fps-phone-pill ${hasPhoneAlert ? 'is-alert' : ''}`}
              onClick={onOpenPhone}
            >
              📱 [P] {isEs ? 'Celu' : 'Phone'}
            </button>
          </div>
        </div>
      </div>

      {/* Center crosshair & interact prompt */}
      {locked && !run.pendingEvent && (
        <div className="fps-center">
          <div className={`fps-crosshair ${focused ? 'is-active' : ''}`} aria-hidden="true" />
          {focused && (
            <div className={`fps-prompt ${focused.disabled ? 'is-disabled' : ''}`}>
              <kbd>{t.game.hud.pressKey}</kbd>
              <div className="fps-prompt-text">
                <strong>{focused.label}</strong>
                {focused.disabled ? (
                  <small>{t.game.hud.notEnoughCash}</small>
                ) : (
                  focused.subtitle && <small>{focused.subtitle}</small>
                )}
              </div>
              {busy && <span className="fps-busy-dot">…</span>}
            </div>
          )}
        </div>
      )}

      {/* Held drink badge (bottom-right) */}
      {heldDrink && locked && !run.pendingEvent && (
        <div className="fps-held-drink">
          <div className="fps-held-head">
            <strong>
              {heldDrink.name}
              {typeof heldDrink.mixRatio === 'number'
                ? ` (${heldDrink.mixRatio}/${100 - heldDrink.mixRatio})`
                : ''}
            </strong>
            <span>
              {heldDrink.sipsLeft}/{heldDrink.totalSips} {t.game.hud.sipsLeft}
            </span>
          </div>
          <div className="fps-sip-pips">
            {Array.from({ length: heldDrink.totalSips }).map((_, i) => (
              <span key={i} className={`sip-pip ${i < heldDrink.sipsLeft ? 'is-full' : ''}`} />
            ))}
          </div>
          <small>{t.game.hud.sipHint}</small>
        </div>
      )}

      {/* Bottom: Toasts + compact Minecraft-style stat bars */}
      <div className="fps-bottom">
        {error && <p className="scene-alert">{error}</p>}
        {localNotice && <p className="scene-caption">{localNotice}</p>}
        {alcohol >= 86 && <p className="scene-alert">{t.game.dangerWarning}</p>}
        {run.madeNewFriend && <p className="scene-toast scene-toast-friend">{t.game.newFriend}</p>}
        {run.lastMessage && <p className="scene-caption">{run.lastMessage}</p>}

        <div className="fps-bars">
          {meters.map((m) => (
            <div key={m.key} className="fps-bar-item">
              <div className="fps-bar-head">
                <span>{m.label}</span>
                <strong>
                  {m.value}
                  {m.suffix}
                </strong>
              </div>
              <div className="fps-bar-track">
                <div
                  className="fps-bar-fill"
                  style={{
                    width: `${Math.max(0, Math.min(100, m.value))}%`,
                    background: m.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className="fps-controls-strip">{t.game.hud.controlsHint}</p>
      </div>

      {/* Click-to-play / Pause overlay */}
      {showPauseOverlay && (
        <div className="fps-pause-overlay" onClick={onRequestLock}>
          <div className="fps-pause-card" onClick={(e) => e.stopPropagation()}>
            <h2>{hasStarted ? t.game.hud.pausedTitle : t.app.title}</h2>
            <p className="fps-pause-sub">{t.game.hud.clickToPlay}</p>

            <ul className="fps-controls-list">
              <li>{t.game.hud.controlsMove}</li>
              <li>{t.game.hud.controlsLook}</li>
              <li>{t.game.hud.controlsInteract}</li>
              <li>{t.game.hud.controlsPause}</li>
            </ul>

            <button type="button" className="btn btn-primary fps-resume-btn" onClick={onRequestLock}>
              {hasStarted ? t.game.hud.resume : t.home.playNow}
            </button>

            <div className="fps-pause-links">
              <Link to="/" className="btn btn-secondary">
                {t.app.backHome}
              </Link>
              <Link to="/endings" className="btn btn-secondary">
                {t.nav.endings}
              </Link>
              <Link to="/leaderboard" className="btn btn-secondary">
                {t.nav.leaderboard}
              </Link>
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
