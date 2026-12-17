import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { GameZone } from '@/types/api';
import { ZONE_BOUNDS, ZONE_OBSTACLES, type Aabb, type ResolvedInteractable } from './interactables';

const PLAYER_RADIUS = 0.34;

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
    // Player center is inside box: push out along nearest edge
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
  locked: boolean;
  frozen: boolean;
  interactables: ResolvedInteractable[];
  onFocusChange: (item: ResolvedInteractable | null) => void;
}

const EYE_HEIGHT = 1.6;
const LOOK_SENSITIVITY = 0.0022;
const BASE_SPEED = 3.8;

const tempForward = new THREE.Vector3();
const tempRight = new THREE.Vector3();
const tempWish = new THREE.Vector3();
const tempLook = new THREE.Vector3();
const tempToTarget = new THREE.Vector3();

export function FirstPersonController({
  zone,
  alcohol,
  locked,
  frozen,
  interactables,
  onFocusChange,
}: FirstPersonControllerProps) {
  const { camera } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const posRef = useRef(new THREE.Vector3(0, 0, 2.3));
  const velRef = useRef(new THREE.Vector3(0, 0, 0));
  const walkCycleRef = useRef(0);
  const lastFocusedIdRef = useRef<string | null>(null);
  const interactablesRef = useRef(interactables);
  const onFocusRef = useRef(onFocusChange);

  interactablesRef.current = interactables;
  onFocusRef.current = onFocusChange;

  // Reset player position when switching rooms
  useEffect(() => {
    const bounds = ZONE_BOUNDS[zone];
    posRef.current.set(bounds.spawn[0], 0, bounds.spawn[2]);
    velRef.current.set(0, 0, 0);
    yawRef.current = bounds.spawnYaw ?? 0;
    pitchRef.current = 0;
    lastFocusedIdRef.current = null;
    onFocusRef.current(null);
  }, [zone]);

  // Keyboard & mouse-look listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        keysRef.current.add(e.code);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const handleBlur = () => {
      keysRef.current.clear();
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!document.pointerLockElement) return;
      yawRef.current -= e.movementX * LOOK_SENSITIVITY;
      pitchRef.current -= e.movementY * LOOK_SENSITIVITY;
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

    // Movement input
    let moveZ = 0;
    let moveX = 0;
    if (locked && !frozen) {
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

    // Drunk imbalance physics: lateral stumble + sluggish momentum
    const isMoving = tempWish.lengthSq() > 0.01;
    const speed = BASE_SPEED * (1 - drunk * 0.25);
    const targetVx =
      tempWish.x * speed +
      (isMoving ? Math.sin(t * 2.7) * drunk * 1.45 * tempRight.x : Math.sin(t * 1.3) * drunk * 0.28);
    const targetVz =
      tempWish.z * speed +
      (isMoving ? Math.sin(t * 2.7) * drunk * 1.45 * tempRight.z : Math.cos(t * 1.1) * drunk * 0.28);

    const damping = 12 - drunk * 8.2; // crisp when sober, clumsy/sloppy when drunk
    const accel = 1 - Math.exp(-damping * dt);
    velRef.current.x = THREE.MathUtils.lerp(velRef.current.x, targetVx, accel);
    velRef.current.z = THREE.MathUtils.lerp(velRef.current.z, targetVz, accel);

    // Apply velocity, resolve solid furniture collisions & clamp to room bounds
    const bounds = ZONE_BOUNDS[zone];
    posRef.current.x += velRef.current.x * dt;
    posRef.current.z += velRef.current.z * dt;

    const obstacles = ZONE_OBSTACLES[zone] ?? [];
    for (const box of obstacles) {
      resolveCircleAabb(posRef.current, box, PLAYER_RADIUS);
    }

    posRef.current.x = THREE.MathUtils.clamp(posRef.current.x, bounds.minX, bounds.maxX);
    posRef.current.z = THREE.MathUtils.clamp(posRef.current.z, bounds.minZ, bounds.maxZ);

    // Walking head-bob + drunken sway
    const horizSpeed = Math.hypot(velRef.current.x, velRef.current.z);
    if (horizSpeed > 0.2) {
      walkCycleRef.current += dt * (6.5 + horizSpeed * 1.1);
    }
    const bobY = Math.sin(walkCycleRef.current * 2) * Math.min(horizSpeed / BASE_SPEED, 1) * 0.045;
    const breathY = Math.sin(t * 1.9) * (0.018 + drunk * 0.045);
    const swayX = Math.sin(t * (1.5 + drunk * 1.2)) * drunk * 0.14;

    camera.position.set(
      posRef.current.x + swayX,
      EYE_HEIGHT + bobY + breathY,
      posRef.current.z,
    );

    // Camera rotation with drunk roll tilt & gentle pitch drift
    const roll =
      Math.sin(t * (1.6 + drunk * 1.1)) * drunk * 0.13 +
      Math.cos(walkCycleRef.current) * Math.min(horizSpeed / BASE_SPEED, 1) * (0.01 + drunk * 0.045);
    const drunkYawWobble = Math.sin(t * 1.1) * drunk * 0.045;
    const drunkPitchWobble = Math.cos(t * 1.3) * drunk * 0.035;

    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current + drunkYawWobble;
    camera.rotation.x = pitchRef.current + drunkPitchWobble;
    camera.rotation.z = roll;

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 68 + drunk * 8 + Math.sin(t * 2.4) * drunk * 2.6;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }

    // Ray-cone focus detection for nearby interactables
    camera.getWorldDirection(tempLook);
    let best: ResolvedInteractable | null = null;
    let bestScore = -Infinity;

    for (const item of interactablesRef.current) {
      const aimY = item.visual === 'door' || item.visual === 'club-door' ? 1.15 : item.position[1] + 0.35;
      tempToTarget.set(
        item.position[0] - camera.position.x,
        aimY - camera.position.y,
        item.position[2] - camera.position.z,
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
