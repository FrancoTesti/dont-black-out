import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { GameZone, ZoneNpcView } from '@/types/api';
import { StylizedCharacter } from './ToonPrimitives';
import { getNpcLiveTransform, ZONE_NPC_PLACEMENTS, type NpcPlacement } from './zoneNpcs';

function getAffinityColor(affinity: number, hostile: boolean, befriended: boolean): string {
  if (hostile || affinity <= 25) return '#ff3b5c';
  if (befriended || affinity >= 75) return '#35e08a';
  if (affinity >= 48) return '#38e8ff';
  return '#ffd166';
}

function NameplateSprite({
  name,
  affinity,
  befriended,
  hostile,
  focused,
}: {
  name: string;
  affinity: number;
  befriended: boolean;
  hostile: boolean;
  focused: boolean;
}) {
  const accent = getAffinityColor(affinity, hostile, befriended);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 256, 72);

      ctx.fillStyle = focused ? 'rgba(20, 14, 38, 0.96)' : 'rgba(12, 9, 24, 0.82)';
      ctx.strokeStyle = focused ? '#ffffff' : accent;
      ctx.lineWidth = focused ? 4 : 2.5;
      ctx.beginPath();
      ctx.roundRect(14, 8, 228, 54, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(38, 29, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 23px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const badge = befriended ? ' ★' : hostile ? ' !' : '';
      ctx.fillText(`${name}${badge}`, 54, 29);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.roundRect(32, 47, 192, 7, 3.5);
      ctx.fill();

      ctx.fillStyle = accent;
      const barW = Math.max(6, Math.round((Math.max(0, Math.min(100, affinity)) / 100) * 192));
      ctx.beginPath();
      ctx.roundRect(32, 47, barW, 7, 3.5);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [accent, affinity, befriended, focused, hostile, name]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite position={[0, 2.04, 0]} scale={focused ? [1.18, 0.34, 1] : [1.0, 0.28, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function MovingNpcActor({
  npc,
  index,
  affinity,
  befriended,
  hostile,
  focused,
  isTalkingTarget,
  npcMouthMoving,
}: {
  npc: NpcPlacement;
  index: number;
  affinity: number;
  befriended: boolean;
  hostile: boolean;
  focused: boolean;
  isTalkingTarget: boolean;
  npcMouthMoving: boolean;
}) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const bodyRotRef = useRef<THREE.Group>(null);
  const frozenTimeRef = useRef<number | null>(null);
  const [walkingState, setWalkingState] = useState(false);

  useFrame(({ clock }) => {
    const rawT = clock.getElapsedTime();
    if (isTalkingTarget) {
      if (frozenTimeRef.current === null) {
        frozenTimeRef.current = rawT;
      }
    } else {
      frozenTimeRef.current = null;
    }

    const effectiveT = frozenTimeRef.current ?? rawT;
    const live = getNpcLiveTransform(npc, index, effectiveT);

    if (groupRef.current) {
      groupRef.current.position.set(live.x, npc.pos[1], live.z);
    }

    if (bodyRotRef.current) {
      const targetYaw = isTalkingTarget
        ? Math.atan2(camera.position.x - live.x, camera.position.z - live.z)
        : live.rotY;
      // Shortest-angle interpolation
      let diff = targetYaw - bodyRotRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      bodyRotRef.current.rotation.y += diff * 0.14;
    }

    const nextWalking = !isTalkingTarget && live.walking;
    if (nextWalking !== walkingState) {
      setWalkingState(nextWalking);
    }
  });

  const s = npc.scale ?? 1;

  return (
    <group ref={groupRef} position={npc.pos}>
      <group ref={bodyRotRef} rotation={[0, npc.rotY, 0]} scale={[s, s, s]}>
        <StylizedCharacter
          position={[0, 0, 0]}
          rotationY={0}
          shirtColor={npc.shirt}
          jacketColor={npc.jacket}
          pantsColor={npc.pants}
          skinColor={npc.skin}
          hairColor={npc.hair}
          hairStyle={npc.hairStyle}
          bobSpeed={npc.dancing ? 4.6 + (index % 5) * 0.35 : 2.1 + (index % 3) * 0.3}
          bobAmount={npc.dancing ? 0.065 : 0.022}
          phaseOffset={index * 0.7}
          handsUp={npc.handsUp && !walkingState && !isTalkingTarget}
          walking={walkingState}
          talking={isTalkingTarget && npcMouthMoving}
        />
      </group>
      {!isTalkingTarget && (
        <NameplateSprite
          name={npc.name}
          affinity={affinity}
          befriended={befriended}
          hostile={hostile}
          focused={focused}
        />
      )}
    </group>
  );
}

interface ZoneNpcs3DProps {
  zone: GameZone;
  zoneNpcs: ZoneNpcView[];
  focusedId: string | null;
  talkingNpcId: string | null;
  npcMouthMoving: boolean;
}

export function ZoneNpcs3D({
  zone,
  zoneNpcs,
  focusedId,
  talkingNpcId,
  npcMouthMoving,
}: ZoneNpcs3DProps) {
  const placements = ZONE_NPC_PLACEMENTS[zone] ?? [];
  const stateById = useMemo(() => {
    const map = new Map<string, ZoneNpcView>();
    for (const item of zoneNpcs) {
      map.set(item.id, item);
    }
    return map;
  }, [zoneNpcs]);

  return (
    <group>
      {placements.map((npc: NpcPlacement, idx: number) => {
        if (zoneNpcs.length > 0 && !stateById.has(npc.id)) {
          return null;
        }
        const state = stateById.get(npc.id);
        return (
          <MovingNpcActor
            key={npc.id}
            npc={npc}
            index={idx}
            affinity={state?.affinity ?? 50}
            befriended={state?.befriended ?? false}
            hostile={state?.hostile ?? false}
            focused={focusedId === `npc-${npc.id}`}
            isTalkingTarget={talkingNpcId === npc.id}
            npcMouthMoving={npcMouthMoving}
          />
        );
      })}
    </group>
  );
}
