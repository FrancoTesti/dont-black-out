import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { ActionOptions, DrinkPace } from '@/services/game.service';
import type { BusChoice, GameZone, RunActionView, RunView } from '@/types/api';
import { BusRideModal } from './BusRideModal';
import { DrinkMixerModal } from './DrinkMixerModal';
import { GameHud } from './GameHud';
import { PhoneModal } from './PhoneModal';
import { DRINK_SPECS, isDrinkCode } from './scene/drinkStyles';
import type { HandAnimation, HandAnimType, HeldDrink } from './scene/FirstPersonHand';
import { resolveZoneInteractables, type ResolvedInteractable } from './scene/interactables';
import { SceneCanvas } from './scene/SceneCanvas';

interface SceneViewProps {
  run: RunView;
  busy: boolean;
  error: string | null;
  onAction: (code: string, options?: ActionOptions) => void;
  onMoveZone: (zone: GameZone) => void;
  onGoToClub: (busChoice?: BusChoice) => void;
  onChoosePlan: (plan: 'friends' | 'solo') => void;
  onPickupId: () => void;
  onBuyTicket: () => void;
}

function getAlcoholVisualStyle(alcohol: number): CSSProperties {
  if (alcohol <= 25) return {};
  if (alcohol <= 50) {
    const sat = 1 + ((alcohol - 25) / 25) * 0.35;
    return { filter: `saturate(${sat.toFixed(2)})` };
  }
  if (alcohol <= 78) {
    const progress = (alcohol - 50) / 28;
    const blur = (progress * 1.6).toFixed(2);
    const shift = (progress * 4.5).toFixed(1);
    return {
      filter: `saturate(1.42) contrast(1.06) blur(${blur}px) drop-shadow(${shift}px 0 0 rgba(255, 0, 110, 0.35)) drop-shadow(-${shift}px 0 0 rgba(56, 232, 255, 0.35))`,
    };
  }
  const progress = Math.min(1, (alcohol - 78) / 22);
  const blur = (1.6 + progress * 1.8).toFixed(2);
  const shift = (4.5 + progress * 6).toFixed(1);
  return {
    filter: `saturate(1.65) contrast(1.12) blur(${blur}px) drop-shadow(${shift}px 1px 0 rgba(255, 0, 110, 0.45)) drop-shadow(-${shift}px -1px 0 rgba(56, 232, 255, 0.45))`,
  };
}

function computeDrinkPace(timestamps: number[]): DrinkPace {
  if (timestamps.length < 2) return 'normal';
  let totalGap = 0;
  for (let i = 1; i < timestamps.length; i++) {
    totalGap += timestamps[i] - timestamps[i - 1];
  }
  const avgGapMs = totalGap / (timestamps.length - 1);
  if (avgGapMs < 1500) return 'fast';
  if (avgGapMs > 3400) return 'slow';
  return 'normal';
}

export function SceneView({
  run,
  busy,
  error,
  onAction,
  onMoveZone,
  onGoToClub,
  onChoosePlan,
  onPickupId,
  onBuyTicket,
}: SceneViewProps) {
  const { locale, t } = useLanguage();
  const isEs = locale === 'es';
  const stageRef = useRef<HTMLDivElement>(null);
  const [locked, setLocked] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [busOpen, setBusOpen] = useState(false);
  const [focused, setFocused] = useState<ResolvedInteractable | null>(null);
  const [heldDrink, setHeldDrink] = useState<HeldDrink | null>(null);
  const [handAnim, setHandAnim] = useState<HandAnimation | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  const anyModalOpen = mixerOpen || phoneOpen || busOpen;

  const focusedRef = useRef<ResolvedInteractable | null>(null);
  const heldRef = useRef<HeldDrink | null>(null);
  const busyRef = useRef(busy);
  const animCounterRef = useRef(0);
  const lastSipAtRef = useRef(0);

  focusedRef.current = focused;
  heldRef.current = heldDrink;
  busyRef.current = busy;

  const playHandAnim = useCallback((type: HandAnimType) => {
    animCounterRef.current += 1;
    setHandAnim({ type, id: animCounterRef.current });
  }, []);

  const flashNotice = useCallback((msg: string) => {
    setLocalNotice(msg);
    window.setTimeout(() => {
      setLocalNotice((prev) => (prev === msg ? null : prev));
    }, 2200);
  }, []);

  const availableDrinks = useMemo(
    () => run.availableActions.filter((a) => a.isDrink && isDrinkCode(a.code)),
    [run.availableActions],
  );

  const interactables = useMemo(
    () =>
      resolveZoneInteractables(run, {
        goToClub: t.game.goToClub,
        goToPrefix: t.game.hud.goToPrefix,
        talkToPrefix: isEs ? 'Hablar con' : 'Talk to',
        pickupIdLabel: isEs ? 'Agarrar DNI' : 'Grab ID card',
        mixerLabel: t.game.hud.mixerLabel,
        mixerSub: t.game.hud.mixerSub,
        free: t.game.free,
        minutes: t.game.minutes,
      }),
    [
      isEs,
      run,
      t.game.free,
      t.game.goToClub,
      t.game.hud.goToPrefix,
      t.game.hud.mixerLabel,
      t.game.hud.mixerSub,
      t.game.minutes,
    ],
  );

  // Sync pointer lock state
  useEffect(() => {
    const handleChange = () => {
      const isNowLocked = document.pointerLockElement === stageRef.current;
      setLocked(isNowLocked);
      if (isNowLocked) setHasStarted(true);
    };
    document.addEventListener('pointerlockchange', handleChange);
    return () => {
      document.removeEventListener('pointerlockchange', handleChange);
      if (document.pointerLockElement === stageRef.current) {
        document.exitPointerLock?.();
      }
    };
  }, []);

  // Automatically release pointer lock when a modal opens; trigger fight animation on conflict events
  useEffect(() => {
    if (run.pendingEvent || anyModalOpen) {
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
    }
    if (run.pendingEvent && /bump|brawl|fight/i.test(run.pendingEvent.code)) {
      playHandAnim('fight');
    }
  }, [anyModalOpen, playHandAnim, run.pendingEvent]);

  const requestLock = useCallback(() => {
    if (run.pendingEvent || anyModalOpen) return;
    stageRef.current?.requestPointerLock?.();
  }, [anyModalOpen, run.pendingEvent]);

  const handleGrabDrink = useCallback(
    (action: RunActionView, mixRatio?: number) => {
      const spec = DRINK_SPECS[action.code];
      const totalSips = spec?.sips ?? 4;
      setHeldDrink({
        code: action.code,
        name: action.name,
        mixRatio,
        sipsLeft: totalSips,
        totalSips,
        sipTimestamps: [],
      });
      setMixerOpen(false);
      // Re-enter pointer lock shortly after closing modal
      window.setTimeout(() => {
        stageRef.current?.requestPointerLock?.();
      }, 60);
    },
    [],
  );

  const takeSip = useCallback(() => {
    const drink = heldRef.current;
    if (!drink || busyRef.current || run.pendingEvent || mixerOpen) return;
    const now = performance.now();
    if (now - lastSipAtRef.current < 480) return; // wait for sip animation cooldown
    lastSipAtRef.current = now;

    playHandAnim('sip');
    const nextTimestamps = [...drink.sipTimestamps, now];
    const nextSips = drink.sipsLeft - 1;

    if (nextSips <= 0) {
      const pace = computeDrinkPace(nextTimestamps);
      setHeldDrink(null);
      onAction(drink.code, { mixRatio: drink.mixRatio, pace });
    } else {
      setHeldDrink({
        ...drink,
        sipsLeft: nextSips,
        sipTimestamps: nextTimestamps,
      });
    }
  }, [mixerOpen, onAction, playHandAnim, run.pendingEvent]);

  const triggerFocused = useCallback(() => {
    const item = focusedRef.current;
    if (!item || item.disabled || busyRef.current || run.pendingEvent || anyModalOpen) return;

    if (item.kind === 'pickup-id') {
      onPickupId();
      return;
    }

    if (item.kind === 'mixer') {
      if (heldRef.current) {
        flashNotice(t.game.hud.finishDrinkFirst);
        return;
      }
      setMixerOpen(true);
      return;
    }

    if (item.kind === 'action') {
      if (isDrinkCode(item.targetCode) && item.action) {
        if (heldRef.current) {
          flashNotice(t.game.hud.finishDrinkFirst);
          return;
        }
        handleGrabDrink(item.action);
        return;
      }
      if (item.targetCode === 'street-food') playHandAnim('eat');
      else if (item.targetCode === 'socialize') playHandAnim('chat');
      else if (item.targetCode === 'dance') playHandAnim('dance');
      onAction(item.targetCode);
    } else if (item.kind === 'zone') {
      onMoveZone(item.targetCode as GameZone);
    } else if (item.kind === 'club') {
      setBusOpen(true);
    }
  }, [
    anyModalOpen,
    flashNotice,
    handleGrabDrink,
    onAction,
    onMoveZone,
    onPickupId,
    playHandAnim,
    run.pendingEvent,
    t.game.hud.finishDrinkFirst,
  ]);

  // [P] toggles phone; [E] interacts; Left click sips if holding a drink (else interacts)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyP' && !run.pendingEvent && !mixerOpen && !busOpen) {
        e.preventDefault();
        setPhoneOpen((prev) => !prev);
        return;
      }
      if (e.code === 'KeyE' && locked) {
        e.preventDefault();
        triggerFocused();
      }
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && locked) {
        if (heldRef.current) {
          takeSip();
        } else {
          triggerFocused();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [busOpen, locked, mixerOpen, run.pendingEvent, takeSip, triggerFocused]);

  // Add slight live dizziness preview while sipping a drink before the final sip commits
  const sipPreviewBonus = heldDrink
    ? Math.round(
        ((heldDrink.totalSips - heldDrink.sipsLeft) / heldDrink.totalSips) *
          (heldDrink.code === 'water' || heldDrink.code === 'energy-drink' ? 0 : 12),
      )
    : 0;
  const effectiveAlcohol = Math.min(100, run.stats.alcohol + sipPreviewBonus);
  const alcoholStyle = getAlcoholVisualStyle(effectiveAlcohol);
  const isCritical = effectiveAlcohol >= 80;
  const isDizzy = effectiveAlcohol >= 45;

  return (
    <div ref={stageRef} className={`fps-stage ${isCritical ? 'is-critical' : ''}`}>
      <div className="fps-canvas-wrap" style={alcoholStyle}>
        <SceneCanvas
          zone={run.zone}
          alcohol={effectiveAlcohol}
          friends={run.stats.friends}
          locked={locked}
          frozen={Boolean(run.pendingEvent) || anyModalOpen}
          interactables={interactables}
          focusedId={focused?.id ?? null}
          heldDrink={heldDrink}
          handAnimation={handAnim}
          onFocusChange={setFocused}
        />
      </div>

      {/* Double-vision chromatic shimmer when dizzy */}
      {isDizzy && (
        <div
          className="fps-dizzy-overlay"
          style={{ opacity: Math.min(0.55, (effectiveAlcohol - 45) / 65) }}
          aria-hidden="true"
        />
      )}

      <div className="scene-comic-frame" aria-hidden="true" />
      {isCritical && <div className="scene-vignette" aria-hidden="true" />}

      <GameHud
        run={run}
        focused={focused}
        heldDrink={heldDrink}
        locked={locked}
        modalOpen={anyModalOpen}
        busy={busy}
        hasStarted={hasStarted}
        error={error}
        localNotice={localNotice}
        onRequestLock={requestLock}
        onOpenPhone={() => setPhoneOpen(true)}
      />

      {phoneOpen && (
        <PhoneModal
          run={run}
          busy={busy}
          onChoosePlan={onChoosePlan}
          onBuyTicket={onBuyTicket}
          onClose={() => {
            setPhoneOpen(false);
            window.setTimeout(() => stageRef.current?.requestPointerLock?.(), 60);
          }}
        />
      )}

      {busOpen && (
        <BusRideModal
          run={run}
          busy={busy}
          onComplete={(choice) => {
            setBusOpen(false);
            onGoToClub(choice);
          }}
        />
      )}

      {mixerOpen && availableDrinks.length > 0 && (
        <DrinkMixerModal
          drinks={availableDrinks}
          onConfirm={handleGrabDrink}
          onClose={() => {
            setMixerOpen(false);
            window.setTimeout(() => stageRef.current?.requestPointerLock?.(), 60);
          }}
        />
      )}
    </div>
  );
}
