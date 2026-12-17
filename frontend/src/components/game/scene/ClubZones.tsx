import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  FriendGroup,
  NightSkyBackdrop,
  PottedPlant,
  RoomShell,
  StringLights,
  StylizedCharacter,
  ToonBox,
  ToonCylinder,
  ToonSphere,
} from './ToonPrimitives';

interface ZoneProps {
  friends: number;
}

export function DanceFloorScene({ friends }: ZoneProps) {
  const discoRef = useRef<THREE.Group>(null);
  const lightARef = useRef<THREE.PointLight>(null);
  const lightBRef = useRef<THREE.PointLight>(null);
  const eqRefs = useRef<Array<THREE.Mesh | null>>([]);

  const tiles = useMemo(() => {
    const list: Array<{ x: number; z: number; color: string }> = [];
    const palette = ['#ff006e', '#38e8ff', '#8338ec', '#ffbe0b'];
    for (let ix = -3; ix <= 3; ix++) {
      for (let iz = -2; iz <= 1; iz++) {
        const color = palette[Math.abs(ix * 3 + iz * 5) % palette.length];
        list.push({ x: ix * 0.95, z: iz * 0.95 - 0.6, color });
      }
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (discoRef.current) {
      discoRef.current.rotation.y = t * 0.85;
    }
    if (lightARef.current) {
      lightARef.current.position.x = Math.sin(t * 1.9) * 3.4;
      lightARef.current.position.z = Math.cos(t * 1.5) * 2.2 - 1.0;
    }
    if (lightBRef.current) {
      lightBRef.current.position.x = Math.cos(t * 2.1) * 3.4;
      lightBRef.current.position.z = Math.sin(t * 1.7) * 2.2 - 1.0;
    }
    eqRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      const scaleY = 0.4 + Math.abs(Math.sin(t * 5.5 + idx * 0.9)) * 1.4;
      bar.scale.y = scaleY;
      bar.position.y = 1.65 + (scaleY * 0.45) / 2;
    });
  });

  return (
    <group>
      <ambientLight intensity={0.32} color="#6c3483" />
      <pointLight ref={lightARef} position={[-2.5, 3.2, -1]} intensity={24} distance={13} color="#ff006e" />
      <pointLight ref={lightBRef} position={[2.5, 3.2, -1]} intensity={24} distance={13} color="#38e8ff" />
      <pointLight position={[0, 2.2, -2.5]} intensity={14} distance={10} color="#9b5de5" />

      <RoomShell
        width={10.5}
        height={4.2}
        depth={9.2}
        floorColor="#10081c"
        wallColor="#160a26"
        ceilingColor="#090412"
        gridColor="#2e174d"
      />

      {/* Glowing dance floor tiles */}
      {tiles.map((tile, i) => (
        <mesh key={i} position={[tile.x, 0.025, tile.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.82, 0.82]} />
          <meshBasicMaterial color={tile.color} transparent opacity={0.35} />
        </mesh>
      ))}

      {/* Spinning disco ball + light beams */}
      <group ref={discoRef} position={[0, 3.4, -1.6]}>
        <ToonCylinder args={[0.02, 0.02, 0.8, 6]} position={[0, 0.45, 0]} color="#444" />
        <mesh>
          <icosahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#ffffff" metalness={0.85} roughness={0.15} flatShading />
        </mesh>
        <mesh position={[-1.1, -1.3, 0]} rotation={[0, 0, -0.65]}>
          <coneGeometry args={[0.75, 3.2, 8, 1, true]} />
          <meshBasicMaterial color="#ff006e" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[1.1, -1.3, 0]} rotation={[0, 0, 0.65]}>
          <coneGeometry args={[0.75, 3.2, 8, 1, true]} />
          <meshBasicMaterial color="#38e8ff" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>

      {/* DJ Booth */}
      <group position={[0, 0, -3.5]}>
        <ToonBox args={[3.2, 1.15, 0.95]} position={[0, 0.58, 0]} color="#140c24" />
        <ToonBox args={[2.8, 0.14, 0.08]} position={[0, 0.85, 0.5]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={1.6} />
        <ToonBox args={[2.8, 0.1, 0.08]} position={[0, 0.42, 0.5]} color="#ff006e" emissive="#ff006e" emissiveIntensity={1.6} />
        {/* Turntables */}
        <ToonCylinder args={[0.24, 0.24, 0.06, 12]} position={[-0.65, 1.2, 0]} color="#222" />
        <ToonCylinder args={[0.24, 0.24, 0.06, 12]} position={[0.65, 1.2, 0]} color="#222" />
        {/* DJ silhouette */}
        <StylizedCharacter
          position={[0, 0.1, -0.55]}
          shirtColor="#100a1c"
          skinColor="#e0ac69"
          hairColor="#090712"
          bobSpeed={5.8}
          bobAmount={0.07}
        />
      </group>

      {/* Giant speaker stacks */}
      {[-3.1, 3.1].map((x, idx) => (
        <group key={x} position={[x, 0, -3.4]}>
          <ToonBox args={[1.1, 2.5, 0.9]} position={[0, 1.25, 0]} color="#120d1c" />
          <ToonCylinder
            args={[0.34, 0.34, 0.08, 12]}
            position={[0, 1.75, 0.47]}
            rotation={[Math.PI / 2, 0, 0]}
            color={idx === 0 ? '#ff006e' : '#38e8ff'}
            emissive={idx === 0 ? '#ff006e' : '#38e8ff'}
            emissiveIntensity={0.85}
          />
          <ToonCylinder
            args={[0.34, 0.34, 0.08, 12]}
            position={[0, 0.78, 0.47]}
            rotation={[Math.PI / 2, 0, 0]}
            color="#9b5de5"
            emissive="#9b5de5"
            emissiveIntensity={0.6}
          />
        </group>
      ))}

      {/* Animated equalizer bars on back wall */}
      {Array.from({ length: 7 }).map((_, i) => {
        const x = (i - 3) * 0.42;
        const color = i % 2 === 0 ? '#ff006e' : '#38e8ff';
        return (
          <mesh
            key={i}
            ref={(el) => {
              eqRefs.current[i] = el;
            }}
            position={[x, 2.0, -4.42]}
          >
            <boxGeometry args={[0.26, 0.45, 0.08]} />
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}

      {/* Neon side wall strips */}
      <ToonBox args={[0.08, 0.14, 7.2]} position={[-5.1, 2.7, -0.4]} color="#ff006e" emissive="#ff006e" emissiveIntensity={1.5} />
      <ToonBox args={[0.08, 0.14, 7.2]} position={[5.1, 2.7, -0.4]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={1.5} />

      {/* Background club crowd */}
      <StylizedCharacter position={[-2.9, 0, -1.8]} rotationY={0.4} shirtColor="#241638" skinColor="#2c1d42" hairColor="#0d0817" bobSpeed={4.8} bobAmount={0.09} phaseOffset={0.4} />
      <StylizedCharacter position={[2.8, 0, -1.9]} rotationY={-0.5} shirtColor="#1e1836" skinColor="#292145" hairColor="#0d0817" bobSpeed={5.1} bobAmount={0.1} phaseOffset={1.7} />

      {/* Player's friends dancing */}
      <FriendGroup
        count={friends}
        dancing
        spots={[
          { pos: [-1.4, 0, -1.1], rotY: 0.4 },
          { pos: [1.4, 0, -1.2], rotY: -0.4 },
          { pos: [-0.2, 0, -2.0], rotY: 0 },
          { pos: [-2.2, 0, -0.3], rotY: 0.7 },
          { pos: [2.2, 0, -0.4], rotY: -0.7 },
        ]}
      />
    </group>
  );
}

export function ClubBarScene({ friends }: ZoneProps) {
  const bottleColors = ['#ffbe0b', '#38e8ff', '#ff006e', '#35e08a', '#fb5607', '#9b5de5'];

  return (
    <group>
      <ambientLight intensity={0.42} color="#8c3b68" />
      <pointLight position={[0, 2.8, -1.8]} intensity={18} distance={11} color="#ffbe0b" />
      <pointLight position={[-2.8, 2.2, -0.5]} intensity={12} distance={9} color="#ff006e" />
      <pointLight position={[2.8, 2.2, -0.5]} intensity={12} distance={9} color="#38e8ff" />

      <RoomShell
        width={9.2}
        height={3.8}
        depth={7.8}
        floorColor="#1a0b14"
        wallColor="#240e1c"
        ceilingColor="#0e050b"
        gridColor="#3d192f"
      />

      {/* Long bar counter */}
      <group position={[0, 0, -1.8]}>
        <ToonBox args={[5.8, 1.08, 0.95]} position={[0, 0.54, 0]} color="#160a14" />
        <ToonBox args={[6.0, 0.1, 1.12]} position={[0, 1.12, 0]} color="#3a192e" />
        {/* Glowing neon under-strip */}
        <ToonBox args={[5.6, 0.09, 0.08]} position={[0, 1.02, 0.52]} color="#ff3e7f" emissive="#ff3e7f" emissiveIntensity={1.6} />
        <ToonBox args={[5.6, 0.07, 0.08]} position={[0, 0.16, 0.5]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={1.4} />
        {/* Glasses on bar */}
        <ToonCylinder args={[0.06, 0.045, 0.18, 8]} position={[-1.4, 1.26, 0.15]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={0.7} />
        <ToonCylinder args={[0.06, 0.045, 0.18, 8]} position={[1.1, 1.26, -0.05]} color="#ffbe0b" emissive="#ffbe0b" emissiveIntensity={0.7} />
      </group>

      {/* Bar stools */}
      {[-1.9, -0.65, 0.65, 1.9].map((x) => (
        <group key={x} position={[x, 0, -0.95]}>
          <ToonCylinder args={[0.04, 0.04, 0.72, 8]} position={[0, 0.36, 0]} color="#4a4e69" />
          <ToonCylinder args={[0.24, 0.24, 0.1, 12]} position={[0, 0.76, 0]} color="#ff006e" />
        </group>
      ))}

      {/* Back-lit bottle shelves */}
      {[1.55, 2.25].map((y, row) => (
        <group key={y} position={[0, y, -3.55]}>
          <ToonBox args={[4.8, 0.08, 0.36]} position={[0, 0, 0]} color="#120810" />
          <ToonBox args={[4.6, 0.06, 0.06]} position={[0, -0.06, 0.12]} color="#ffbe0b" emissive="#ffbe0b" emissiveIntensity={1.4} />
          {Array.from({ length: 10 }).map((_, i) => {
            const bx = -2.0 + i * 0.44;
            const color = bottleColors[(i + row * 2) % bottleColors.length];
            return (
              <ToonCylinder
                key={i}
                args={[0.055, 0.075, 0.38, 8]}
                position={[bx, 0.23, 0]}
                color={color}
                emissive={color}
                emissiveIntensity={0.65}
              />
            );
          })}
        </group>
      ))}

      {/* Neon bar sign frame */}
      <ToonBox args={[2.5, 0.62, 0.1]} position={[0, 3.05, -3.72]} color="#120810" />
      <ToonBox args={[2.25, 0.38, 0.12]} position={[0, 3.05, -3.7]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={1.35} />

      {/* Bartender */}
      <StylizedCharacter
        position={[0.2, 0, -2.75]}
        shirtColor="#111118"
        skinColor="#e0ac69"
        hairColor="#2b1b12"
        bobSpeed={1.8}
        bobAmount={0.02}
      />

      <FriendGroup
        count={Math.min(friends, 3)}
        spots={[
          { pos: [-2.8, 0, -1.0], rotY: 0.9 },
          { pos: [2.8, 0, -1.1], rotY: -0.9 },
          { pos: [1.3, 0, -0.1], rotY: -0.5 },
        ]}
      />
    </group>
  );
}

export function ClubRestroomScene() {
  return (
    <group>
      <ambientLight intensity={0.42} color="#5e60ce" />
      <pointLight position={[-1.5, 2.8, -1.2]} intensity={14} distance={9} color="#38e8ff" />
      <pointLight position={[1.8, 2.5, -1.0]} intensity={12} distance={9} color="#ff006e" />

      <RoomShell
        width={7.4}
        height={3.4}
        depth={6.8}
        floorColor="#161b29"
        wallColor="#1b182e"
        ceilingColor="#0c0e17"
        gridColor="#2e3552"
      />

      {/* Stall doors along back wall */}
      {[-2.0, -0.35, 1.3].map((x, idx) => (
        <group key={x} position={[x, 0, -2.9]}>
          <ToonBox args={[1.38, 2.25, 0.12]} position={[0, 1.22, 0]} color={idx === 1 ? '#2e2248' : '#25213d'} />
          <ToonBox args={[0.16, 0.06, 0.08]} position={[0.48, 1.15, 0.09]} color="#38e8ff" />
        </group>
      ))}

      {/* Side sink counter on right wall */}
      <group position={[2.8, 0, -0.9]} rotation={[0, -Math.PI / 2, 0]}>
        <ToonBox args={[2.2, 0.88, 0.68]} position={[0, 0.44, 0]} color="#141824" />
        <ToonBox args={[2.3, 0.08, 0.74]} position={[0, 0.92, 0]} color="#2b3247" />
        <ToonBox args={[1.9, 1.1, 0.08]} position={[0, 1.9, -0.32]} color="#56cfe1" emissive="#38e8ff" emissiveIntensity={0.45} />
        <ToonBox args={[1.95, 0.08, 0.1]} position={[0, 2.5, -0.3]} color="#ff006e" emissive="#ff006e" emissiveIntensity={1.6} />
      </group>

      {/* Wet floor yellow cone */}
      <ToonCylinder args={[0.06, 0.24, 0.56, 4]} position={[-0.4, 0.28, -1.3]} rotation={[0, Math.PI / 4, 0]} color="#ffbe0b" />

      {/* Neon wall strip on left */}
      <ToonBox args={[0.08, 1.8, 0.1]} position={[-3.52, 1.7, -1.4]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={1.5} />
    </group>
  );
}

export function ClubPatioScene({ friends }: ZoneProps) {
  return (
    <group>
      <ambientLight intensity={0.4} color="#5c7aa8" />
      <pointLight position={[-3.2, 2.0, -1.6]} intensity={14} distance={9} color="#ff006e" />
      <pointLight position={[2.2, 2.6, -1.2]} intensity={10} distance={9} color="#6fffe9" />

      <NightSkyBackdrop />

      <RoomShell
        width={9.6}
        height={4.0}
        wallHeight={2.2}
        depth={8.2}
        floorColor="#161d2e"
        wallColor="#1e2438"
        gridColor="#2b3652"
        openCeiling
      />

      {/* Club doorway glowing magenta on left wall */}
      <ToonBox args={[0.14, 2.1, 1.3]} position={[-4.68, 1.05, -1.8]} color="#ff006e" emissive="#ff006e" emissiveIntensity={1.1} />

      {/* String lights */}
      <StringLights y={3.1} z={-2.8} width={8.4} colors={['#6fffe9', '#ff3e7f', '#ffd166']} />

      {/* Lounge benches */}
      <group position={[0, 0, -2.5]}>
        <ToonBox args={[3.2, 0.48, 0.85]} position={[0, 0.24, 0]} color="#252e47" />
        <ToonBox args={[3.2, 0.52, 0.2]} position={[0, 0.68, -0.32]} color="#323e5e" />
      </group>

      {/* Low glowing cube table */}
      <ToonBox args={[0.85, 0.5, 0.85]} position={[0, 0.25, -1.2]} color="#6fffe9" emissive="#38e8ff" emissiveIntensity={0.65} />

      <PottedPlant position={[-3.4, 0, -3.1]} />
      <PottedPlant position={[3.5, 0, -3.0]} />

      <FriendGroup
        count={Math.min(friends, 4)}
        spots={[
          { pos: [-1.8, 0, -1.5], rotY: 0.7 },
          { pos: [1.9, 0, -1.4], rotY: -0.7 },
          { pos: [-0.8, 0, -2.0], rotY: 0.2 },
          { pos: [0.9, 0, -2.0], rotY: -0.2 },
        ]}
      />
    </group>
  );
}

export function FoodStandScene({ friends }: ZoneProps) {
  return (
    <group>
      <ambientLight intensity={0.44} color="#7d6b5d" />
      <pointLight position={[0, 2.7, -1.6]} intensity={20} distance={11} color="#ff9f1c" />
      <pointLight position={[2.8, 2.0, 0]} intensity={8} distance={8} color="#ff4d6d" />

      <NightSkyBackdrop />

      <RoomShell
        width={9.0}
        height={3.8}
        wallHeight={1.8}
        depth={8.0}
        floorColor="#262024"
        wallColor="#36241d"
        gridColor="#3d343a"
        openCeiling
      />

      {/* Food stand kiosk */}
      <group position={[0, 0, -2.5]}>
        {/* Base */}
        <ToonBox args={[3.6, 1.05, 1.5]} position={[0, 0.52, 0]} color="#8d2b24" />
        <ToonBox args={[3.8, 0.1, 1.65]} position={[0, 1.1, 0]} color="#f4a261" />
        {/* Support pillars */}
        <ToonBox args={[0.14, 1.6, 0.14]} position={[-1.65, 1.9, 0.62]} color="#2b1912" />
        <ToonBox args={[0.14, 1.6, 0.14]} position={[1.65, 1.9, 0.62]} color="#2b1912" />
        <ToonBox args={[0.14, 1.6, 0.14]} position={[-1.65, 1.9, -0.62]} color="#2b1912" />
        <ToonBox args={[0.14, 1.6, 0.14]} position={[1.65, 1.9, -0.62]} color="#2b1912" />
        {/* Striped awning */}
        {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((x, idx) => (
          <ToonBox
            key={x}
            args={[0.6, 0.18, 2.05]}
            position={[x, 2.75, 0.08]}
            rotation={[0.18, 0, 0]}
            color={idx % 2 === 0 ? '#e63946' : '#ffd166'}
          />
        ))}
        {/* Glowing menu board */}
        <ToonBox args={[2.1, 0.52, 0.1]} position={[0, 2.35, 0.72]} color="#ffbe0b" emissive="#ff9f1c" emissiveIntensity={1.2} />
        {/* Condiment bottles & snack boxes */}
        <ToonCylinder args={[0.045, 0.055, 0.24, 8]} position={[-1.1, 1.27, 0.45]} color="#e63946" />
        <ToonCylinder args={[0.045, 0.055, 0.24, 8]} position={[-0.9, 1.27, 0.45]} color="#ffbe0b" />
        <ToonBox args={[0.42, 0.12, 0.28]} position={[0.95, 1.21, 0.4]} color="#f8f9fa" />
        {/* Warm hanging bulbs */}
        {[-1.1, 0, 1.1].map((x) => (
          <ToonSphere key={x} args={[0.08, 8, 8]} position={[x, 2.52, 0.5]} color="#fff3b0" emissive="#ffd166" emissiveIntensity={1.6} />
        ))}
        {/* Vendor */}
        <StylizedCharacter
          position={[0, 0, -0.15]}
          shirtColor="#f8f9fa"
          skinColor="#d89b65"
          hairColor="#1f1612"
          bobSpeed={1.9}
          bobAmount={0.02}
        />
      </group>

      {/* High-top standing table */}
      <group position={[-2.4, 0, -0.7]}>
        <ToonCylinder args={[0.52, 0.52, 0.08, 12]} position={[0, 1.02, 0]} color="#6c4632" />
        <ToonCylinder args={[0.06, 0.12, 1.0, 8]} position={[0, 0.5, 0]} color="#1f1a18" />
        <ToonCylinder args={[0.055, 0.045, 0.16, 8]} position={[0.14, 1.14, 0]} color="#38e8ff" />
      </group>

      <PottedPlant position={[3.1, 0, -1.6]} />

      <FriendGroup
        count={Math.min(friends, 3)}
        spots={[
          { pos: [1.9, 0, -0.9], rotY: -0.7 },
          { pos: [-1.4, 0, -0.8], rotY: 0.6 },
          { pos: [0.4, 0, -0.6], rotY: -0.2 },
        ]}
      />
    </group>
  );
}
