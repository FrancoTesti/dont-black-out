import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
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
import { MusicPlayerModal } from './MusicPlayerModal';
import { NpcChatModal } from './NpcChatModal';
import { PauseMenu } from './PauseMenu';
import { PhoneModal } from './PhoneModal';
import {
  getCustomTrackName,
  MUSIC_TRACKS,
  playCustomMusic,
  playDanceSound,
  playDoorSound,
  playDrinkSound,
  playFoodSound,
  playFreshAirSound,
  playGetUpSound,
  playLightSwitchSound,
  playPhoneToggleSound,
  playPickupSound,
  playRestroomSound,
  playShareDrinkSound,
  playSipSound,
  playTalkSound,
  setCustomMusicFile,
  startMusicTrack,
  stopClubMusic,
  unlockGameAudio,
  type MusicTrackId,
} from '@/audio/gameAudio';
import {
  isNpcSpeaking,
  prefetchSpeech,
  subscribeNpcSpeaking,
  unlockSpeechAudio,
} from '@/utils/speech';
import { DRINK_SPECS, isDrinkCode } from './scene/drinkStyles';
import type { HandAnimation, HandAnimType, HeldDrink } from './scene/FirstPersonHand';
import {
  HOLD_INTERACT_MS,
  isHoldInteractable,
  resolveZoneInteractables,
  type ResolvedInteractable,
} from './scene/interactables';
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

function computeDrinkAlcoholDelta(action: RunActionView, mixRatio?: number): number {
  const spec = DRINK_SPECS[action.code];
  if (spec?.mixable && typeof mixRatio === 'number') {
    const clamped = Math.max(0, Math.min(100, Math.round(mixRatio)));
    if (clamped === 0) return 0;
    const ratio = clamped / 100;
    const multiplier = (clamped / 40) * (1 + Math.max(0, ratio - 0.5) * 0.45);
    return Math.round(action.alcoholDelta * multiplier);
  }
  return action.alcoholDelta;
}

function computeSipAlcoholBonus(
  totalAlcoholDelta: number,
  playerSips: number,
  totalSips: number,
  timestamps: number[],
): number {
  if (playerSips <= 0 || totalSips <= 0 || totalAlcoholDelta === 0) return 0;
  const pace = computeDrinkPace(timestamps);
  const paceMultiplier =
    totalAlcoholDelta > 0 ? (pace === 'fast' ? 1.4 : pace === 'slow' ? 0.72 : 1) : 1;
  const scaledTotal =
    totalAlcoholDelta > 0
      ? Math.max(1, Math.round(totalAlcoholDelta * paceMultiplier))
      : totalAlcoholDelta;
  return Math.round(scaledTotal * (playerSips / totalSips));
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
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [focused, setFocused] = useState<ResolvedInteractable | null>(null);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [bouncerOpen, setBouncerOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicTrackId, setMusicTrackId] = useState<MusicTrackId>('cachengue');
  const [usingCustomMusic, setUsingCustomMusic] = useState(false);
  const [customTrackName, setCustomTrackName] = useState<string | null>(() => getCustomTrackName());
  const [activeNpcId, setActiveNpcId] = useState<string | null>(null);
  const [heldDrink, setHeldDrink] = useState<HeldDrink | null>(null);
  const [handAnim, setHandAnim] = useState<HandAnimation | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);
  const [bedroomLightOn, setBedroomLightOn] = useState(true);
  const [restroomStage, setRestroomStage] = useState<0 | 1 | 2 | 3>(0);
  const npcSpeaking = useSyncExternalStore(subscribeNpcSpeaking, isNpcSpeaking);

  useEffect(() => {
    setBedroomLightOn(true);
  }, [run.id]);

  // Prefetch an NPC's greeting the moment you aim at them so pressing E plays with 0ms lag
  useEffect(() => {
    if (focused?.kind === 'npc' && focused.npc?.greeting) {
      prefetchSpeech(focused.npc.greeting, isEs ? 'es' : 'en', focused.targetCode);
    }
  }, [focused, isEs]);

  const activeNpc = useMemo(
    () => (activeNpcId ? ((run.zoneNpcs ?? []).find((n) => n.id === activeNpcId) ?? null) : null),
    [activeNpcId, run.zoneNpcs],
  );

  const anyModalOpen =
    pauseOpen || mixerOpen || phoneOpen || bouncerOpen || musicOpen || Boolean(activeNpc);
  const focusedRef = useRef<ResolvedInteractable | null>(null);
  const busyRef = useRef(busy);
  const heldRef = useRef<HeldDrink | null>(null);
  const inBedRef = useRef(inBed);
  const inCombiSeatRef = useRef(inCombiSeat);
  const lastSipAtRef = useRef(0);
  const animTimerRef = useRef<number | undefined>(undefined);
  const noticeTimerRef = useRef<number | undefined>(undefined);
  const lockTimerRef = useRef<number | undefined>(undefined);
  const restroomTimersRef = useRef<number[]>([]);

  focusedRef.current = focused;
  busyRef.current = busy;
  heldRef.current = heldDrink;
  inBedRef.current = inBed;
  inCombiSeatRef.current = inCombiSeat;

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

  const playRestroomCutscene = useCallback(() => {
    restroomTimersRef.current.forEach((id) => window.clearTimeout(id));
    setRestroomStage(1);
    playRestroomSound();
    restroomTimersRef.current = [
      window.setTimeout(() => setRestroomStage(2), 1050),
      window.setTimeout(() => setRestroomStage(3), 1950),
      window.setTimeout(() => setRestroomStage(0), 2850),
    ];
  }, []);

  useEffect(
    () => () => {
      restroomTimersRef.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

  const availableDrinks = useMemo(
    () => run.availableActions.filter((a) => a.isDrink && isDrinkCode(a.code)),
    [run.availableActions],
  );

  const interactables = useMemo(
    () =>
      resolveZoneInteractables(
        run,
        {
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
          turnOffLightLabel: isEs ? 'Apagar la luz' : 'Turn off light',
          turnOnLightLabel: isEs ? 'Prender la luz' : 'Turn on light',
          lightOnSub: isEs ? '💡 Luz del techo encendida' : '💡 Ceiling light on',
          lightOffSub: isEs ? '🌑 Luz del techo apagada' : '🌑 Ceiling light off',
          musicLabel: isEs ? 'Equipo de música' : 'Music system',
          musicSub: musicPlaying
            ? isEs
              ? '🔊 Sonando · Cambiar tema o apagar'
              : '🔊 Playing · Switch track or turn off'
            : isEs
              ? '🎵 Prender música o elegir tema'
              : '🎵 Turn on music or pick a track',
        },
        { bedroomLightOn },
      ),
    [
      bedroomLightOn,
      isEs,
      musicPlaying,
      run,
      t.game.free,
      t.game.hud.goToPrefix,
      t.game.hud.mixerLabel,
      t.game.hud.mixerSub,
      t.game.minutes,
    ],
  );

  const wasLockedRef = useRef(false);
  const modalBlockRef = useRef(false);
  useEffect(() => {
    const syncLock = () => {
      const locked = document.pointerLockElement === stageRef.current;
      setIsPointerLocked(locked);
      // Losing the pointer lock with nothing else open (Esc) opens the pause menu.
      if (!locked && wasLockedRef.current && !modalBlockRef.current) setPauseOpen(true);
      wasLockedRef.current = locked;
    };
    document.addEventListener('pointerlockchange', syncLock);
    return () => {
      document.removeEventListener('pointerlockchange', syncLock);
      window.clearTimeout(lockTimerRef.current);
      if (document.pointerLockElement === stageRef.current) {
        document.exitPointerLock?.();
      }
    };
  }, []);

  const lockPointerRef = useRef<() => void>(() => {});
  modalBlockRef.current = anyModalOpen || Boolean(run.pendingEvent);

  // Whenever a modal opens, release the pointer so the cursor is usable.
  useEffect(() => {
    if (anyModalOpen || run.pendingEvent) {
      window.clearTimeout(lockTimerRef.current);
      if (document.pointerLockElement) document.exitPointerLock?.();
    }
  }, [anyModalOpen, run.pendingEvent]);

  const wasBlockedRef = useRef(false);
  useEffect(() => {
    const blocked = anyModalOpen || Boolean(run.pendingEvent);
    if (wasBlockedRef.current && !blocked) lockPointerRef.current();
    wasBlockedRef.current = blocked;
  }, [anyModalOpen, run.pendingEvent]);

  const requestStageLock = useCallback(() => {
    const el = stageRef.current;
    if (!el || document.pointerLockElement === el || modalBlockRef.current) return;
    try {
      const res = el.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (res && typeof res.catch === 'function') {
        res.catch(() => {});
      }
    } catch {
      // Ignore browser pointer-lock cooldown errors
    }
  }, []);

  const lockPointer = useCallback(() => {
    window.clearTimeout(lockTimerRef.current);
    requestStageLock();
    lockTimerRef.current = window.setTimeout(() => {
      requestStageLock();
    }, 25);
  }, [requestStageLock]);
  lockPointerRef.current = lockPointer;

  const handleLeaveBed = useCallback(() => {
    if (inBedRef.current) {
      inBedRef.current = false;
      playGetUpSound();
    }
    setInBed(false);
    if (!anyModalOpen && !run.pendingEvent) lockPointer();
  }, [anyModalOpen, lockPointer, run.pendingEvent]);

  const handleLeaveCombiSeat = useCallback(() => {
    if (inCombiSeatRef.current) {
      inCombiSeatRef.current = false;
      playGetUpSound();
    }
    setInCombiSeat(false);
    if (!anyModalOpen && !run.pendingEvent) lockPointer();
  }, [anyModalOpen, lockPointer, run.pendingEvent]);

  const openPhone = useCallback(() => {
    unlockGameAudio();
    playPhoneToggleSound(true);
    setPhoneOpen(true);
  }, []);

  const closePhone = useCallback(() => {
    unlockGameAudio();
    playPhoneToggleSound(false);
    setPhoneOpen(false);
    if (!run.pendingEvent) lockPointer();
  }, [lockPointer, run.pendingEvent]);

  const closeMixer = useCallback(() => {
    setMixerOpen(false);
    if (!run.pendingEvent) lockPointer();
  }, [lockPointer, run.pendingEvent]);

  const closeNpcChat = useCallback(() => {
    setActiveNpcId(null);
    if (!run.pendingEvent) lockPointer();
  }, [lockPointer, run.pendingEvent]);

  const closeBouncer = useCallback(() => {
    setBouncerOpen(false);
    if (!run.pendingEvent) lockPointer();
  }, [lockPointer, run.pendingEvent]);

  const closeMusic = useCallback(() => {
    setMusicOpen(false);
    if (!run.pendingEvent) lockPointer();
  }, [lockPointer, run.pendingEvent]);

  const handleToggleMusic = useCallback(() => {
    unlockGameAudio();
    if (musicPlaying) {
      stopClubMusic();
      setMusicPlaying(false);
    } else {
      if (usingCustomMusic && playCustomMusic()) {
        setMusicPlaying(true);
      } else {
        setUsingCustomMusic(false);
        startMusicTrack(musicTrackId);
        setMusicPlaying(true);
      }
    }
  }, [musicPlaying, musicTrackId, usingCustomMusic]);

  const handleSelectMusicTrack = useCallback((nextId: MusicTrackId) => {
    unlockGameAudio();
    setUsingCustomMusic(false);
    setMusicTrackId(nextId);
    startMusicTrack(nextId);
    setMusicPlaying(true);
  }, []);

  const handleStepMusicTrack = useCallback(
    (delta: number) => {
      const idx = MUSIC_TRACKS.findIndex((t) => t.id === musicTrackId);
      const nextIdx = (idx + delta + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
      handleSelectMusicTrack(MUSIC_TRACKS[nextIdx].id);
    },
    [handleSelectMusicTrack, musicTrackId],
  );

  const handleUploadMusicFile = useCallback((file: File) => {
    unlockGameAudio();
    const name = setCustomMusicFile(file);
    setCustomTrackName(name);
    setUsingCustomMusic(true);
    playCustomMusic();
    setMusicPlaying(true);
  }, []);

  const handlePlayCustomMusic = useCallback(() => {
    unlockGameAudio();
    if (playCustomMusic()) {
      setUsingCustomMusic(true);
      setMusicPlaying(true);
    }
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
      setUsingCustomMusic(false);
      setMusicTrackId('techno');
      startMusicTrack('techno');
      setMusicPlaying(true);
    }
    return () => {
      if (run.phase === 'club') {
        stopClubMusic();
        setMusicPlaying(false);
      }
    };
  }, [run.phase]);

  useEffect(() => () => stopClubMusic(), []);

  const handleGrabDrink = useCallback((action: RunActionView, mixRatio?: number) => {
    const spec = DRINK_SPECS[action.code];
    const totalSips = spec?.sips ?? 4;
    const totalAlcoholDelta = computeDrinkAlcoholDelta(action, mixRatio);
    setHeldDrink({
      code: action.code,
      name: action.name,
      mixRatio,
      totalAlcoholDelta,
      sipsLeft: totalSips,
      totalSips,
      playerSips: 0,
      sipTimestamps: [],
    });
    playDrinkSound();
    setMixerOpen(false);
    if (!run.pendingEvent) lockPointer();
  }, [lockPointer, run.pendingEvent]);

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

    playSipSound(drink.code);
    playHandAnim('sip');
    const prevBonus = computeSipAlcoholBonus(
      drink.totalAlcoholDelta,
      drink.playerSips,
      drink.totalSips,
      drink.sipTimestamps,
    );
    const nextTimestamps = [...drink.sipTimestamps, now];
    const nextPlayerSips = drink.playerSips + 1;
    const nextSips = drink.sipsLeft - 1;
    const nextBonus = computeSipAlcoholBonus(
      drink.totalAlcoholDelta,
      nextPlayerSips,
      drink.totalSips,
      nextTimestamps,
    );
    const sipDelta = nextBonus - prevBonus;
    const projectedAlcohol = Math.max(0, Math.min(100, run.stats.alcohol + nextBonus));

    if (sipDelta !== 0 && nextSips > 0 && projectedAlcohol < 100) {
      flashNotice(
        sipDelta > 0
          ? isEs
            ? `🥃 Sorbo de ${drink.name} (+${sipDelta}% alcohol)`
            : `🥃 Sip of ${drink.name} (+${sipDelta}% alcohol)`
          : isEs
            ? `💧 Sorbo de ${drink.name} (${sipDelta}% alcohol)`
            : `💧 Sip of ${drink.name} (${sipDelta}% alcohol)`,
      );
    }

    if (nextSips <= 0 || projectedAlcohol >= 100) {
      commitFinishedDrink(drink, nextPlayerSips, nextTimestamps);
    } else {
      setHeldDrink({
        ...drink,
        sipsLeft: nextSips,
        playerSips: nextPlayerSips,
        sipTimestamps: nextTimestamps,
      });
    }
  }, [anyModalOpen, commitFinishedDrink, flashNotice, isEs, playHandAnim, run.pendingEvent, run.stats.alcohol]);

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
      playDoorSound(true);
      openPhone();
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

    if (item.kind === 'light-switch') {
      setBedroomLightOn((prev) => {
        const next = !prev;
        playLightSwitchSound(next);
        return next;
      });
      return false;
    }

    if (item.kind === 'music') {
      setMusicOpen(true);
      return true;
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
        playPickupSound();
        handleGrabDrink(item.action);
        return false;
      }
      if (item.targetCode === 'street-food') {
        playFoodSound();
        playHandAnim('eat');
      } else if (item.targetCode === 'socialize') playHandAnim('chat');
      else if (item.targetCode === 'dance') {
        playDanceSound();
        playHandAnim('dance');
      } else if (item.targetCode === 'restroom') {
        playRestroomCutscene();
      } else if (item.targetCode === 'fresh-air') {
        playFreshAirSound();
      }
      onAction(item.targetCode);
      return false;
    }

    if (item.kind === 'zone') {
      playDoorSound(false);
      onMoveZone(item.targetCode as GameZone);
      return false;
    }

    if (item.kind === 'board-combi') {
      playDoorSound(false);
      onBoardCombi();
      return false;
    }

    if (item.kind === 'exit-combi') {
      playDoorSound(false);
      onExitCombi();
      return false;
    }

    if (item.kind === 'club') {
      playDoorSound(false);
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
    openPhone,
    playHandAnim,
    playRestroomCutscene,
    run.pendingEvent,
    t.game.hud.finishDrinkFirst,
  ]);

  const holdRef = useRef<{ id: string; start: number; raf: number } | null>(null);
  const triggerFocusedRef = useRef<() => boolean>(() => false);
  triggerFocusedRef.current = triggerFocused;

  const cancelHold = useCallback(() => {
    if (holdRef.current) {
      cancelAnimationFrame(holdRef.current.raf);
      holdRef.current = null;
    }
    setHoldProgress(0);
  }, []);

  const startHold = useCallback(
    (id: string) => {
      cancelHold();
      const state = { id, start: performance.now(), raf: 0 };
      holdRef.current = state;
      const step = () => {
        if (holdRef.current !== state) return;
        if (focusedRef.current?.id !== id) {
          cancelHold();
          return;
        }
        const p = Math.min(1, (performance.now() - state.start) / HOLD_INTERACT_MS);
        setHoldProgress(p);
        if (p >= 1) {
          cancelHold();
          triggerFocusedRef.current();
          return;
        }
        state.raf = requestAnimationFrame(step);
      };
      state.raf = requestAnimationFrame(step);
    },
    [cancelHold],
  );

  useEffect(() => cancelHold, [cancelHold]);

  useEffect(() => {
    if (anyModalOpen || run.pendingEvent) cancelHold();
  }, [anyModalOpen, cancelHold, run.pendingEvent]);

  // [P] phone; hold [E] grab/open; left click drink/eat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      unlockGameAudio();
      unlockSpeechAudio();
      if (e.code === 'Escape' && anyModalOpen) {
        e.preventDefault();
        if (pauseOpen) setPauseOpen(false);
        if (phoneOpen) setPhoneOpen(false);
        if (mixerOpen) setMixerOpen(false);
        if (bouncerOpen) setBouncerOpen(false);
        if (musicOpen) setMusicOpen(false);
        if (activeNpcId) setActiveNpcId(null);
        return;
      }
      if (
        e.code === 'KeyP' &&
        !e.repeat &&
        !run.pendingEvent &&
        !mixerOpen &&
        !bouncerOpen &&
        !activeNpc
      ) {
        e.preventDefault();
        if (phoneOpen) closePhone();
        else openPhone();
        return;
      }
      if (e.code === 'KeyE' && !e.repeat && !run.pendingEvent && !anyModalOpen) {
        e.preventDefault();
        const item = focusedRef.current;
        if (item) {
          if (heldRef.current && (item.kind === 'mixer' || (item.kind === 'action' && isDrinkCode(item.targetCode)))) {
            takeSip();
            return;
          }
          if (isHoldInteractable(item)) startHold(item.id);
          else triggerFocused();
        } else if (heldRef.current) {
          takeSip();
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyE') cancelHold();
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      unlockGameAudio();
      unlockSpeechAudio();
      if (run.pendingEvent || anyModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, .modal-backdrop, .fps-quick-menu')) return;
      lockPointer();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [
    activeNpc,
    activeNpcId,
    anyModalOpen,
    bouncerOpen,
    cancelHold,
    closePhone,
    lockPointer,
    mixerOpen,
    musicOpen,
    openPhone,
    phoneOpen,
    run.pendingEvent,
    startHold,
    takeSip,
    triggerFocused,
  ]);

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
    ? computeSipAlcoholBonus(
        heldDrink.totalAlcoholDelta,
        heldDrink.playerSips,
        heldDrink.totalSips,
        heldDrink.sipTimestamps,
      )
    : 0;
  const effectiveAlcohol = Math.max(0, Math.min(100, run.stats.alcohol + sipPreviewBonus));
  const alcoholStyle = getAlcoholVisualStyle(effectiveAlcohol);
  const isCritical = effectiveAlcohol >= 80;
  const isDizzy = effectiveAlcohol >= 45;

  return (
    <div
      ref={stageRef}
      className={`fps-stage ${isCritical ? 'is-critical' : ''} ${isPointerLocked && !anyModalOpen && !run.pendingEvent ? 'is-locked' : ''}`}
    >
      <div className="fps-canvas-wrap" style={alcoholStyle}>
        <SceneCanvas
          zone={run.zone}
          alcohol={effectiveAlcohol}
          inBed={inBed}
          inCombiSeat={inCombiSeat}
          frozen={Boolean(run.pendingEvent) || anyModalOpen || restroomStage > 0}
          talkingNpcId={activeNpcId}
          npcMouthMoving={Boolean(activeNpcId) && npcSpeaking}
          zoneNpcs={run.zoneNpcs ?? []}
          interactables={interactables}
          focusedId={focused?.id ?? null}
          heldDrink={heldDrink}
          handAnimation={handAnim}
          bedroomLightOn={bedroomLightOn}
          onLeaveBed={handleLeaveBed}
          onLeaveCombiSeat={handleLeaveCombiSeat}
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
        effectiveAlcohol={effectiveAlcohol}
        focused={focused}
        heldDrink={heldDrink}
        inBed={inBed}
        inCombiSeat={inCombiSeat}
        holdProgress={holdProgress}
        modalOpen={anyModalOpen}
        busy={busy}
        error={error}
        localNotice={localNotice}
        onOpenPhone={openPhone}
        onLeaveBed={handleLeaveBed}
        onLeaveCombiSeat={handleLeaveCombiSeat}
      />

      {restroomStage > 0 && (
        <div className="restroom-cutscene" role="status" aria-live="polite">
          <div className="restroom-card">
            <div className={`restroom-sign stage-${restroomStage}`}>
              <span className="restroom-sign-icon" aria-hidden="true">
                {restroomStage === 1 ? '🚪' : restroomStage === 2 ? '🚽' : '🧼'}
              </span>
              <span className="restroom-sign-badge">
                {restroomStage === 1
                  ? isEs
                    ? 'OCUPADO'
                    : 'OCCUPIED'
                  : restroomStage === 2
                    ? isEs
                      ? '¡PLUSH!'
                      : 'FLUSH!'
                    : isEs
                      ? '¡IMPECABLE!'
                      : 'ALL FRESH!'}
              </span>
            </div>
            <p className="restroom-caption">
              {restroomStage === 1
                ? isEs
                  ? 'Un segundito… pasando por el baño'
                  : 'One sec… quick restroom break'
                : restroomStage === 2
                  ? isEs
                    ? 'Tirando la cadena…'
                    : 'Flushing…'
                  : isEs
                    ? 'Lavándose bien las manos 🫧✨'
                    : 'Washing hands nice & clean 🫧✨'}
            </p>
            <div className="restroom-bubbles" aria-hidden="true">
              <span>{restroomStage === 1 ? '🎵' : restroomStage === 2 ? '💧' : '🫧'}</span>
              <span>{restroomStage === 1 ? '🎶' : restroomStage === 2 ? '🌀' : '✨'}</span>
              <span>{restroomStage === 1 ? '⏳' : restroomStage === 2 ? '💧' : '🫧'}</span>
            </div>
            <div className="restroom-progress">
              <span style={{ width: `${(restroomStage / 3) * 100}%` }} />
            </div>
          </div>
        </div>
      )}

      {phoneOpen && (
        <PhoneModal
          run={run}
          busy={busy}
          onChoosePlan={onChoosePlan}
          onBuyTicket={onBuyTicket}
          onClose={closePhone}
        />
      )}

      {pauseOpen && <PauseMenu onResume={() => setPauseOpen(false)} />}

      {activeNpc && (
        <NpcChatModal
          npc={activeNpc}
          busy={busy}
          heldDrinkName={heldDrink?.name ?? null}
          onShareDrink={shareCupSipWithNpc}
          onSelectTopic={handleNpcTopicSelect}
          onClose={closeNpcChat}
        />
      )}

      {bouncerOpen && (
        <BouncerDoorModal
          run={run}
          busy={busy}
          onOpenPhone={() => {
            setBouncerOpen(false);
            openPhone();
          }}
          onConfirmEntry={() => {
            setBouncerOpen(false);
            if (!run.pendingEvent) lockPointer();
            onGoToClub();
          }}
          onClose={closeBouncer}
        />
      )}

      {musicOpen && (
        <MusicPlayerModal
          isPlaying={musicPlaying}
          trackId={musicTrackId}
          usingCustom={usingCustomMusic}
          customName={customTrackName}
          onTogglePlay={handleToggleMusic}
          onSelectTrack={handleSelectMusicTrack}
          onNextTrack={() => handleStepMusicTrack(1)}
          onPrevTrack={() => handleStepMusicTrack(-1)}
          onUploadFile={handleUploadMusicFile}
          onPlayCustom={handlePlayCustomMusic}
          onClose={closeMusic}
        />
      )}

      {mixerOpen && availableDrinks.length > 0 && (
        <DrinkMixerModal
          drinks={availableDrinks}
          onConfirm={handleGrabDrink}
          onClose={closeMixer}
        />
      )}
    </div>
  );
}
