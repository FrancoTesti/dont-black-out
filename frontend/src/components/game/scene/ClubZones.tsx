import { useRef } from 'react';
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
  type HairStyle,
} from './ToonPrimitives';

interface ZoneProps {
  friends: number;
}

const CROWD_MEMBERS: Array<{
  pos: [number, number, number];
  rotY: number;
  shirt: string;
  jacket?: string;
  pants: string;
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  handsUp?: boolean;
}> = [
  // Ground floor crowd (18 varied people!)
  { pos: [-4.5, 0, -4.5], rotY: 0.4, shirt: '#f8fafc', jacket: '#1e293b', pants: '#0f172a', skin: '#f1c27d', hair: '#1c1208', hairStyle: 'short', handsUp: true },
  { pos: [-2.6, 0, -4.9], rotY: 0.15, shirt: '#ec4899', pants: '#1e1b4b', skin: '#ffdbac', hair: '#6b3e26', hairStyle: 'long' },
  { pos: [2.2, 0, -5.0], rotY: -0.2, shirt: '#38bdf8', jacket: '#0f172a', pants: '#1e293b', skin: '#e0ac69', hair: '#111118', hairStyle: 'cap', handsUp: true },
  { pos: [4.6, 0, -4.3], rotY: -0.5, shirt: '#facc15', pants: '#334155', skin: '#c68642', hair: '#1f1612', hairStyle: 'curly' },
  { pos: [-5.4, 0, -2.1], rotY: 0.9, shirt: '#a855f7', pants: '#111827', skin: '#f1c27d', hair: '#3b2314', hairStyle: 'long' },
  { pos: [-3.4, 0, -2.8], rotY: 0.6, shirt: '#22c55e', jacket: '#18181b', pants: '#09090b', skin: '#d89b65', hair: '#111118', hairStyle: 'short' },
  { pos: [3.6, 0, -2.2], rotY: -0.7, shirt: '#fb7185', pants: '#1e293b', skin: '#ffdbac', hair: '#854d0e', hairStyle: 'long', handsUp: true },
  { pos: [5.5, 0, -1.5], rotY: -1.0, shirt: '#e2e8f0', jacket: '#312e81', pants: '#0f172a', skin: '#e0ac69', hair: '#18141e', hairStyle: 'short' },
  { pos: [-5.0, 0, 0.8], rotY: 1.1, shirt: '#f97316', pants: '#1f2937', skin: '#c68642', hair: '#1c1208', hairStyle: 'curly' },
  { pos: [-2.8, 0, 1.3], rotY: 0.5, shirt: '#06b6d4', pants: '#0f172a', skin: '#f1c27d', hair: '#2b1b12', hairStyle: 'cap' },
  { pos: [0.6, 0, 0.9], rotY: -0.1, shirt: '#ffffff', jacket: '#09090b', pants: '#18181b', skin: '#ffdbac', hair: '#451a03', hairStyle: 'short', handsUp: true },
  { pos: [3.2, 0, 1.6], rotY: -0.6, shirt: '#c084fc', pants: '#1e1b4b', skin: '#e0ac69', hair: '#111118', hairStyle: 'long' },
  { pos: [5.2, 0, 2.0], rotY: -1.1, shirt: '#ef4444', pants: '#111827', skin: '#d89b65', hair: '#231709', hairStyle: 'short' },
  { pos: [-4.2, 0, 3.6], rotY: 0.8, shirt: '#fde047', jacket: '#1e293b', pants: '#0f172a', skin: '#f1c27d', hair: '#713f12', hairStyle: 'long' },
  { pos: [4.4, 0, 3.8], rotY: -0.9, shirt: '#2dd4bf', pants: '#1e293b', skin: '#c68642', hair: '#09090b', hairStyle: 'curly' },
  { pos: [-1.6, 0, -3.6], rotY: 0.25, shirt: '#f472b6', pants: '#18181b', skin: '#ffdbac', hair: '#292524', hairStyle: 'long', handsUp: true },
  // 2nd floor VIP balcony silhouettes (on top of right balcony y = 3.6)
  { pos: [8.4, 3.6, -4.0], rotY: -Math.PI / 2, shirt: '#09090f', skin: '#141220', hair: '#05050a', pants: '#05050a', hairStyle: 'long', handsUp: true },
  { pos: [8.4, 3.6, -2.1], rotY: -Math.PI / 2, shirt: '#09090f', skin: '#141220', hair: '#05050a', pants: '#05050a', hairStyle: 'short', handsUp: true },
  { pos: [8.4, 3.6, -0.2], rotY: -Math.PI / 2, shirt: '#09090f', skin: '#141220', hair: '#05050a', pants: '#05050a', hairStyle: 'curly', handsUp: true },
  { pos: [8.4, 3.6, 1.7], rotY: -Math.PI / 2, shirt: '#09090f', skin: '#141220', hair: '#05050a', pants: '#05050a', hairStyle: 'long', handsUp: true },
];

export function DanceFloorScene({ friends }: ZoneProps) {
  const discoRef = useRef<THREE.Group>(null);
  const lightARef = useRef<THREE.PointLight>(null);
  const lightBRef = useRef<THREE.PointLight>(null);
  const eqRefs = useRef<Array<THREE.Mesh | null>>([]);
  const ledBarRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const vipWallRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (discoRef.current) {
      discoRef.current.rotation.y = t * 0.65;
    }
    if (lightARef.current) {
      lightARef.current.position.x = Math.sin(t * 1.4) * 6.5;
      lightARef.current.position.z = Math.cos(t * 1.1) * 5.0 - 1.5;
    }
    if (lightBRef.current) {
      lightBRef.current.position.x = Math.cos(t * 1.6) * 6.5;
      lightBRef.current.position.z = Math.sin(t * 1.3) * 5.0 - 1.5;
    }
    if (vipWallRef.current) {
      const hue = 0.56 + Math.sin(t * 0.45) * 0.14; // electric cyan-blue <-> violet-magenta
      vipWallRef.current.color.setHSL(hue, 0.95, 0.52);
    }
    // Animated RGB wave running along the curved LED ceiling tunnel
    ledBarRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const hue = (0.5 + idx * 0.025 + t * 0.18) % 1;
      mat.color.setHSL(hue, 1.0, 0.58);
    });
    eqRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      const scaleY = 0.45 + Math.abs(Math.sin(t * 5.2 + idx * 0.75)) * 1.6;
      bar.scale.y = scaleY;
      bar.position.y = 2.6 + (scaleY * 0.6) / 2;
    });
  });

  return (
    <group>
      {/* Dramatic blue/cyan/magenta mega-club lighting */}
      <ambientLight intensity={0.42} color="#3b82f6" />
      <pointLight ref={lightARef} position={[-5, 6.8, -2]} intensity={65} distance={24} color="#00e5ff" />
      <pointLight ref={lightBRef} position={[5, 6.8, -2]} intensity={55} distance={24} color="#2563eb" />
      <pointLight position={[0, 5.2, -7.2]} intensity={45} distance={18} color="#a855f7" />
      <pointLight position={[-8, 3.2, -1.5]} intensity={35} distance={14} color="#00e5ff" />
      <pointLight position={[0, 3.2, 7.5]} intensity={30} distance={14} color="#38bdf8" />

      {/* Giant 22 x 8.8 x 22 nightclub hall */}
      <RoomShell
        width={22}
        height={8.8}
        depth={22}
        floorColor="#090b14"
        wallColor="#0b1024"
        ceilingColor="#05060d"
        gridColor="#1d4ed8"
      />

      {/* Central suspended illuminated curved dome (from reference photos) */}
      <group position={[0, 7.4, -2.5]}>
        <mesh scale={[3.4, 0.7, 2.8]}>
          <sphereGeometry args={[1.2, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={0.45} side={THREE.DoubleSide} />
        </mesh>
        {/* Lighting truss ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
          <torusGeometry args={[3.9, 0.08, 8, 28]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Tensioned white triangular ceiling sails */}
      {[
        { pos: [-5.5, 8.1, -5.0], rot: [0.18, 0.4, -0.15] },
        { pos: [5.5, 8.1, -5.0], rot: [0.18, -0.4, 0.15] },
        { pos: [-6.0, 8.0, 2.5], rot: [-0.15, 0.9, -0.1] },
        { pos: [6.0, 8.0, 2.5], rot: [-0.15, -0.9, 0.1] },
        { pos: [0, 8.2, 5.2], rot: [-0.2, 0, 0] },
      ].map((sail, idx) => (
        <mesh key={idx} position={sail.pos as [number, number, number]} rotation={sail.rot as [number, number, number]}>
          <coneGeometry args={[3.8, 0.15, 3]} />
          <meshStandardMaterial color="#dbeafe" emissive="#1d4ed8" emissiveIntensity={0.28} roughness={0.6} />
        </mesh>
      ))}

      {/* Spinning disco ball + sweeping light beams */}
      <group ref={discoRef} position={[0, 5.9, -1.8]}>
        <mesh>
          <icosahedronGeometry args={[0.52, 1]} />
          <meshStandardMaterial color="#ffffff" metalness={0.9} roughness={0.1} flatShading />
        </mesh>
        <mesh position={[-2.2, -2.6, 0]} rotation={[0, 0, -0.68]}>
          <coneGeometry args={[1.4, 6.2, 10, 1, true]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.11} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[2.2, -2.6, 0]} rotation={[0, 0, 0.68]}>
          <coneGeometry args={[1.4, 6.2, 10, 1, true]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.11} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>

      {/* Curved RGB LED bar tunnel sweeping from ceiling down behind the DJ booth */}
      {Array.from({ length: 18 }).map((_, i) => {
        const z = 7.2 - i * 0.95;
        const progress = i / 17;
        const y = progress < 0.72 ? 8.3 - progress * 0.6 : 7.85 - (progress - 0.72) * 14.5;
        const zPos = progress < 0.72 ? z : -9.55;
        const width = progress < 0.72 ? 5.6 - progress * 0.8 : 5.0 - (progress - 0.72) * 2.2;
        return (
          <mesh key={i} position={[0, y, zPos]}>
            <boxGeometry args={[width, 0.11, 0.14]} />
            <meshBasicMaterial
              ref={(el) => {
                ledBarRefs.current[i] = el;
              }}
              color="#00e5ff"
            />
          </mesh>
        );
      })}

      {/* Stepped pyramid DJ stage in the back (no branding) */}
      <group position={[0, 0, -8.3]}>
        {[0, 1, 2, 3, 4].map((step) => {
          const w = 6.2 - step * 0.65;
          const d = 3.2 - step * 0.42;
          const y = step * 0.34 + 0.17;
          return (
            <group key={step}>
              <mesh position={[0, y, 0]}>
                <boxGeometry args={[w, 0.34, d]} />
                <meshStandardMaterial color="#0b0f1e" roughness={0.45} metalness={0.3} />
              </mesh>
              <mesh position={[0, y + 0.15, d / 2 + 0.02]}>
                <boxGeometry args={[w + 0.04, 0.06, 0.04]} />
                <meshBasicMaterial color={step % 2 === 0 ? '#00e5ff' : '#a855f7'} />
              </mesh>
            </group>
          );
        })}
        {/* Side accent LED wings */}
        {[-3.9, 3.9].map((x) =>
          [1.8, 2.5, 3.2].map((y) => (
            <mesh key={`${x}-${y}`} position={[x, y, -1.25]}>
              <boxGeometry args={[1.6, 0.08, 0.08]} />
              <meshBasicMaterial color="#00e5ff" />
            </mesh>
          )),
        )}
        {/* DJ decks & DJ */}
        <ToonBox args={[2.6, 0.42, 0.85]} position={[0, 1.92, 0.15]} color="#070a14" />
        <StylizedCharacter
          position={[0, 1.7, -0.38]}
          shirtColor="#111827"
          skinColor="#e0ac69"
          hairColor="#09090b"
          bobSpeed={5.8}
          bobAmount={0.07}
          handsUp
        />
      </group>

      {/* Animated equalizer bars above DJ */}
      {Array.from({ length: 11 }).map((_, i) => {
        const x = (i - 5) * 0.65;
        const color = i % 2 === 0 ? '#00e5ff' : '#a855f7';
        return (
          <mesh
            key={i}
            ref={(el) => {
              eqRefs.current[i] = el;
            }}
            position={[x, 3.2, -9.75]}
          >
            <boxGeometry args={[0.38, 0.6, 0.08]} />
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}

      {/* Giant speaker stacks */}
      {[-5.9, 5.9].map((x) => (
        <group key={x} position={[x, 0, -7.0]}>
          <mesh position={[0, 2.2, 0]}>
            <boxGeometry args={[1.35, 4.4, 1.4]} />
            <meshStandardMaterial color="#0b0f1c" roughness={0.6} />
          </mesh>
          <mesh position={[0, 3.2, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.06, 16]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>
          <mesh position={[0, 1.4, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.06, 16]} />
            <meshBasicMaterial color="#2563eb" />
          </mesh>
        </group>
      ))}

      {/* Right elevated 2nd-floor VIP balcony with backlit neon wall (from reference photos) */}
      <group position={[9.0, 0, -1.2]}>
        {/* Support structure */}
        <mesh position={[0, 1.8, 0]}>
          <boxGeometry args={[3.2, 3.6, 9.8]} />
          <meshStandardMaterial color="#0b1120" roughness={0.5} />
        </mesh>
        {/* Glowing green/cyan lower accent under balcony */}
        <mesh position={[-1.63, 2.2, 0]}>
          <boxGeometry args={[0.06, 0.35, 9.6]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        {/* Balcony glowing cyan edge */}
        <mesh position={[-1.64, 3.62, 0]}>
          <boxGeometry args={[0.1, 0.14, 9.9]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>
        {/* Railing */}
        <mesh position={[-1.55, 4.55, 0]}>
          <boxGeometry args={[0.06, 0.08, 9.8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Backlit color-shifting wall behind VIP crowd */}
        <mesh position={[1.55, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[9.8, 4.4]} />
          <meshBasicMaterial ref={vipWallRef} color="#00e5ff" />
        </mesh>
      </group>

      {/* Left long glowing cyan bar structure */}
      <group position={[-8.8, 0, -1.5]}>
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[3.2, 1.3, 7.8]} />
          <meshStandardMaterial color="#111827" roughness={0.4} />
        </mesh>
        <mesh position={[1.63, 1.18, 0]}>
          <boxGeometry args={[0.08, 0.14, 7.9]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>
        <mesh position={[0, 3.8, 0]}>
          <boxGeometry args={[3.2, 0.5, 8.0]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[1.62, 3.6, 0]}>
          <boxGeometry args={[0.08, 0.12, 8.0]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>
        {/* Green SALIDA sign */}
        <mesh position={[1.62, 3.2, 4.4]}>
          <boxGeometry args={[0.1, 0.34, 0.72]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
      </group>

      {/* Entrance glass-floor illuminated walkway (from reference photos) */}
      <group position={[0, 0.02, 7.2]}>
        {[-1.5, 0, 1.5].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.15, 5.2]} />
            <meshBasicMaterial color="#00e5ff" transparent opacity={0.28} />
          </mesh>
        ))}
        {/* Railing pillars */}
        <mesh position={[-2.8, 1.8, -2.3]}>
          <boxGeometry args={[0.45, 3.6, 0.45]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[2.8, 1.8, -2.3]}>
          <boxGeometry args={[0.45, 3.6, 0.45]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
      </group>

      {/* Huge diverse crowd (ground floor + VIP balcony) */}
      {CROWD_MEMBERS.map((person, idx) => (
        <StylizedCharacter
          key={idx}
          position={person.pos}
          rotationY={person.rotY}
          shirtColor={person.shirt}
          jacketColor={person.jacket}
          pantsColor={person.pants}
          skinColor={person.skin}
          hairColor={person.hair}
          hairStyle={person.hairStyle}
          bobSpeed={4.6 + (idx % 5) * 0.35}
          bobAmount={0.08}
          phaseOffset={idx * 0.7}
          handsUp={person.handsUp}
        />
      ))}

      {/* Player's friends dancing */}
      <FriendGroup
        count={friends}
        dancing
        spots={[
          { pos: [-1.4, 0, -1.6], rotY: 0.4 },
          { pos: [1.5, 0, -1.8], rotY: -0.4 },
          { pos: [-0.2, 0, -3.2], rotY: 0 },
          { pos: [-2.2, 0, 0.1], rotY: 0.7 },
          { pos: [2.2, 0, -0.2], rotY: -0.7 },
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
