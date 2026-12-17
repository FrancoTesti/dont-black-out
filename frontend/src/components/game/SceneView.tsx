import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { GameZone, RunView } from '@/types/api';
import { GameHud } from './GameHud';
import { resolveZoneInteractables, type ResolvedInteractable } from './scene/interactables';
import { SceneCanvas } from './scene/SceneCanvas';

interface SceneViewProps {
  run: RunView;
  busy: boolean;
  error: string | null;
  onAction: (code: string) => void;
  onMoveZone: (zone: GameZone) => void;
  onGoToClub: () => void;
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

export function SceneView({
  run,
  busy,
  error,
  onAction,
  onMoveZone,
  onGoToClub,
}: SceneViewProps) {
  const { t } = useLanguage();
  const stageRef = useRef<HTMLDivElement>(null);
  const [locked, setLocked] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [focused, setFocused] = useState<ResolvedInteractable | null>(null);
  const focusedRef = useRef<ResolvedInteractable | null>(null);
  const busyRef = useRef(busy);

  focusedRef.current = focused;
  busyRef.current = busy;

  const interactables = useMemo(
    () =>
      resolveZoneInteractables(run, {
        goToClub: t.game.goToClub,
        goToPrefix: t.game.hud.goToPrefix,
        free: t.game.free,
        minutes: t.game.minutes,
      }),
    [run, t.game.free, t.game.goToClub, t.game.hud.goToPrefix, t.game.minutes],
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

  // Automatically release pointer lock when a Telltale event modal appears
  useEffect(() => {
    if (run.pendingEvent && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }, [run.pendingEvent]);

  const requestLock = useCallback(() => {
    if (run.pendingEvent) return;
    stageRef.current?.requestPointerLock?.();
  }, [run.pendingEvent]);

  const triggerFocused = useCallback(() => {
    const item = focusedRef.current;
    if (!item || item.disabled || busyRef.current || run.pendingEvent) return;
    if (item.kind === 'action') {
      onAction(item.targetCode);
    } else if (item.kind === 'zone') {
      onMoveZone(item.targetCode as GameZone);
    } else if (item.kind === 'club') {
      onGoToClub();
    }
  }, [onAction, onGoToClub, onMoveZone, run.pendingEvent]);

  // Interact with [E] or left click while pointer is locked
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && locked) {
        e.preventDefault();
        triggerFocused();
      }
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && locked) {
        triggerFocused();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [locked, triggerFocused]);

  const alcohol = run.stats.alcohol;
  const alcoholStyle = getAlcoholVisualStyle(alcohol);
  const isCritical = alcohol >= 80;
  const isDizzy = alcohol >= 45;

  return (
    <div ref={stageRef} className={`fps-stage ${isCritical ? 'is-critical' : ''}`}>
      <div className="fps-canvas-wrap" style={alcoholStyle}>
        <SceneCanvas
          zone={run.zone}
          alcohol={alcohol}
          friends={run.stats.friends}
          locked={locked}
          frozen={Boolean(run.pendingEvent)}
          interactables={interactables}
          focusedId={focused?.id ?? null}
          onFocusChange={setFocused}
        />
      </div>

      {/* Double-vision chromatic shimmer when dizzy */}
      {isDizzy && (
        <div
          className="fps-dizzy-overlay"
          style={{ opacity: Math.min(0.55, (alcohol - 45) / 65) }}
          aria-hidden="true"
        />
      )}

      <div className="scene-comic-frame" aria-hidden="true" />
      {isCritical && <div className="scene-vignette" aria-hidden="true" />}

      <GameHud
        run={run}
        focused={focused}
        locked={locked}
        busy={busy}
        hasStarted={hasStarted}
        error={error}
        onRequestLock={requestLock}
      />
    </div>
  );
}
