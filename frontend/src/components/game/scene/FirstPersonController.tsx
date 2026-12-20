import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { GameZone } from '@/types/api';
import { playFootstepSound } from '@/audio/gameAudio';
import { getZoneObstacles, ZONE_BOUNDS, type Aabb, type ResolvedInteractable } from './interactables';
import { getNpcLiveTransform, ZONE_NPC_PLACEMENTS } from './zoneNpcs';

const PLAYER_RADIUS = 0.34;
const NPC_COLLISION_RADIUS = 0.7;
const STANDING_EYE_HEIGHT = 1.6;
const BED_EYE_HEIGHT = 1.06;
const BED_POSITION: [number, number] = [-1.85, -2.15];
const BED_GETUP_POSITION: [number, number] = [-0.42, -1.35];
const COMBI_SEAT_EYE_HEIGHT = 1.16;
const COMBI_SEAT_POSITION: [number, number] = [-0.92, 1.35];
const COMBI_STAND_POSITION: [number, number] = [0, 1.35];
import { getSettings } from '@/utils/settings';

const LOOK_SENSITIVITY = 0.0022;
const BASE_SPEED = 3.8;

function resolveCircleAabb(pos: THREE.Vector3, box: Aabb, radius: number): void {
  const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
  const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
  const dx = pos.x - closestX;
  const dz = pos.z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq >= radius * radius) return;

  if (distSq > 0.00001) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    pos.x += (dx / dist) * push;
    pos.z += (dz / dist) * push;
  } else {
    const leftPen = pos.x - box.minX;
    const rightPen = box.maxX - pos.x;
    const topPen = pos.z - box.minZ;
    const bottomPen = box.maxZ - pos.z;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
    if (minPen === leftPen) pos.x = box.minX - radius;
    else if (minPen === rightPen) pos.x = box.maxX + radius;
    else if (minPen === topPen) pos.z = box.minZ - radius;
    else pos.z = box.maxZ + radius;
  }
}

interface FirstPersonControllerProps {
  zone: GameZone;
  alcohol: number;
  inBed: boolean;
  inCombiSeat: boolean;
  frozen: boolean;
  talkingNpcId: string | null;
  activeNpcIds: Set<string>;
  interactables: ResolvedInteractable[];
  onLeaveBed: () => void;
  onLeaveCombiSeat: () => void;
  onFocusChange: (item: ResolvedInteractable | null) => void;
}

const tempForward = new THREE.Vector3();
const tempRight = new THREE.Vector3();
const tempWish = new THREE.Vector3();
const tempLook = new THREE.Vector3();
const tempToTarget = new THREE.Vector3();

export function FirstPersonController({
  zone,
  alcohol,
  inBed,
  inCombiSeat,
  frozen,
  talkingNpcId,
  activeNpcIds,
  interactables,
  onLeaveBed,
  onLeaveCombiSeat,
  onFocusChange,
}: FirstPersonControllerProps) {
  const { camera } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const posRef = useRef(new THREE.Vector3(0, 0, 2.3));
  const velRef = useRef(new THREE.Vector3(0, 0, 0));
  const eyeHeightRef = useRef(STANDING_EYE_HEIGHT);
  const walkCycleRef = useRef(0);
  const lastFocusedIdRef = useRef<string | null>(null);
  const interactablesRef = useRef(interactables);
  const onFocusRef = useRef(onFocusChange);
  const onLeaveBedRef = useRef(onLeaveBed);
  const onLeaveSeatRef = useRef(onLeaveCombiSeat);
  const frozenRef = useRef(frozen);
  const inBedRef = useRef(inBed);
  const inSeatRef = useRef(inCombiSeat);
  const activeNpcIdsRef = useRef(activeNpcIds);
  const talkingFrozenTimeRef = useRef<number | null>(null);
  const stepDistRef = useRef(0);
  const wasWalkingRef = useRef(false);

  interactablesRef.current = interactables;
  onFocusRef.current = onFocusChange;
  onLeaveBedRef.current = onLeaveBed;
  onLeaveSeatRef.current = onLeaveCombiSeat;
  frozenRef.current = frozen;
  inBedRef.current = inBed;
  inSeatRef.current = inCombiSeat;
  activeNpcIdsRef.current = activeNpcIds;

  // Position player when entering a room (bed in bedroom, seat in combi, or normal spawn)
  useEffect(() => {
    const bounds = ZONE_BOUNDS[zone];
    velRef.current.set(0, 0, 0);
    lastFocusedIdRef.current = null;
    stepDistRef.current = 0;
    wasWalkingRef.current = false;
    onFocusRef.current(null);

    if (zone === 'bedroom' && inBedRef.current) {
      posRef.current.set(BED_POSITION[0], 0, BED_POSITION[1]);
      yawRef.current = -2.42;
      pitchRef.current = -0.06;
      eyeHeightRef.current = BED_EYE_HEIGHT;
    } else if (zone === 'combi' && inSeatRef.current) {
      posRef.current.set(COMBI_SEAT_POSITION[0], 0, COMBI_SEAT_POSITION[1]);
      yawRef.current = -0.35;
      pitchRef.current = -0.03;
      eyeHeightRef.current = COMBI_SEAT_EYE_HEIGHT;
    } else {
      posRef.current.set(bounds.spawn[0], 0, bounds.spawn[2]);
      yawRef.current = bounds.spawnYaw ?? 0;
      pitchRef.current = 0;
      eyeHeightRef.current = STANDING_EYE_HEIGHT;
    }
  }, [zone]);

  // Step smoothly beside the bed when transitioning out of bed
  useEffect(() => {
    if (zone === 'bedroom' && !inBed) {
      const distToBed = Math.hypot(
        posRef.current.x - BED_POSITION[0],
        posRef.current.z - BED_POSITION[1],
      );
      if (distToBed < 0.8) {
        posRef.current.set(BED_GETUP_POSITION[0], 0, BED_GETUP_POSITION[1]);
      }
    }
  }, [inBed, zone]);

  // Stand up into the combi center aisle when leaving the combi seat
  useEffect(() => {
    if (zone === 'combi' && !inCombiSeat) {
      const distToSeat = Math.hypot(
        posRef.current.x - COMBI_SEAT_POSITION[0],
        posRef.current.z - COMBI_SEAT_POSITION[1],
      );
      if (distToSeat < 0.65) {
        posRef.current.set(COMBI_STAND_POSITION[0], 0, COMBI_STAND_POSITION[1]);
      }
    }
  }, [inCombiSeat, zone]);

  // Keyboard & mouse-look listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(e.code)
      ) {
        keysRef.current.add(e.code);
        if (!frozenRef.current) {
          if (inBedRef.current) onLeaveBedRef.current();
          if (inSeatRef.current) onLeaveSeatRef.current();
        }
      } else if (e.code === 'Space' && !frozenRef.current) {
        if (inBedRef.current) onLeaveBedRef.current();
        if (inSeatRef.current) onLeaveSeatRef.current();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const handleBlur = () => {
      keysRef.current.clear();
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (frozenRef.current) return;
      const isLocked = Boolean(document.pointerLockElement);
      const isDragging = e.buttons === 1;
      if (!isLocked && !isDragging) return;
      const cfg = getSettings();
      yawRef.current -= e.movementX * LOOK_SENSITIVITY * cfg.sensitivity;
      pitchRef.current -= e.movementY * LOOK_SENSITIVITY * cfg.sensitivity * (cfg.invertY ? -1 : 1);
      pitchRef.current = Math.max(-1.15, Math.min(1.15, pitchRef.current));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.08);
    const t = clock.getElapsedTime();
    const drunk = Math.max(0, (alcohol - 20) / 80);
    const lyingInBed = zone === 'bedroom' && inBed;
    const sittingInCombi = zone === 'combi' && inCombiSeat;
    const seatedOrLying = lyingInBed || sittingInCombi;

    let moveZ = 0;
    let moveX = 0;
    if (!frozen && !seatedOrLying) {
      const keys = keysRef.current;
      if (keys.has('KeyW') || keys.has('ArrowUp')) moveZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) moveZ += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;
    }

    tempForward.set(Math.sin(yawRef.current), 0, Math.cos(yawRef.current));
    tempRight.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));
    tempWish.set(0, 0, 0);
    tempWish.addScaledVector(tempForward, moveZ);
    tempWish.addScaledVector(tempRight, moveX);
    if (tempWish.lengthSq() > 0) {
      tempWish.normalize();
    }

    const isMoving = tempWish.lengthSq() > 0.01;
    const speed = BASE_SPEED * (1 - drunk * 0.25);
    const targetVx = seatedOrLying
      ? 0
      : tempWish.x * speed +
        (isMoving ? Math.sin(t * 2.7) * drunk * 1.45 * tempRight.x : Math.sin(t * 1.3) * drunk * 0.28);
    const targetVz = seatedOrLying
      ? 0
      : tempWish.z * speed +
        (isMoving ? Math.sin(t * 2.7) * drunk * 1.45 * tempRight.z : Math.cos(t * 1.1) * drunk * 0.28);

    const damping = 12 - drunk * 8.2;
    const accel = 1 - Math.exp(-damping * dt);
    velRef.current.x = THREE.MathUtils.lerp(velRef.current.x, targetVx, accel);
    velRef.current.z = THREE.MathUtils.lerp(velRef.current.z, targetVz, accel);

    const bounds = ZONE_BOUNDS[zone];
    const placements = ZONE_NPC_PLACEMENTS[zone] ?? [];
    if (talkingNpcId) {
      if (talkingFrozenTimeRef.current === null) {
        talkingFrozenTimeRef.current = t;
      }
    } else {
      talkingFrozenTimeRef.current = null;
    }

    if (!seatedOrLying && !talkingNpcId) {
      posRef.current.x += velRef.current.x * dt;
      posRef.current.z += velRef.current.z * dt;

      // Furniture AABB collisions
      const obstacles = getZoneObstacles(zone);
      for (const box of obstacles) {
        resolveCircleAabb(posRef.current, box, PLAYER_RADIUS);
      }

      // Live moving NPC body collisions
      const activeIds = activeNpcIdsRef.current;
      placements.forEach((npc, idx) => {
        if (activeIds.size > 0 && !activeIds.has(npc.id)) return;
        const live = getNpcLiveTransform(npc, idx, t);
        const dx = posRef.current.x - live.x;
        const dz = posRef.current.z - live.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < NPC_COLLISION_RADIUS * NPC_COLLISION_RADIUS) {
          const dist = Math.max(0.001, Math.sqrt(distSq));
          const push = NPC_COLLISION_RADIUS - dist;
          posRef.current.x += (dx / dist) * push;
          posRef.current.z += (dz / dist) * push;
        }
      });

      posRef.current.x = THREE.MathUtils.clamp(posRef.current.x, bounds.minX, bounds.maxX);
      posRef.current.z = THREE.MathUtils.clamp(posRef.current.z, bounds.minZ, bounds.maxZ);
    }

    const targetEye = lyingInBed
      ? BED_EYE_HEIGHT
      : sittingInCombi
        ? COMBI_SEAT_EYE_HEIGHT
        : STANDING_EYE_HEIGHT;
    eyeHeightRef.current = THREE.MathUtils.lerp(
      eyeHeightRef.current,
      targetEye,
      1 - Math.exp(-10 * dt),
    );

    const horizSpeed = Math.hypot(velRef.current.x, velRef.current.z);
    if (horizSpeed > 0.2) {
      walkCycleRef.current += dt * (6.5 + horizSpeed * 1.1);
    }
    const isWalking = !frozen && !seatedOrLying && !talkingNpcId && horizSpeed > 0.55;
    if (isWalking) {
      if (!wasWalkingRef.current) {
        wasWalkingRef.current = true;
        stepDistRef.current = 0.95;
      }
      stepDistRef.current += horizSpeed * dt;
      if (stepDistRef.current >= 1.38) {
        stepDistRef.current %= 1.38;
        playFootstepSound(zone);
      }
    } else {
      wasWalkingRef.current = false;
      stepDistRef.current = 0;
    }
    const roadBump = zone === 'combi' ? Math.sin(t * 9.5) * 0.011 : 0;
    const bobY =
      Math.sin(walkCycleRef.current * 2) * Math.min(horizSpeed / BASE_SPEED, 1) * 0.045 +
      roadBump;
    const breathY = Math.sin(t * 1.9) * (0.018 + drunk * 0.045);
    const swayX = seatedOrLying ? 0 : Math.sin(t * (1.5 + drunk * 1.2)) * drunk * 0.14;

    camera.position.set(
      posRef.current.x + swayX,
      eyeHeightRef.current + bobY + breathY,
      posRef.current.z,
    );

    const roll =
      Math.sin(t * (1.6 + drunk * 1.1)) * drunk * 0.13 +
      Math.cos(walkCycleRef.current) * Math.min(horizSpeed / BASE_SPEED, 1) * (0.01 + drunk * 0.045);
    const drunkYawWobble = Math.sin(t * 1.1) * drunk * 0.045;
    const drunkPitchWobble = Math.cos(t * 1.3) * drunk * 0.035;

    // Telltale cinematic close-up framing when talking to an NPC
    if (talkingNpcId) {
      const npcIdx = placements.findIndex((p) => p.id === talkingNpcId);
      if (npcIdx >= 0) {
        const live = getNpcLiveTransform(
          placements[npcIdx],
          npcIdx,
          talkingFrozenTimeRef.current ?? t,
        );
        const dx = live.x - camera.position.x;
        const dz = live.z - camera.position.z;
        const dy = 1.54 - camera.position.y;
        const horiz = Math.max(0.1, Math.hypot(dx, dz));
        const targetYaw = Math.atan2(-dx, -dz);
        const targetPitch = Math.atan2(dy, horiz);

        let yawDiff = targetYaw - yawRef.current;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;

        yawRef.current += yawDiff * Math.min(1, dt * 8);
        pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, targetPitch, Math.min(1, dt * 8));
      }
    }

    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current + (talkingNpcId ? 0 : drunkYawWobble);
    camera.rotation.x = pitchRef.current + (talkingNpcId ? 0 : drunkPitchWobble);
    camera.rotation.z = talkingNpcId ? 0 : roll;

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = talkingNpcId
        ? 47
        : 68 + drunk * 8 + Math.sin(t * 2.4) * drunk * 2.6;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 8));
        camera.updateProjectionMatrix();
      }
    }

    // Ray-cone focus detection (using live moving NPC coordinates!)
    camera.getWorldDirection(tempLook);
    let best: ResolvedInteractable | null = null;
    let bestScore = -Infinity;

    for (const item of interactablesRef.current) {
      let itemX = item.position[0];
      let itemZ = item.position[2];
      if (item.kind === 'npc') {
        const idx = placements.findIndex((p) => p.id === item.targetCode);
        if (idx >= 0) {
          const live = getNpcLiveTransform(placements[idx], idx, t);
          itemX = live.x;
          itemZ = live.z;
        }
      }
      const aimY =
        item.visual === 'door' || item.visual === 'club-door'
          ? 1.15
          : item.visual === 'npc-ring'
            ? 1.42
            : item.visual === 'light-switch'
              ? item.position[1]
              : item.position[1] + 0.35;
      tempToTarget.set(
        itemX - camera.position.x,
        aimY - camera.position.y,
        itemZ - camera.position.z,
      );
      const dist = tempToTarget.length();
      const maxReach = item.reach ?? 2.9;
      if (dist > maxReach || dist < 0.05) continue;

      tempToTarget.divideScalar(dist);
      const dot = tempLook.dot(tempToTarget);
      if (dot < 0.72) continue;

      const score = dot * 2 - dist / maxReach;
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }

    const nextId = best?.id ?? null;
    if (nextId !== lastFocusedIdRef.current) {
      lastFocusedIdRef.current = nextId;
      onFocusRef.current(best);
    }
  });

  return null;
}
