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
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[width, 0.2, depth]} />
        <meshStandardMaterial color={floorColor} roughness={0.52} metalness={0.12} />
      </mesh>
      {/* Subtle reflective center sheen */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 0.6, depth - 0.6]} />
        <meshStandardMaterial
          color={gridColor}
          transparent
          opacity={0.18}
          roughness={0.3}
          metalness={0.25}
        />
      </mesh>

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

export type HairStyle = 'short' | 'long' | 'cap' | 'curly';

interface CharacterProps {
  position: Vec3;
  rotationY?: number;
  shirtColor: string;
  jacketColor?: string;
  pantsColor?: string;
  skinColor?: string;
  hairColor?: string;
  hairStyle?: HairStyle;
  bobSpeed?: number;
  bobAmount?: number;
  phaseOffset?: number;
  accentColor?: string;
  handsUp?: boolean;
  walking?: boolean;
  talking?: boolean;
}

export function StylizedCharacter({
  position,
  rotationY = 0,
  shirtColor,
  jacketColor,
  pantsColor = '#1c2338',
  skinColor = '#f1c27d',
  hairColor = '#1f1612',
  hairStyle = 'short',
  bobSpeed = 2.2,
  bobAmount = 0.035,
  phaseOffset = 0,
  accentColor,
  handsUp = false,
  walking = false,
  talking = false,
}: CharacterProps) {
  const ref = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const mouthRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const rawT = clock.getElapsedTime();
    const t = rawT * bobSpeed + phaseOffset;
    const walkPhase = rawT * 5.8 + phaseOffset;

    if (ref.current) {
      const walkBob = walking ? Math.abs(Math.sin(walkPhase)) * 0.045 : 0;
      ref.current.position.y =
        position[1] + (talking ? 0.01 : Math.abs(Math.sin(t)) * bobAmount) + walkBob;
      ref.current.rotation.z = talking ? 0 : Math.sin(t * 0.5) * (bobAmount * 0.75);
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (walking && !talking) {
        const stride = Math.sin(walkPhase) * 0.46;
        leftLegRef.current.rotation.x = stride;
        rightLegRef.current.rotation.x = -stride;
      } else {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 0.2);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
          rightLegRef.current.rotation.x,
          0,
          0.2,
        );
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (talking) {
        leftArmRef.current.rotation.x = -0.35 + Math.sin(rawT * 3.8) * 0.16;
        rightArmRef.current.rotation.x = -0.62 + Math.cos(rawT * 5.1) * 0.24;
      } else if (handsUp) {
        leftArmRef.current.rotation.x = -2.2 + Math.sin(t) * 0.4;
        rightArmRef.current.rotation.x = -2.2 + Math.cos(t) * 0.4;
      } else if (walking) {
        const swing = Math.sin(walkPhase) * 0.4;
        leftArmRef.current.rotation.x = -swing;
        rightArmRef.current.rotation.x = swing;
      } else {
        leftArmRef.current.rotation.x = Math.sin(t * 0.8) * 0.08;
        rightArmRef.current.rotation.x = -Math.sin(t * 0.8) * 0.08;
      }
    }

    if (headRef.current) {
      if (talking) {
        headRef.current.rotation.x = Math.sin(rawT * 4.8) * 0.055;
        headRef.current.rotation.y = Math.sin(rawT * 2.4) * 0.075;
      } else {
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0, 0.15);
        headRef.current.rotation.y = THREE.MathUtils.lerp(
          headRef.current.rotation.y,
          Math.sin(rawT * 0.7 + phaseOffset) * 0.12,
          0.08,
        );
      }
    }

    if (mouthRef.current) {
      if (talking) {
        const syllable =
          1 + (Math.abs(Math.sin(rawT * 14.5)) * 0.65 + Math.abs(Math.sin(rawT * 8.7)) * 0.5) * 3.4;
        mouthRef.current.scale.y = syllable;
        mouthRef.current.scale.x = 0.82 + Math.sin(rawT * 11.2) * 0.2;
      } else {
        mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, 1, 0.25);
        mouthRef.current.scale.x = THREE.MathUtils.lerp(mouthRef.current.scale.x, 1, 0.25);
      }
    }
  });

  const sleeveColor = jacketColor ?? shirtColor;

  return (
    <group ref={ref} position={position} rotation={[0, rotationY, 0]}>
      {/* Left leg + sneaker pivoted at hip */}
      <group ref={leftLegRef} position={[-0.12, 0.75, 0]}>
        <mesh position={[0, -0.33, 0]}>
          <boxGeometry args={[0.17, 0.66, 0.18]} />
          <meshStandardMaterial color={pantsColor} roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.695, 0.04]}>
          <boxGeometry args={[0.17, 0.11, 0.27]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>
      </group>

      {/* Right leg + sneaker pivoted at hip */}
      <group ref={rightLegRef} position={[0.12, 0.75, 0]}>
        <mesh position={[0, -0.33, 0]}>
          <boxGeometry args={[0.17, 0.66, 0.18]} />
          <meshStandardMaterial color={pantsColor} roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.695, 0.04]}>
          <boxGeometry args={[0.17, 0.11, 0.27]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>
      </group>

      {/* Torso / Shirt */}
      <mesh position={[0, 1.04, 0]}>
        <boxGeometry args={[0.46, 0.6, 0.24]} />
        <meshStandardMaterial color={shirtColor} roughness={0.68} />
      </mesh>

      {/* Optional open jacket lapels */}
      {jacketColor && (
        <>
          <mesh position={[-0.16, 1.04, 0.02]}>
            <boxGeometry args={[0.16, 0.61, 0.25]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <mesh position={[0.16, 1.04, 0.02]}>
            <boxGeometry args={[0.16, 0.61, 0.25]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
        </>
      )}

      {/* Left arm (pivoted at shoulder) */}
      <group ref={leftArmRef} position={[-0.31, 1.28, 0]}>
        <mesh position={[0, -0.24, 0]} rotation={[0, 0, 0.1]}>
          <boxGeometry args={[0.14, 0.5, 0.15]} />
          <meshStandardMaterial color={sleeveColor} roughness={0.65} />
        </mesh>
        <mesh position={[-0.02, -0.5, 0]}>
          <boxGeometry args={[0.12, 0.11, 0.12]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>
      </group>

      {/* Right arm (pivoted at shoulder) */}
      <group ref={rightArmRef} position={[0.31, 1.28, 0]}>
        <mesh position={[0, -0.24, 0]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.14, 0.5, 0.15]} />
          <meshStandardMaterial color={sleeveColor} roughness={0.65} />
        </mesh>
        <mesh position={[0.02, -0.5, 0]}>
          <boxGeometry args={[0.12, 0.11, 0.12]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>
      </group>

      {/* Neck */}
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.075, 0.085, 0.1, 10]} />
        <meshStandardMaterial color={skinColor} roughness={0.6} />
      </mesh>

      {/* Head + Face + Hair pivoted at neck for expressive nods & talking mouth */}
      <group ref={headRef} position={[0, 1.41, 0]}>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.3, 0.31, 0.3]} />
          <meshStandardMaterial color={skinColor} roughness={0.58} />
        </mesh>

        {/* Face: eyes, pupils, eyebrows */}
        <mesh position={[-0.065, 0.18, 0.152]}>
          <planeGeometry args={[0.055, 0.045]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.065, 0.18, 0.152]}>
          <planeGeometry args={[0.055, 0.045]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.062, 0.18, 0.155]}>
          <planeGeometry args={[0.028, 0.032]} />
          <meshBasicMaterial color="#111118" />
        </mesh>
        <mesh position={[0.062, 0.18, 0.155]}>
          <planeGeometry args={[0.028, 0.032]} />
          <meshBasicMaterial color="#111118" />
        </mesh>
        <mesh position={[-0.065, 0.225, 0.154]}>
          <planeGeometry args={[0.065, 0.015]} />
          <meshBasicMaterial color={hairColor} />
        </mesh>
        <mesh position={[0.065, 0.225, 0.154]}>
          <planeGeometry args={[0.065, 0.015]} />
          <meshBasicMaterial color={hairColor} />
        </mesh>

        {/* Animated talking mouth */}
        <mesh ref={mouthRef} position={[0, 0.085, 0.155]}>
          <planeGeometry args={[0.088, 0.022]} />
          <meshBasicMaterial color="#4a151b" />
        </mesh>

        {/* Hair styles */}
        {hairStyle === 'short' && (
          <mesh position={[0, 0.3, -0.01]}>
            <boxGeometry args={[0.32, 0.11, 0.32]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
        )}
        {hairStyle === 'long' && (
          <>
            <mesh position={[0, 0.3, -0.02]}>
              <boxGeometry args={[0.34, 0.12, 0.34]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.11, -0.14]}>
              <boxGeometry args={[0.34, 0.42, 0.1]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
            <mesh position={[-0.15, 0.13, 0]}>
              <boxGeometry args={[0.06, 0.34, 0.24]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
            <mesh position={[0.15, 0.13, 0]}>
              <boxGeometry args={[0.06, 0.34, 0.24]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
          </>
        )}
        {hairStyle === 'curly' && (
          <mesh position={[0, 0.32, -0.01]}>
            <sphereGeometry args={[0.2, 10, 8]} />
            <meshStandardMaterial color={hairColor} roughness={0.9} />
          </mesh>
        )}
        {hairStyle === 'cap' && (
          <>
            <mesh position={[0, 0.3, 0]}>
              <boxGeometry args={[0.33, 0.11, 0.33]} />
              <meshStandardMaterial color={shirtColor} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.26, 0.2]}>
              <boxGeometry args={[0.3, 0.03, 0.16]} />
              <meshStandardMaterial color={jacketColor ?? '#111118'} roughness={0.5} />
            </mesh>
          </>
        )}
      </group>

      {/* Optional friend ring halo at feet */}
      {accentColor && (
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.34, 0.42, 20]} />
          <meshBasicMaterial color={accentColor} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

const FRIEND_PALETTES: Array<{
  shirt: string;
  jacket?: string;
  pants: string;
  skin: string;
  hair: string;
  hairStyle: HairStyle;
}> = [
  {
    shirt: '#f8fafc',
    jacket: '#ff3e7f',
    pants: '#1e293b',
    skin: '#f1c27d',
    hair: '#231709',
    hairStyle: 'short',
  },
  { shirt: '#38e8ff', pants: '#0f172a', skin: '#e0ac69', hair: '#111118', hairStyle: 'long' },
  {
    shirt: '#ffd166',
    jacket: '#1e293b',
    pants: '#334155',
    skin: '#c68642',
    hair: '#2b1b12',
    hairStyle: 'cap',
  },
  { shirt: '#f43f5e', pants: '#1e1b4b', skin: '#ffdbac', hair: '#6b3e26', hairStyle: 'long' },
  {
    shirt: '#a855f7',
    jacket: '#111827',
    pants: '#1f2937',
    skin: '#d89b65',
    hair: '#18141e',
    hairStyle: 'curly',
  },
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
            jacketColor={palette.jacket}
            pantsColor={palette.pants}
            skinColor={palette.skin}
            hairColor={palette.hair}
            hairStyle={palette.hairStyle}
            bobSpeed={dancing ? 5.2 + index * 0.4 : 2.1 + index * 0.2}
            bobAmount={dancing ? 0.1 : 0.025}
            phaseOffset={index * 1.1}
            accentColor="#35e08a"
            handsUp={dancing}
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
      <ToonSphere
        args={[0.55, 16, 16]}
        position={[3.6, 4.9, -7.5]}
        color="#fff5d6"
        emissive="#ffe599"
        emissiveIntensity={0.85}
      />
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
      <ToonBox
        args={[0.38, 0.48, 0.38]}
        position={[0, 0.62, 0]}
        rotation={[0.1, 0.5, 0.1]}
        color="#2d8a56"
      />
      <ToonBox
        args={[0.28, 0.42, 0.28]}
        position={[0, 0.92, 0]}
        rotation={[-0.1, 1.1, -0.1]}
        color="#3db36f"
      />
    </group>
  );
}
