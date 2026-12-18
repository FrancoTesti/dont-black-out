import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { GameZone, ZoneNpcView } from '@/types/api';
import { StylizedCharacter } from './ToonPrimitives';
import { ZONE_NPC_PLACEMENTS, type NpcPlacement } from './zoneNpcs';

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

      // Pill background
      ctx.fillStyle = focused ? 'rgba(20, 14, 38, 0.96)' : 'rgba(12, 9, 24, 0.82)';
      ctx.strokeStyle = focused ? '#ffffff' : accent;
      ctx.lineWidth = focused ? 4 : 2.5;
      ctx.beginPath();
      ctx.roundRect(14, 8, 228, 54, 18);
      ctx.fill();
      ctx.stroke();

      // Status dot
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(38, 29, 7, 0, Math.PI * 2);
      ctx.fill();

      // Name text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 23px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const badge = befriended ? ' ★' : hostile ? ' !' : '';
      ctx.fillText(`${name}${badge}`, 54, 29);

      // Mini affinity progress bar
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

interface ZoneNpcs3DProps {
  zone: GameZone;
  zoneNpcs: ZoneNpcView[];
  focusedId: string | null;
}

export function ZoneNpcs3D({ zone, zoneNpcs, focusedId }: ZoneNpcs3DProps) {
  const placements = ZONE_NPC_PLACEMENTS[zone] ?? [];
  const stateById = useMemo(() => {
    const map = new Map<string, ZoneNpcView>();
    for (const item of zoneNpcs) {
      map.set(item.id, item);
    }
    return map;
  }, [zoneNpcs]);

  const visiblePlacements = useMemo(
    () =>
      zoneNpcs.length > 0
        ? placements.filter((p) => stateById.has(p.id))
        : placements,
    [placements, stateById, zoneNpcs.length],
  );

  return (
    <group>
      {visiblePlacements.map((npc: NpcPlacement, idx: number) => {
        const state = stateById.get(npc.id);
        const affinity = state?.affinity ?? 50;
        const befriended = state?.befriended ?? false;
        const hostile = state?.hostile ?? false;
        const isFocused = focusedId === `npc-${npc.id}`;
        const s = npc.scale ?? 1;

        return (
          <group key={npc.id} position={npc.pos}>
            <group scale={[s, s, s]}>
              <StylizedCharacter
                position={[0, 0, 0]}
                rotationY={npc.rotY}
                shirtColor={npc.shirt}
                jacketColor={npc.jacket}
                pantsColor={npc.pants}
                skinColor={npc.skin}
                hairColor={npc.hair}
                hairStyle={npc.hairStyle}
                bobSpeed={npc.dancing ? 4.6 + (idx % 5) * 0.35 : 2.1 + (idx % 3) * 0.3}
                bobAmount={npc.dancing ? 0.075 : 0.025}
                phaseOffset={idx * 0.7}
                handsUp={npc.handsUp}
              />
            </group>
            <NameplateSprite
              name={npc.name}
              affinity={affinity}
              befriended={befriended}
              hostile={hostile}
              focused={isFocused}
            />
          </group>
        );
      })}
    </group>
  );
}
