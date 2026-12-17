import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getToonGradientMap, INK_COLOR } from './toonMaterials';

type Vec3 = [number, number, number];

interface ToonBoxProps {
  args: Vec3;
  position?: Vec3;
  rotation?: Vec3;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  outline?: boolean;
  outlineColor?: string;
}

export function ToonBox({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  emissive = '#000000',
  emissiveIntensity = 0,
  outline = true,
  outlineColor = INK_COLOR,
}: ToonBoxProps) {
  const [w, h, d] = args;
  const gradientMap = useMemo(() => getToonGradientMap(), []);

  const edges = useMemo(() => {
    if (!outline) return null;
    const box = new THREE.BoxGeometry(w, h, d);
    const geo = new THREE.EdgesGeometry(box);
    box.dispose();
    return geo;
  }, [w, h, d, outline]);

  useEffect(() => {
    return () => {
      edges?.dispose();
    };
  }, [edges]);

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshToonMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          gradientMap={gradientMap}
        />
      </mesh>
      {edges && (
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={outlineColor} />
        </lineSegments>
      )}
    </group>
  );
}

interface ToonCylinderProps {
  args: [number, number, number, number?];
  position?: Vec3;
  rotation?: Vec3;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  outline?: boolean;
  outlineColor?: string;
}

export function ToonCylinder({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  emissive = '#000000',
  emissiveIntensity = 0,
  outline = true,
  outlineColor = INK_COLOR,
}: ToonCylinderProps) {
  const [rt, rb, h, seg = 12] = args;
  const gradientMap = useMemo(() => getToonGradientMap(), []);

  const edges = useMemo(() => {
    if (!outline) return null;
    const cyl = new THREE.CylinderGeometry(rt, rb, h, seg);
    const geo = new THREE.EdgesGeometry(cyl, 35);
    cyl.dispose();
    return geo;
  }, [rt, rb, h, seg, outline]);

  useEffect(() => {
    return () => {
      edges?.dispose();
    };
  }, [edges]);

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <cylinderGeometry args={[rt, rb, h, seg]} />
        <meshToonMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          gradientMap={gradientMap}
        />
      </mesh>
      {edges && (
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={outlineColor} />
        </lineSegments>
      )}
    </group>
  );
}

interface ToonSphereProps {
  args: [number, number?, number?];
  position?: Vec3;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
}

export function ToonSphere({
  args,
  position = [0, 0, 0],
  color,
  emissive = '#000000',
  emissiveIntensity = 0,
}: ToonSphereProps) {
  const gradientMap = useMemo(() => getToonGradientMap(), []);

  return (
    <mesh position={position}>
      <sphereGeometry args={args} />
      <meshToonMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        gradientMap={gradientMap}
      />
    </mesh>
  );
}

interface RoomShellProps {
  width: number;
  height: number;
  depth: number;
  floorColor: string;
  wallColor: string;
  ceilingColor?: string;
  trimColor?: string;
  gridColor?: string;
  openCeiling?: boolean;
  wallHeight?: number;
}

export function RoomShell({
  width,
  height,
  depth,
  floorColor,
  wallColor,
  ceilingColor = '#100d1c',
  trimColor = '#090712',
  gridColor = '#2a2240',
  openCeiling = false,
  wallHeight,
}: RoomShellProps) {
  const wh = wallHeight ?? height;
  const wallThickness = 0.2;

  return (
    <group>
      {/* Floor */}
      <ToonBox
        args={[width, 0.2, depth]}
        position={[0, -0.1, 0]}
        color={floorColor}
        outline={false}
      />
      <gridHelper args={[Math.max(width, depth), 12, gridColor, gridColor]} position={[0, 0.01, 0]} />

      {/* Back wall */}
      <ToonBox
        args={[width, wh, wallThickness]}
        position={[0, wh / 2, -depth / 2]}
        color={wallColor}
      />
      {/* Front wall (360° enclosure) */}
      <ToonBox
        args={[width, wh, wallThickness]}
        position={[0, wh / 2, depth / 2]}
        color={wallColor}
      />
      {/* Left wall */}
      <ToonBox
        args={[wallThickness, wh, depth]}
        position={[-width / 2, wh / 2, 0]}
        color={wallColor}
      />
      {/* Right wall */}
      <ToonBox
        args={[wallThickness, wh, depth]}
        position={[width / 2, wh / 2, 0]}
        color={wallColor}
      />

      {/* Baseboard trim */}
      <ToonBox
        args={[width - 0.1, 0.16, 0.08]}
        position={[0, 0.08, -depth / 2 + 0.12]}
        color={trimColor}
      />
      <ToonBox
        args={[width - 0.1, 0.16, 0.08]}
        position={[0, 0.08, depth / 2 - 0.12]}
        color={trimColor}
      />
      <ToonBox
        args={[0.08, 0.16, depth - 0.1]}
        position={[-width / 2 + 0.12, 0.08, 0]}
        color={trimColor}
      />
      <ToonBox
        args={[0.08, 0.16, depth - 0.1]}
        position={[width / 2 - 0.12, 0.08, 0]}
        color={trimColor}
      />

      {/* Ceiling */}
      {!openCeiling && (
        <ToonBox
          args={[width, 0.2, depth]}
          position={[0, height + 0.1, 0]}
          color={ceilingColor}
          outline={false}
        />
      )}
    </group>
  );
}

interface CharacterProps {
  position: Vec3;
  rotationY?: number;
  shirtColor: string;
  pantsColor?: string;
  skinColor?: string;
  hairColor?: string;
  bobSpeed?: number;
  bobAmount?: number;
  phaseOffset?: number;
  accentColor?: string;
}

export function StylizedCharacter({
  position,
  rotationY = 0,
  shirtColor,
  pantsColor = '#1c2033',
  skinColor = '#f1c27d',
  hairColor = '#1f1612',
  bobSpeed = 2.2,
  bobAmount = 0.035,
  phaseOffset = 0,
  accentColor,
}: CharacterProps) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * bobSpeed + phaseOffset;
    ref.current.position.y = position[1] + Math.abs(Math.sin(t)) * bobAmount;
    ref.current.rotation.z = Math.sin(t * 0.5) * (bobAmount * 0.9);
  });

  return (
    <group ref={ref} position={position} rotation={[0, rotationY, 0]}>
      {/* Legs */}
      <ToonBox args={[0.18, 0.72, 0.18]} position={[-0.12, 0.36, 0]} color={pantsColor} />
      <ToonBox args={[0.18, 0.72, 0.18]} position={[0.12, 0.36, 0]} color={pantsColor} />
      {/* Torso */}
      <ToonBox args={[0.48, 0.62, 0.26]} position={[0, 1.03, 0]} color={shirtColor} />
      {/* Arms */}
      <ToonBox
        args={[0.14, 0.54, 0.16]}
        position={[-0.33, 1.02, 0]}
        rotation={[0, 0, 0.14]}
        color={shirtColor}
      />
      <ToonBox
        args={[0.14, 0.54, 0.16]}
        position={[0.33, 1.02, 0]}
        rotation={[0, 0, -0.14]}
        color={shirtColor}
      />
      {/* Head */}
      <ToonBox args={[0.32, 0.32, 0.32]} position={[0, 1.54, 0]} color={skinColor} />
      {/* Hair cap */}
      <ToonBox args={[0.35, 0.13, 0.35]} position={[0, 1.71, -0.01]} color={hairColor} />
      {/* Optional friend ring halo at feet */}
      {accentColor && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.34, 0.42, 20]} />
          <meshBasicMaterial color={accentColor} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

const FRIEND_PALETTES = [
  { shirt: '#ff3e7f', skin: '#f1c27d', hair: '#231709' },
  { shirt: '#38e8ff', skin: '#e0ac69', hair: '#111118' },
  { shirt: '#ffb703', skin: '#c68642', hair: '#2b1b12' },
  { shirt: '#35e08a', skin: '#ffdbac', hair: '#5a3218' },
  { shirt: '#9b5de5', skin: '#d89b65', hair: '#18141e' },
];

interface FriendGroupProps {
  count: number;
  spots: Array<{ pos: Vec3; rotY: number }>;
  dancing?: boolean;
}

export function FriendGroup({ count, spots, dancing = false }: FriendGroupProps) {
  const visibleCount = Math.min(count, spots.length);

  return (
    <group>
      {spots.slice(0, visibleCount).map((spot, index) => {
        const palette = FRIEND_PALETTES[index % FRIEND_PALETTES.length];
        return (
          <StylizedCharacter
            key={index}
            position={spot.pos}
            rotationY={spot.rotY}
            shirtColor={palette.shirt}
            skinColor={palette.skin}
            hairColor={palette.hair}
            bobSpeed={dancing ? 5.2 + index * 0.4 : 2.1 + index * 0.2}
            bobAmount={dancing ? 0.11 : 0.03}
            phaseOffset={index * 1.1}
            accentColor="#35e08a"
          />
        );
      })}
    </group>
  );
}

export function NightSkyBackdrop() {
  const stars = useMemo(
    () => [
      [-5.5, 4.8, -7],
      [-3.8, 5.4, -7.2],
      [-2.1, 4.6, -7.4],
      [-0.4, 5.6, -7],
      [1.3, 4.9, -7.3],
      [2.8, 5.5, -7.1],
      [4.4, 4.7, -7.4],
      [5.9, 5.3, -7],
      [-4.9, 6.0, -6.5],
      [0.6, 6.1, -6.6],
      [3.7, 6.0, -6.8],
      [-1.5, 5.9, -6.9],
    ],
    [],
  );

  return (
    <group>
      {/* Moon */}
      <ToonSphere args={[0.55, 16, 16]} position={[3.6, 4.9, -7.5]} color="#fff5d6" emissive="#ffe599" emissiveIntensity={0.85} />
      {/* Stars */}
      {stars.map((pos, idx) => (
        <mesh key={idx} position={pos as Vec3}>
          <boxGeometry args={[0.08, 0.08, 0.08]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
}

export function StringLights({
  y,
  z,
  width,
  colors = ['#ffd166', '#ff3e7f', '#38e8ff', '#ffd166', '#35e08a'],
}: {
  y: number;
  z: number;
  width: number;
  colors?: string[];
}) {
  const count = 9;
  return (
    <group>
      {Array.from({ length: count }).map((_, i) => {
        const t = i / (count - 1);
        const x = -width / 2 + t * width;
        const sag = Math.sin(t * Math.PI) * 0.35;
        const color = colors[i % colors.length];
        return (
          <ToonSphere
            key={i}
            args={[0.08, 8, 8]}
            position={[x, y - sag, z]}
            color={color}
            emissive={color}
            emissiveIntensity={1.3}
          />
        );
      })}
    </group>
  );
}

export function PottedPlant({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <ToonCylinder args={[0.24, 0.18, 0.42, 8]} position={[0, 0.21, 0]} color="#9c4a2d" />
      <ToonBox args={[0.38, 0.48, 0.38]} position={[0, 0.62, 0]} rotation={[0.1, 0.5, 0.1]} color="#2d8a56" />
      <ToonBox args={[0.28, 0.42, 0.28]} position={[0, 0.92, 0]} rotation={[-0.1, 1.1, -0.1]} color="#3db36f" />
    </group>
  );
}
