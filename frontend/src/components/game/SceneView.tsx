import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { ActionOptions, DrinkPace } from '@/services/game.service';
import type {
  GameZone,
  NpcDialogueView,
  NpcSubtopic,
  NpcTopic,
  RunActionView,
  RunView,
  SelectableNightPlan,
} from '@/types/api';
import { BouncerDoorModal } from './BusRideModal';
import { DrinkMixerModal } from './DrinkMixerModal';
import { GameHud } from './GameHud';
import { NpcChatModal } from './NpcChatModal';
import { PhoneModal } from './PhoneModal';
import {
  playDrinkSound,
  playFoodSound,
  playPickupSound,
  playShareDrinkSound,
  playSipSound,
  playTalkSound,
  startClubMusic,
  stopClubMusic,
  unlockGameAudio,
} from '@/audio/gameAudio';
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
  onBoardCombi: () => void;
  onExitCombi: () => void;
  onGoToClub: () => void;
  onChoosePlan: (plan: SelectableNightPlan) => void;
  onPickupId: () => void;
  onBuyTicket: () => void;
  onTalkToNpc: (
    npcId: string,
    topic: NpcTopic,
    subtopic?: NpcSubtopic,
  ) => Promise<NpcDialogueView | null>;
  onShareDrink: (npcId: string, drinkCode: string) => Promise<string | null>;
}

function getAlcoholVisualStyle(alcohol: number): CSSProperties {
  if (alcohol < 25) return {};
  const intensity = Math.min(1, (alcohol - 25) / 75);
  const blurPx = (intensity * 1.65).toFixed(2);
  const saturate = (1 + intensity * 0.42).toFixed(2);
  const hueDeg = (intensity * 11).toFixed(1);

  return {
    filter: `blur(${blurPx}px) saturate(${saturate}) hue-rotate(${hueDeg}deg)`,
  };
}

function computeDrinkPace(timestamps: number[]): DrinkPace {
  if (timestamps.length < 2) return 'normal';
  const totalElapsed = timestamps[timestamps.length - 1] - timestamps[0];
  const avgIntervalMs = totalElapsed / (timestamps.length - 1);
  if (avgIntervalMs < 1500) return 'fast';
  if (avgIntervalMs > 3400) return 'slow';
  return 'normal';
}

export function SceneView({
  run,
  busy,
  error,
  onAction,
  onMoveZone,
  onBoardCombi,
  onExitCombi,
  onGoToClub,
  onChoosePlan,
  onPickupId,
  onBuyTicket,
  onTalkToNpc,
  onShareDrink,
}: SceneViewProps) {
  const { locale, t } = useLanguage();
  const isEs = locale === 'es';
  const stageRef = useRef<HTMLDivElement>(null);
  const [inBed, setInBed] = useState(run.zone === 'bedroom' && run.turnCount === 0);
  const [inCombiSeat, setInCombiSeat] = useState(run.zone === 'combi');
  const [focused, setFocused] = useState<ResolvedInteractable | null>(null);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [bouncerOpen, setBouncerOpen] = useState(false);
  const [activeNpcId, setActiveNpcId] = useState<string | null>(null);
  const [heldDrink, setHeldDrink] = useState<HeldDrink | null>(null);
  const [handAnim, setHandAnim] = useState<HandAnimation | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  const activeNpc = useMemo(
    () => (activeNpcId ? ((run.zoneNpcs ?? []).find((n) => n.id === activeNpcId) ?? null) : null),
    [activeNpcId, run.zoneNpcs],
  );

  const anyModalOpen = mixerOpen || phoneOpen || bouncerOpen || Boolean(activeNpc);
  const focusedRef = useRef<ResolvedInteractable | null>(null);
  const busyRef = useRef(busy);
  const heldRef = useRef<HeldDrink | null>(null);
  const lastSipAtRef = useRef(0);
  const animTimerRef = useRef<number | undefined>(undefined);
  const noticeTimerRef = useRef<number | undefined>(undefined);

  focusedRef.current = focused;
  busyRef.current = busy;
  heldRef.current = heldDrink;

  const playHandAnim = useCallback((type: HandAnimType) => {
    window.clearTimeout(animTimerRef.current);
    setHandAnim({ type, id: performance.now() });
    animTimerRef.current = window.setTimeout(() => {
      setHandAnim(null);
    }, 1050);
  }, []);

  const flashNotice = useCallback((msg: string) => {
    window.clearTimeout(noticeTimerRef.current);
    setLocalNotice(msg);
    noticeTimerRef.current = window.setTimeout(() => {
      setLocalNotice(null);
    }, 2400);
  }, []);

  const availableDrinks = useMemo(
    () => run.availableActions.filter((a) => a.isDrink && isDrinkCode(a.code)),
    [run.availableActions],
  );

  const interactables = useMemo(
    () =>
      resolveZoneInteractables(run, {
        boardCombiLabel: isEs
          ? 'Subir a la Combi rumbo al Boliche'
          : 'Board the Party Van to the Club',
        exitCombiLabel: isEs ? 'Bajarse de la Combi' : 'Step out of the Party Van',
        enterClubBouncerLabel: isEs
          ? 'Entrar al Boliche (Control de Patovicas)'
          : 'Enter Club (Bouncer Check)',
        goToPrefix: t.game.hud.goToPrefix,
        talkToPrefix: isEs ? 'Hablar con' : 'Talk to',
        affinityLabel: isEs ? 'Agrado' : 'Affinity',
        friendBadge: isEs ? 'Amigo' : 'Friend',
        hostileBadge: isEs ? 'Bronca' : 'Hostile',
        planFirstDoorTitle: isEs ? 'Puerta de tu habitación' : 'Bedroom door',
        planFirstDoorSub: isEs
          ? '📱 Primero organizá el plan en el celular [P]'
          : '📱 Organize your plan on your phone [P] first',
        pickupIdLabel: isEs ? 'Agarrar tu DNI' : 'Pick up your ID',
        mixerLabel: t.game.hud.mixerLabel,
        mixerSub: t.game.hud.mixerSub,
        free: t.game.free,
        minutes: t.game.minutes,
      }),
    [
      isEs,
      run,
      t.game.free,
      t.game.hud.goToPrefix,
      t.game.hud.mixerLabel,
      t.game.hud.mixerSub,
      t.game.minutes,
    ],
  );

  useEffect(() => {
    return () => {
      if (document.pointerLockElement === stageRef.current) {
        document.exitPointerLock?.();
      }
    };
  }, []);

  // Reset room-specific states when switching zones
  useEffect(() => {
    setActiveNpcId(null);
    setBouncerOpen(false);
    if (run.zone !== 'bedroom') {
      setInBed(false);
    }
    setInCombiSeat(run.zone === 'combi');
  }, [run.zone]);

  // Release pointer lock whenever a modal or event opens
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

  useEffect(() => {
    if (run.phase === 'club') {
      startClubMusic();
    } else {
      stopClubMusic();
    }
    return stopClubMusic;
  }, [run.phase]);

  const handleGrabDrink = useCallback((action: RunActionView, mixRatio?: number) => {
    const spec = DRINK_SPECS[action.code];
    const totalSips = spec?.sips ?? 4;
    setHeldDrink({
      code: action.code,
      name: action.name,
      mixRatio,
      sipsLeft: totalSips,
      totalSips,
      playerSips: 0,
      sipTimestamps: [],
    });
    playDrinkSound();
    setMixerOpen(false);
  }, []);

  const commitFinishedDrink = useCallback(
    (drink: HeldDrink, playerSips: number, timestamps: number[]) => {
      setHeldDrink(null);
      if (playerSips <= 0) return;
      const pace = computeDrinkPace(timestamps);
      const drinkFraction = Math.max(0.1, Math.min(1, playerSips / drink.totalSips));
      onAction(drink.code, {
        mixRatio: drink.mixRatio,
        pace,
        drinkFraction,
      });
    },
    [onAction],
  );

  const takeSip = useCallback(() => {
    const drink = heldRef.current;
    if (!drink || busyRef.current || run.pendingEvent || anyModalOpen) return;
    const now = performance.now();
    if (now - lastSipAtRef.current < 480) return;
    lastSipAtRef.current = now;

    playSipSound();
    playHandAnim('sip');
    const nextTimestamps = [...drink.sipTimestamps, now];
    const nextPlayerSips = drink.playerSips + 1;
    const nextSips = drink.sipsLeft - 1;

    if (nextSips <= 0) {
      commitFinishedDrink(drink, nextPlayerSips, nextTimestamps);
    } else {
      setHeldDrink({
        ...drink,
        sipsLeft: nextSips,
        playerSips: nextPlayerSips,
        sipTimestamps: nextTimestamps,
      });
    }
  }, [anyModalOpen, commitFinishedDrink, playHandAnim, run.pendingEvent]);

  const shareCupSipWithNpc = useCallback(
    async (npcId: string): Promise<string | null> => {
      const drink = heldRef.current;
      if (!drink || busyRef.current || run.pendingEvent) return null;

      playHandAnim('share');
      const reply = await onShareDrink(npcId, drink.code);
      if (!reply) return null;
      playShareDrinkSound();

      const isBouncer = npcId === 'marcos' || npcId === 'rolo';
      if (!isBouncer) {
        const nextSips = drink.sipsLeft - 1;
        if (nextSips <= 0) {
          commitFinishedDrink(drink, drink.playerSips, drink.sipTimestamps);
        } else {
          setHeldDrink({
            ...drink,
            sipsLeft: nextSips,
          });
        }
      }
      return reply;
    },
    [commitFinishedDrink, onShareDrink, playHandAnim, run.pendingEvent],
  );

  const triggerFocused = useCallback((): boolean => {
    const item = focusedRef.current;
    if (!item || item.disabled || busyRef.current || run.pendingEvent || anyModalOpen) {
      return false;
    }

    if (item.kind === 'open-phone') {
      setPhoneOpen(true);
      return true;
    }

    if (item.kind === 'npc') {
      setActiveNpcId(item.targetCode);
      playTalkSound();
      playHandAnim('chat');
      return true;
    }

    if (item.kind === 'pickup-id') {
      playPickupSound();
      onPickupId();
      return false;
    }

    if (item.kind === 'mixer') {
      if (heldRef.current) {
        flashNotice(t.game.hud.finishDrinkFirst);
        return false;
      }
      setMixerOpen(true);
      return true;
    }

    if (item.kind === 'action') {
      if (isDrinkCode(item.targetCode) && item.action) {
        if (heldRef.current) {
          flashNotice(t.game.hud.finishDrinkFirst);
          return false;
        }
        handleGrabDrink(item.action);
        return false;
      }
      if (item.targetCode === 'street-food') {
        playFoodSound();
        playHandAnim('eat');
      } else if (item.targetCode === 'socialize') playHandAnim('chat');
      else if (item.targetCode === 'dance') playHandAnim('dance');
      onAction(item.targetCode);
      return false;
    }

    if (item.kind === 'zone') {
      onMoveZone(item.targetCode as GameZone);
      return false;
    }

    if (item.kind === 'board-combi') {
      onBoardCombi();
      return false;
    }

    if (item.kind === 'exit-combi') {
      onExitCombi();
      return false;
    }

    if (item.kind === 'club') {
      setBouncerOpen(true);
      return true;
    }

    return false;
  }, [
    anyModalOpen,
    flashNotice,
    handleGrabDrink,
    onAction,
    onBoardCombi,
    onExitCombi,
    onMoveZone,
    onPickupId,
    playHandAnim,
    run.pendingEvent,
    t.game.hud.finishDrinkFirst,
  ]);

  // [P] phone; [E] interact or sip; the mouse only controls the view
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE') unlockGameAudio();
      if (e.code === 'KeyP' && !run.pendingEvent && !mixerOpen && !bouncerOpen && !activeNpc) {
        e.preventDefault();
        setPhoneOpen((prev) => !prev);
        return;
      }
      if (e.code === 'KeyE' && !e.repeat && !run.pendingEvent && !anyModalOpen) {
        e.preventDefault();
        if (focusedRef.current?.kind !== 'npc' && heldRef.current) {
          takeSip();
        } else {
          triggerFocused();
        }
      }
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0 || run.pendingEvent || anyModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, .modal-backdrop, .fps-quick-menu')) return;
      unlockGameAudio();
      if (document.pointerLockElement !== stageRef.current) {
        stageRef.current?.requestPointerLock?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [activeNpc, anyModalOpen, bouncerOpen, mixerOpen, run.pendingEvent, takeSip]);

  const handleNpcTopicSelect = useCallback(
    async (
      npcId: string,
      topic: NpcTopic,
      subtopic?: NpcSubtopic,
    ): Promise<NpcDialogueView | null> => {
      playTalkSound();
      const dialogue = await onTalkToNpc(npcId, topic, subtopic);
      if (dialogue) {
        if (dialogue.fightTriggered) {
          playHandAnim('fight');
        } else {
          playHandAnim('chat');
        }
      }
      return dialogue;
    },
    [onTalkToNpc, playHandAnim],
  );

  const sipPreviewBonus = heldDrink
    ? Math.round(
        (heldDrink.playerSips / heldDrink.totalSips) *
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
          inBed={inBed}
          inCombiSeat={inCombiSeat}
          frozen={Boolean(run.pendingEvent) || anyModalOpen}
          talkingNpcId={activeNpcId}
          npcMouthMoving={Boolean(activeNpcId) && !busy}
          zoneNpcs={run.zoneNpcs ?? []}
          interactables={interactables}
          focusedId={focused?.id ?? null}
          heldDrink={heldDrink}
          handAnimation={handAnim}
          onLeaveBed={() => setInBed(false)}
          onLeaveCombiSeat={() => setInCombiSeat(false)}
          onFocusChange={setFocused}
        />
      </div>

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
        inBed={inBed}
        inCombiSeat={inCombiSeat}
        modalOpen={anyModalOpen}
        busy={busy}
        error={error}
        localNotice={localNotice}
        onOpenPhone={() => setPhoneOpen(true)}
        onLeaveBed={() => setInBed(false)}
        onLeaveCombiSeat={() => setInCombiSeat(false)}
      />

      {phoneOpen && (
        <PhoneModal
          run={run}
          busy={busy}
          onChoosePlan={onChoosePlan}
          onBuyTicket={onBuyTicket}
          onClose={() => setPhoneOpen(false)}
        />
      )}

      {activeNpc && (
        <NpcChatModal
          npc={activeNpc}
          busy={busy}
          heldDrinkName={heldDrink?.name ?? null}
          onShareDrink={shareCupSipWithNpc}
          onSelectTopic={handleNpcTopicSelect}
          onClose={() => setActiveNpcId(null)}
        />
      )}

      {bouncerOpen && (
        <BouncerDoorModal
          run={run}
          busy={busy}
          onOpenPhone={() => {
            setBouncerOpen(false);
            setPhoneOpen(true);
          }}
          onConfirmEntry={() => {
            setBouncerOpen(false);
            onGoToClub();
          }}
          onClose={() => setBouncerOpen(false)}
        />
      )}

      {mixerOpen && availableDrinks.length > 0 && (
        <DrinkMixerModal
          drinks={availableDrinks}
          onConfirm={handleGrabDrink}
          onClose={() => setMixerOpen(false)}
        />
      )}
    </div>
  );
}
