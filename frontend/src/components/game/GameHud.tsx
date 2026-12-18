import { useSyncExternalStore } from 'react';
import { getSettings, subscribeSettings } from '@/utils/settings';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';
import type { RunView } from '@/types/api';
import type { HeldDrink } from './scene/FirstPersonHand';
import { isConsumeInteractable, type ResolvedInteractable } from './scene/interactables';

interface GameHudProps {
  run: RunView;
  focused: ResolvedInteractable | null;
  heldDrink: HeldDrink | null;
  inBed: boolean;
  inCombiSeat: boolean;
  holdProgress: number;
  modalOpen: boolean;
  busy: boolean;
  error: string | null;
  localNotice: string | null;
  onOpenPhone: () => void;
  onLeaveBed: () => void;
  onLeaveCombiSeat: () => void;
}

interface ObjectiveItem {
  id: string;
  text: string;
  done?: boolean;
  urgent?: boolean;
}

function getObjectives(
  run: RunView,
  isEs: boolean,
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

  if (run.zone === 'combi') {
    list.push({
      id: 'combi-stand',
      text: isEs
        ? '🚐 Parate [WASD], armá un trago en la heladerita y compartí vaso [R]'
        : '🚐 Stand up [WASD], mix a drink at the cooler & share your cup [R]',
      done: false,
    });
    list.push({
      id: 'combi-ticket',
      text: isEs
        ? `🎟️ [P] Revisá tener la entrada QR ($${run.clubEntryFee})`
        : `🎟️ [P] Make sure you have your QR ticket ($${run.clubEntryFee})`,
      done: run.hasTicket,
    });
    list.push({
      id: 'combi-exit',
      text: isEs
        ? '🚪 Bajate por la puerta delantera al llegar al boliche'
        : '🚪 Step out the front door when ready for the club',
      done: false,
    });
  } else if (run.zone === 'club_entrance') {
    list.push({
      id: 'entrance-walk',
      text: isEs
        ? '🚶 Caminá por las vallas hasta la puerta del boliche'
        : '🚶 Walk through the barriers to the club entrance',
      done: false,
    });
    list.push({
      id: 'entrance-ticket',
      text: isEs
        ? '🪪 Mostrá DNI + Entrada QR a los patovicas Marcos y Rolo'
        : '🪪 Show ID + QR ticket to bouncers Marcos & Rolo',
      done: run.hasId && run.hasTicket,
      urgent: !run.hasId || !run.hasTicket,
    });
  } else if (run.phase === 'pregame') {
    const planText =
      run.plan === 'pending'
        ? isEs
          ? '📱 [P] Organizá en el celu: ¿previa o directo?'
          : '📱 [P] Organize on phone: pre-game or direct?'
        : run.plan === 'pregame_friends' || run.plan === 'friends'
          ? isEs
            ? '📱 Plan: Previa en casa con los pibes'
            : '📱 Plan: Pre-game at home'
          : isEs
            ? '📱 Plan: Directo al boliche'
            : '📱 Plan: Straight to the club';

    list.push({
      id: 'plan',
      text: planText,
      done: run.plan !== 'pending',
      urgent: run.plan === 'pending',
    });
    list.push({
      id: 'dni',
      text: isEs ? '🪪 Agarrá tu DNI (mesa de luz)' : '🪪 Grab your ID (nightstand)',
      done: run.hasId,
    });
    list.push({
      id: 'ticket',
      text: isEs
        ? `🎟️ [P] Comprá la entrada QR ($${run.clubEntryFee})`
        : `🎟️ [P] Buy QR ticket ($${run.clubEntryFee})`,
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
  inBed,
  inCombiSeat,
  holdProgress,
  modalOpen,
  busy,
  error,
  localNotice,
  onOpenPhone,
  onLeaveBed,
  onLeaveCombiSeat,
}: GameHudProps) {
  const { locale, t } = useLanguage();
  const showHint = useSyncExternalStore(subscribeSettings, () => getSettings().showControlsHint);
  const isEs = locale === 'es';
  const [menuOpen, setMenuOpen] = useState(false);

  const objectives = getObjectives(run, isEs, t.game.hud);
  const { alcohol, hype, bladder, energy, cash, friends, score } = run.stats;
  const hasPhoneAlert = run.plan === 'pending' || (!run.hasTicket && run.phase === 'pregame');
  const activeWorld = !run.pendingEvent && !modalOpen;

  const meters = [
    {
      key: 'alcohol',
      label: t.game.stats.alcohol,
      value: alcohol,
      suffix: '%',
      color: alcohol >= 75 ? '#ff3b5c' : '#ff9f1c',
    },
    { key: 'hype', label: t.game.stats.hype, value: hype, suffix: '', color: '#38e8ff' },
    {
      key: 'bladder',
      label: t.game.stats.bladder,
      value: bladder,
      suffix: '%',
      color: bladder >= 75 ? '#ff3b5c' : '#ffd166',
    },
    {
      key: 'energy',
      label: t.game.stats.energy,
      value: energy,
      suffix: '%',
      color: energy <= 25 ? '#ff3b5c' : '#35e08a',
    },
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
            <button
              type="button"
              className="fps-menu-pill"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Menu"
            >
              ☰
            </button>
          </div>

          {menuOpen && (
            <div className="fps-quick-menu">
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
          )}
        </div>
      </div>

      {/* Bed spawn banner */}
      {inBed && run.zone === 'bedroom' && activeWorld && (
        <div className="fps-bed-banner">
          <span>
            {isEs
              ? '🛏️ Estás en tu cama · Te llegaron mensajes de los pibes'
              : '🛏️ You are in bed · Messages from your friends arrived'}
          </span>
          <div className="fps-bed-actions">
            <button type="button" className="btn btn-primary" onClick={onOpenPhone}>
              {isEs ? '📱 Abrir celular [P]' : '📱 Open phone [P]'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onLeaveBed}>
              {isEs ? 'Levantarse [WASD]' : 'Get up [WASD]'}
            </button>
          </div>
        </div>
      )}

      {/* Combi seat banner */}
      {inCombiSeat && run.zone === 'combi' && activeWorld && (
        <div className="fps-bed-banner">
          <span>
            {isEs
              ? '🚐 Vas sentado en la combi rumbo al boliche · Podés pararte, armar trago y compartir vaso'
              : '🚐 Riding in the party van · Stand up, pour a drink and share your cup'}
          </span>
          <div className="fps-bed-actions">
            <button type="button" className="btn btn-primary" onClick={onLeaveCombiSeat}>
              {isEs
                ? 'Pararse en el pasillo [WASD / Espacio]'
                : 'Stand up in the aisle [WASD / Space]'}
            </button>
          </div>
        </div>
      )}

      {/* Center crosshair & interact prompt (never hidden by pointer-lock state) */}
      {activeWorld && (
        <div className="fps-center">
          <div className={`fps-crosshair ${focused ? 'is-active' : ''}`} aria-hidden="true" />
          {focused && (
            <div className={`fps-prompt ${focused.disabled ? 'is-disabled' : ''}`}>
              <kbd>{isConsumeInteractable(focused) ? 'CLICK' : t.game.hud.pressKey}</kbd>
              <div className="fps-prompt-text">
                <strong>{focused.label}</strong>
                {focused.disabled ? (
                  <small>{t.game.hud.notEnoughCash}</small>
                ) : (
                  focused.subtitle && <small>{focused.subtitle}</small>
                )}
              </div>
              {busy && <span className="fps-busy-dot">…</span>}
              {holdProgress > 0 && (
                <div className="fps-hold-bar">
                  <span style={{ width: `${Math.round(holdProgress * 100)}%` }} />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Held drink badge (bottom-right) */}
      {heldDrink && activeWorld && (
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

        {showHint && <p className="fps-controls-strip">{t.game.hud.controlsHint}</p>}
      </div>
    </div>
  );
}
