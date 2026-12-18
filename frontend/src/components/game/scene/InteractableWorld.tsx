import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GameZone } from '@/types/api';
import type { ResolvedInteractable } from './interactables';
import { ToonBox, ToonCylinder } from './ToonPrimitives';
import { getNpcLiveTransform, ZONE_NPC_PLACEMENTS } from './zoneNpcs';

function BeaconMarker({
  y,
  color,
  focused,
}: {
  y: number;
  color: string;
  focused: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = y + Math.sin(t * (focused ? 6 : 3)) * 0.08;
    ref.current.rotation.y = t * (focused ? 3.5 : 1.4);
    const s = focused ? 1.4 : 0.9;
    ref.current.scale.set(s, s, s);
  });

  return (
    <mesh ref={ref} position={[0, y, 0]}>
      <octahedronGeometry args={[0.13, 0]} />
      <meshBasicMaterial color={focused ? '#ffffff' : color} />
    </mesh>
  );
}

function DoorProp({
  color,
  isClub,
  focused,
}: {
  color: string;
  isClub: boolean;
  focused: boolean;
}) {
  const frameColor = focused ? '#ffffff' : color;
  const glow = focused ? 2.2 : isClub ? 1.5 : 0.95;

  return (
    <group>
      {/* Door panel */}
      <ToonBox
        args={[1.28, 2.25, 0.14]}
        position={[0, 1.12, 0]}
        color={isClub ? '#2b0920' : '#1b162a'}
      />
      {/* Glowing frame */}
      <ToonBox
        args={[1.48, 0.12, 0.2]}
        position={[0, 2.28, 0.02]}
        color={frameColor}
        emissive={frameColor}
        emissiveIntensity={glow}
      />
      <ToonBox
        args={[0.12, 2.28, 0.2]}
        position={[-0.68, 1.14, 0.02]}
        color={frameColor}
        emissive={frameColor}
        emissiveIntensity={glow}
      />
      <ToonBox
        args={[0.12, 2.28, 0.2]}
        position={[0.68, 1.14, 0.02]}
        color={frameColor}
        emissive={frameColor}
        emissiveIntensity={glow}
      />
      {/* Handle */}
      <ToonBox args={[0.18, 0.07, 0.12]} position={[0.42, 1.05, 0.12]} color="#ffd166" />
      {/* Exit sign bar */}
      <ToonBox
        args={[0.85, 0.24, 0.12]}
        position={[0, 2.52, 0.04]}
        color={color}
        emissive={color}
        emissiveIntensity={isClub ? 2.0 : 1.3}
      />
      <BeaconMarker y={2.88} color={color} focused={focused} />
    </group>
  );
}

function NpcFloorRing({
  zone,
  npcId,
  color,
  focused,
}: {
  zone: GameZone;
  npcId: string;
  color: string;
  focused: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const placements = ZONE_NPC_PLACEMENTS[zone] ?? [];
  const index = placements.findIndex((p) => p.id === npcId);
  const npc = index >= 0 ? placements[index] : null;

  useFrame(({ clock }) => {
    if (!ref.current || !npc) return;
    const live = getNpcLiveTransform(npc, index, clock.getElapsedTime());
    ref.current.position.set(live.x, 0.02, live.z);
  });

  if (!npc) return null;

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[npc.pos[0], 0.02, npc.pos[2]]}>
      <ringGeometry args={[0.38, focused ? 0.56 : 0.46, 24]} />
      <meshBasicMaterial
        color={focused ? '#ffffff' : color}
        transparent
        opacity={focused ? 0.95 : 0.42}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function InteractableItem({
  zone,
  item,
  focused,
}: {
  zone: GameZone;
  item: ResolvedInteractable;
  focused: boolean;
}) {
  const glow = focused ? 1.8 : 0.75;
  const ringColor = focused ? '#ffffff' : item.color;

  if (item.visual === 'npc-ring') {
    return (
      <NpcFloorRing
        zone={zone}
        npcId={item.targetCode}
        color={item.color}
        focused={focused}
      />
    );
  }

  return (
    <group position={item.position} rotation={[0, item.rotationY ?? 0, 0]}>
      {(item.visual === 'door' || item.visual === 'club-door') && (
        <DoorProp color={item.color} isClub={item.visual === 'club-door'} focused={focused} />
      )}

      {item.visual === 'id-card' && (
        <>
          <ToonBox
            args={[0.24, 0.025, 0.15]}
            position={[0, 0.02, 0]}
            color="#e0f2fe"
            emissive="#38e8ff"
            emissiveIntensity={focused ? 1.8 : 0.9}
          />
          <ToonBox args={[0.07, 0.03, 0.08]} position={[-0.06, 0.025, 0]} color="#1d4ed8" outline={false} />
          <BeaconMarker y={0.48} color={item.color} focused={focused} />
        </>
      )}

      {item.visual === 'mixer' && (
        <>
          {/* Fernet dark green/black bottle */}
          <ToonCylinder args={[0.04, 0.065, 0.42, 10]} position={[-0.22, 0.21, -0.04]} color="#162e1e" />
          {/* Coca-Cola bottle with red label */}
          <ToonCylinder args={[0.045, 0.075, 0.44, 10]} position={[-0.04, 0.22, 0.05]} color="#1e0d07" />
          <ToonCylinder args={[0.077, 0.077, 0.12, 10]} position={[-0.04, 0.18, 0.05]} color="#e63946" emissive="#e63946" emissiveIntensity={0.4} outline={false} />
          {/* Vodka bottle */}
          <ToonCylinder args={[0.04, 0.06, 0.39, 10]} position={[0.14, 0.195, -0.03]} color="#d9f2ff" emissive="#38e8ff" emissiveIntensity={0.25} />
          {/* Wine bottle */}
          <ToonCylinder args={[0.035, 0.06, 0.4, 10]} position={[0.29, 0.2, 0.06]} color="#5c0a1e" />
          {/* Cup */}
          <ToonCylinder args={[0.06, 0.045, 0.18, 10]} position={[0.06, 0.09, 0.2]} color="#f8fafc" />
          <BeaconMarker y={0.86} color={item.color} focused={focused} />
        </>
      )}

      {item.visual === 'water' && (
        <>
          <ToonCylinder
            args={[0.1, 0.08, 0.34, 10]}
            position={[0, 0.17, 0]}
            color="#38e8ff"
            emissive="#38e8ff"
            emissiveIntensity={glow}
          />
          <BeaconMarker y={0.72} color={item.color} focused={focused} />
        </>
      )}

      {item.visual === 'food' && (
        <>
          <ToonBox
            args={[0.56, 0.12, 0.56]}
            position={[0, 0.06, 0]}
            color="#f4a261"
            emissive="#ff9f1c"
            emissiveIntensity={glow * 0.7}
          />
          <BeaconMarker y={0.62} color={item.color} focused={focused} />
        </>
      )}

      {item.visual === 'dance' && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[0.55, 0.76, 24]} />
            <meshBasicMaterial color={ringColor} side={THREE.DoubleSide} />
          </mesh>
          <BeaconMarker y={1.05} color={item.color} focused={focused} />
        </>
      )}

      {(item.visual === 'restroom' || item.visual === 'air') && (
        <BeaconMarker y={0.55} color={item.color} focused={focused} />
      )}
    </group>
  );
}

interface InteractableWorldProps {
  zone: GameZone;
  items: ResolvedInteractable[];
  focusedId: string | null;
}

export function InteractableWorld({ zone, items, focusedId }: InteractableWorldProps) {
  return (
    <group>
      {items.map((item) => (
        <InteractableItem
          key={item.id}
          zone={zone}
          item={item}
          focused={item.id === focusedId}
        />
      ))}
    </group>
  );
}
