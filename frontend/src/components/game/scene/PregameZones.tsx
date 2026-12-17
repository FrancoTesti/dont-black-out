import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  FriendGroup,
  NightSkyBackdrop,
  PottedPlant,
  RoomShell,
  StringLights,
  ToonBox,
  ToonCylinder,
  ToonSphere,
} from './ToonPrimitives';

interface ZoneProps {
  friends: number;
}

export function BedroomScene() {
  return (
    <group>
      <ambientLight intensity={0.48} color="#9d8ec7" />
      <pointLight position={[-1.4, 1.5, -2.0]} intensity={9} distance={7} color="#ffd166" />
      <pointLight position={[2.2, 1.8, -1.8]} intensity={7} distance={7} color="#38e8ff" />

      <RoomShell
        width={7.4}
        height={3.4}
        depth={6.8}
        floorColor="#36241f"
        wallColor="#1e1830"
        ceilingColor="#120d1f"
        gridColor="#4d352e"
      />

      {/* Bed against back-left wall */}
      <group position={[-1.9, 0, -2.0]}>
        <ToonBox args={[2.0, 0.36, 2.4]} position={[0, 0.18, 0]} color="#4a3022" />
        <ToonBox args={[1.88, 0.22, 2.28]} position={[0, 0.44, 0]} color="#e2e8f0" />
        {/* Blanket */}
        <ToonBox args={[1.92, 0.14, 1.45]} position={[0, 0.56, 0.42]} color="#3b2f63" />
        {/* Pillow */}
        <ToonBox args={[0.95, 0.16, 0.48]} position={[0, 0.6, -0.82]} color="#f8fafc" />
        {/* Headboard */}
        <ToonBox args={[2.08, 1.05, 0.14]} position={[0, 0.58, -1.24]} color="#332016" />
      </group>

      {/* Nightstand next to bed (holds lamp + DNI) */}
      <group position={[-0.35, 0, -2.65]}>
        <ToonBox args={[0.72, 0.62, 0.62]} position={[0, 0.31, 0]} color="#523526" />
        <ToonBox args={[0.18, 0.05, 0.05]} position={[0, 0.44, 0.33]} color="#ffd166" />
        <ToonCylinder args={[0.04, 0.05, 0.22, 8]} position={[-0.18, 0.72, -0.1]} color="#1e293b" />
        <ToonCylinder
          args={[0.1, 0.18, 0.2, 10]}
          position={[-0.18, 0.9, -0.1]}
          color="#ffd166"
          emissive="#ff9f1c"
          emissiveIntensity={1.1}
        />
      </group>

      {/* Desk & PC setup on right wall */}
      <group position={[2.25, 0, -1.8]} rotation={[0, -Math.PI / 2, 0]}>
        <ToonBox args={[2.0, 0.09, 0.85]} position={[0, 0.78, 0]} color="#252838" />
        <ToonBox args={[0.1, 0.76, 0.75]} position={[-0.88, 0.38, 0]} color="#151722" />
        <ToonBox args={[0.1, 0.76, 0.75]} position={[0.88, 0.38, 0]} color="#151722" />
        {/* Monitor */}
        <ToonBox args={[0.92, 0.52, 0.06]} position={[0, 1.24, -0.22]} color="#0f111a" />
        <mesh position={[0, 1.24, -0.185]}>
          <planeGeometry args={[0.82, 0.42]} />
          <meshBasicMaterial color="#38e8ff" />
        </mesh>
        <ToonBox args={[0.14, 0.22, 0.08]} position={[0, 0.92, -0.22]} color="#1e293b" />
        {/* Keyboard */}
        <ToonBox args={[0.48, 0.03, 0.18]} position={[0, 0.84, 0.14]} color="#111827" emissive="#a855f7" emissiveIntensity={0.45} />
      </group>

      {/* Wardrobe */}
      <ToonBox args={[1.35, 2.35, 0.75]} position={[2.45, 1.18, 1.85]} color="#3a2820" />
      <ToonBox args={[0.04, 2.1, 0.04]} position={[2.45, 1.18, 1.46]} color="#090712" outline={false} />

      {/* Wall poster */}
      <ToonBox args={[1.05, 1.35, 0.05]} position={[-1.9, 1.95, -3.32]} color="#ff3e7f" />
      <ToonBox args={[0.82, 1.1, 0.06]} position={[-1.9, 1.95, -3.3]} color="#0f172a" />

      {/* Rug */}
      <ToonBox args={[2.6, 0.03, 1.8]} position={[0.2, 0.02, 0.6]} color="#4c1d95" />
    </group>
  );
}

export function LivingRoomScene({ friends }: ZoneProps) {
  const tvMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!tvMatRef.current) return;
    const t = clock.getElapsedTime();
    const hue = (0.58 + Math.sin(t * 0.8) * 0.14 + 1) % 1;
    tvMatRef.current.color.setHSL(hue, 0.85, 0.58);
  });

  return (
    <group>
      <ambientLight intensity={0.45} color="#b79ced" />
      <pointLight position={[0, 3.1, 0.5]} intensity={14} distance={11} color="#ffbe76" />
      <pointLight position={[-2.6, 2.0, -2.2]} intensity={8} distance={8} color="#ff3e7f" />
      <pointLight position={[2.2, 1.9, -2.4]} intensity={9} distance={7} color="#38e8ff" />

      <RoomShell
        width={9}
        height={3.6}
        depth={8}
        floorColor="#3b2648"
        wallColor="#241638"
        ceilingColor="#130b20"
        gridColor="#4d3360"
      />

      {/* Rug */}
      <ToonBox args={[3.8, 0.04, 2.4]} position={[0, 0.03, -0.5]} color="#6c2d5c" />

      {/* Main couch facing the player/table */}
      <group position={[-0.9, 0, -2.6]}>
        <ToonBox args={[2.8, 0.5, 0.95]} position={[0, 0.28, 0]} color="#4f378b" />
        <ToonBox args={[2.8, 0.72, 0.24]} position={[0, 0.78, -0.36]} color="#5e43a3" />
        <ToonBox args={[0.26, 0.65, 0.95]} position={[-1.28, 0.45, 0]} color="#3e2a6e" />
        <ToonBox args={[0.26, 0.65, 0.95]} position={[1.28, 0.45, 0]} color="#3e2a6e" />
        {/* Cushions */}
        <ToonBox args={[0.5, 0.32, 0.14]} position={[-0.7, 0.72, -0.16]} rotation={[0, 0.15, 0.1]} color="#ff3e7f" />
        <ToonBox args={[0.5, 0.32, 0.14]} position={[0.7, 0.72, -0.16]} rotation={[0, -0.15, -0.1]} color="#ffd166" />
      </group>

      {/* Coffee table with drinks & pizza box */}
      <group position={[-0.4, 0, -0.9]}>
        <ToonBox args={[1.9, 0.1, 0.95]} position={[0, 0.46, 0]} color="#7f4f24" />
        <ToonBox args={[0.1, 0.44, 0.1]} position={[-0.82, 0.22, -0.36]} color="#3d2511" />
        <ToonBox args={[0.1, 0.44, 0.1]} position={[0.82, 0.22, -0.36]} color="#3d2511" />
        <ToonBox args={[0.1, 0.44, 0.1]} position={[-0.82, 0.22, 0.36]} color="#3d2511" />
        <ToonBox args={[0.1, 0.44, 0.1]} position={[0.82, 0.22, 0.36]} color="#3d2511" />
        {/* Pizza box */}
        <ToonBox args={[0.58, 0.08, 0.58]} position={[-0.38, 0.55, 0.02]} rotation={[0, 0.18, 0]} color="#f4a261" />
        {/* Cups & bottle */}
        <ToonCylinder args={[0.06, 0.045, 0.16, 8]} position={[0.25, 0.59, 0.18]} color="#ff3e7f" />
        <ToonCylinder args={[0.06, 0.045, 0.16, 8]} position={[0.45, 0.59, -0.12]} color="#38e8ff" />
        <ToonCylinder args={[0.055, 0.065, 0.34, 8]} position={[0.64, 0.68, 0.1]} color="#2b9348" />
        <ToonCylinder args={[0.055, 0.065, 0.32, 8]} position={[0.12, 0.67, -0.22]} color="#3a1f0d" />
      </group>

      {/* TV & speakers on right-back wall */}
      <group position={[2.2, 0, -2.9]} rotation={[0, -0.42, 0]}>
        <ToonBox args={[1.9, 0.58, 0.55]} position={[0, 0.29, 0]} color="#1b1629" />
        <ToonBox args={[1.65, 0.96, 0.1]} position={[0, 1.12, 0]} color="#0d0a14" />
        <mesh position={[0, 1.12, 0.06]}>
          <planeGeometry args={[1.48, 0.8]} />
          <meshBasicMaterial ref={tvMatRef} color="#38e8ff" />
        </mesh>
        {/* Side speakers */}
        <ToonBox args={[0.42, 1.15, 0.42]} position={[-1.22, 0.58, 0.05]} color="#181424" />
        <ToonCylinder args={[0.13, 0.13, 0.04, 12]} position={[-1.22, 0.82, 0.27]} rotation={[Math.PI / 2, 0, 0]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={0.6} />
        <ToonBox args={[0.42, 1.15, 0.42]} position={[1.22, 0.58, 0.05]} color="#181424" />
        <ToonCylinder args={[0.13, 0.13, 0.04, 12]} position={[1.22, 0.82, 0.27]} rotation={[Math.PI / 2, 0, 0]} color="#ff3e7f" emissive="#ff3e7f" emissiveIntensity={0.6} />
      </group>

      {/* Standing warm lamp */}
      <group position={[-3.3, 0, -2.7]}>
        <ToonCylinder args={[0.22, 0.25, 0.08, 10]} position={[0, 0.04, 0]} color="#1c1829" />
        <ToonCylinder args={[0.04, 0.04, 1.9, 8]} position={[0, 1.0, 0]} color="#2f2a42" />
        <ToonCylinder args={[0.24, 0.4, 0.46, 10]} position={[0, 2.05, 0]} color="#ffd166" emissive="#ff9f1c" emissiveIntensity={0.95} />
      </group>

      {/* Comic poster on back wall */}
      <ToonBox args={[1.2, 1.55, 0.06]} position={[-0.9, 2.1, -3.86]} color="#ff3e7f" />
      <ToonBox args={[0.92, 1.25, 0.07]} position={[-0.9, 2.1, -3.84]} color="#1b1230" />
      <ToonSphere args={[0.28, 10, 10]} position={[-0.9, 2.18, -3.76]} color="#ffd166" emissive="#ff9f1c" emissiveIntensity={0.7} />

      <StringLights y={3.15} z={-3.6} width={7.2} />
      <PottedPlant position={[-3.5, 0, -0.4]} />

      <FriendGroup
        count={friends}
        spots={[
          { pos: [-2.1, 0, -1.0], rotY: 0.9 },
          { pos: [1.5, 0, -1.1], rotY: -0.7 },
          { pos: [0.3, 0, -2.0], rotY: -0.1 },
          { pos: [-1.4, 0, -0.1], rotY: 0.5 },
          { pos: [2.6, 0, -0.1], rotY: -1.1 },
        ]}
      />
    </group>
  );
}

export function KitchenScene({ friends }: ZoneProps) {
  return (
    <group>
      <ambientLight intensity={0.55} color="#a8dadc" />
      <pointLight position={[0, 3.1, -0.5]} intensity={16} distance={11} color="#fff1d0" />
      <pointLight position={[-2.2, 1.8, -1.5]} intensity={8} distance={7} color="#38e8ff" />

      <RoomShell
        width={8.2}
        height={3.5}
        depth={7.6}
        floorColor="#1e353f"
        wallColor="#172a33"
        ceilingColor="#0e1b22"
        gridColor="#365c6b"
      />

      {/* Tall fridge */}
      <group position={[-2.5, 0, -2.9]}>
        <ToonBox args={[1.15, 2.35, 0.95]} position={[0, 1.18, 0]} color="#dce8ee" />
        <ToonBox args={[1.17, 0.04, 0.97]} position={[0, 1.62, 0]} color="#090712" outline={false} />
        <ToonBox args={[0.06, 0.5, 0.08]} position={[0.42, 1.92, 0.5]} color="#4a5d68" />
        <ToonBox args={[0.06, 0.65, 0.08]} position={[0.42, 1.1, 0.5]} color="#4a5d68" />
        {/* Colorful magnets */}
        <ToonBox args={[0.16, 0.16, 0.03]} position={[-0.22, 1.95, 0.49]} color="#ff3e7f" />
        <ToonBox args={[0.2, 0.14, 0.03]} position={[0.05, 1.82, 0.49]} color="#ffd166" />
        <ToonBox args={[0.14, 0.18, 0.03]} position={[-0.18, 1.25, 0.49]} color="#35e08a" />
      </group>

      {/* Main counter */}
      <group position={[0.6, 0, -3.0]}>
        <ToonBox args={[4.4, 0.95, 0.9]} position={[0, 0.48, 0]} color="#284b59" />
        <ToonBox args={[4.5, 0.09, 0.98]} position={[0, 0.99, 0]} color="#e5ecef" />
        {/* Sink basin */}
        <ToonBox args={[0.9, 0.06, 0.58]} position={[0, 1.03, 0.02]} color="#7c98a6" />
        {/* Faucet */}
        <ToonCylinder args={[0.035, 0.035, 0.36, 8]} position={[0, 1.2, -0.3]} color="#b9cdd6" />
        <ToonBox args={[0.07, 0.06, 0.24]} position={[0, 1.38, -0.2]} color="#b9cdd6" />
        {/* Bottles, snacks & ice bucket */}
        <ToonCylinder args={[0.14, 0.11, 0.24, 10]} position={[-1.4, 1.16, 0.06]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={0.3} />
        <ToonCylinder args={[0.06, 0.07, 0.36, 8]} position={[-1.02, 1.22, -0.05]} color="#2b9348" />
        <ToonCylinder args={[0.06, 0.07, 0.34, 8]} position={[-0.78, 1.21, 0.1]} color="#d62828" />
        <ToonCylinder args={[0.16, 0.1, 0.14, 10]} position={[1.15, 1.11, 0.08]} color="#ffd166" />
        <ToonCylinder args={[0.06, 0.05, 0.18, 8]} position={[1.55, 1.13, -0.04]} color="#ff3e7f" />
        <ToonCylinder args={[0.06, 0.05, 0.18, 8]} position={[1.76, 1.13, 0.12]} color="#38e8ff" />
      </group>

      {/* Upper cabinets */}
      <ToonBox args={[4.2, 0.85, 0.5]} position={[0.6, 2.35, -3.25]} color="#1f3b47" />
      <ToonBox args={[1.2, 0.06, 0.22]} position={[0.6, 1.9, -3.1]} color="#ffd166" emissive="#ffd166" emissiveIntensity={1.0} />

      {/* Center kitchen island */}
      <group position={[0.1, 0, -0.8]}>
        <ToonBox args={[2.1, 0.9, 0.95]} position={[0, 0.45, 0]} color="#325b6b" />
        <ToonBox args={[2.22, 0.08, 1.06]} position={[0, 0.94, 0]} color="#b07d62" />
        <ToonCylinder args={[0.07, 0.08, 0.3, 8]} position={[-0.35, 1.13, 0]} color="#38e8ff" />
        <ToonCylinder args={[0.06, 0.045, 0.16, 8]} position={[0.05, 1.06, 0.14]} color="#ff3e7f" />
        <ToonCylinder args={[0.06, 0.045, 0.16, 8]} position={[0.28, 1.06, -0.1]} color="#35e08a" />
      </group>

      {/* Hanging pendant lamp */}
      <ToonCylinder args={[0.025, 0.025, 1.0, 6]} position={[0.1, 3.0, -0.8]} color="#111" />
      <ToonCylinder args={[0.16, 0.38, 0.28, 10]} position={[0.1, 2.42, -0.8]} color="#ffd166" emissive="#ffb703" emissiveIntensity={1.1} />

      <FriendGroup
        count={Math.min(friends, 3)}
        spots={[
          { pos: [-1.7, 0, -1.2], rotY: 0.7 },
          { pos: [1.9, 0, -1.3], rotY: -0.6 },
          { pos: [0.6, 0, -2.0], rotY: 0 },
        ]}
      />
    </group>
  );
}

export function PregameRestroomScene() {
  return (
    <group>
      <ambientLight intensity={0.6} color="#cfe8ff" />
      <pointLight position={[0, 2.8, -0.5]} intensity={14} distance={9} color="#e0f4ff" />

      <RoomShell
        width={6.2}
        height={3.3}
        depth={6.2}
        floorColor="#2a3a4a"
        wallColor="#1e2d3b"
        ceilingColor="#121c26"
        gridColor="#456078"
      />

      {/* Vanity & sink */}
      <group position={[0, 0, -2.5]}>
        <ToonBox args={[1.9, 0.9, 0.72]} position={[0, 0.45, 0]} color="#4a647c" />
        <ToonBox args={[2.0, 0.09, 0.78]} position={[0, 0.94, 0]} color="#eef6fb" />
        <ToonBox args={[0.76, 0.08, 0.48]} position={[0, 0.99, 0.03]} color="#b8d4e8" />
        <ToonCylinder args={[0.035, 0.035, 0.28, 8]} position={[0, 1.13, -0.24]} color="#d7e8f4" />
        {/* Soap bottle */}
        <ToonCylinder args={[0.05, 0.06, 0.2, 8]} position={[0.58, 1.09, -0.05]} color="#35e08a" />
      </group>

      {/* Glowing mirror */}
      <group position={[0, 1.98, -2.96]}>
        <ToonBox args={[1.65, 1.22, 0.08]} position={[0, 0, 0]} color="#101820" />
        <ToonBox args={[1.45, 1.02, 0.09]} position={[0, 0, 0.01]} color="#8ecae6" emissive="#56cfe1" emissiveIntensity={0.35} />
        {/* Mirror light bar */}
        <ToonBox args={[1.4, 0.1, 0.14]} position={[0, 0.74, 0.08]} color="#ffffff" emissive="#dff7ff" emissiveIntensity={1.4} />
      </group>

      {/* Towel on left wall */}
      <ToonBox args={[0.06, 0.06, 0.72]} position={[-2.92, 1.5, -1.3]} color="#cbd8e2" />
      <ToonBox args={[0.09, 0.68, 0.48]} position={[-2.86, 1.18, -1.3]} color="#ff3e7f" />

      {/* Toilet on right */}
      <group position={[1.9, 0, -2.35]}>
        <ToonBox args={[0.58, 0.92, 0.28]} position={[0, 0.46, -0.24]} color="#eef6fb" />
        <ToonCylinder args={[0.26, 0.22, 0.44, 10]} position={[0, 0.22, 0.1]} color="#eef6fb" />
        <ToonBox args={[0.5, 0.06, 0.54]} position={[0, 0.46, 0.1]} color="#dceaf2" />
      </group>

      <PottedPlant position={[-2.2, 0, -2.3]} />
    </group>
  );
}

export function PregamePatioScene({ friends }: ZoneProps) {
  return (
    <group>
      <ambientLight intensity={0.42} color="#6d8cb8" />
      <pointLight position={[0, 2.9, -1.5]} intensity={10} distance={10} color="#ffd166" />
      <pointLight position={[2.8, 2.4, 0.5]} intensity={6} distance={9} color="#52b788" />

      <NightSkyBackdrop />

      <RoomShell
        width={9.2}
        height={3.8}
        wallHeight={2.0}
        depth={8.2}
        floorColor="#3a2b24"
        wallColor="#4d3228"
        gridColor="#594238"
        openCeiling
      />

      {/* Distant city skyline */}
      <ToonBox args={[1.4, 3.8, 0.8]} position={[-3.4, 2.2, -5.8]} color="#101829" />
      <ToonBox args={[1.8, 5.0, 0.8]} position={[-1.4, 2.8, -6.2]} color="#0d1424" />
      <ToonBox args={[1.3, 3.4, 0.8]} position={[0.8, 2.0, -5.9]} color="#131c30" />
      <ToonBox args={[1.7, 4.4, 0.8]} position={[2.9, 2.5, -6.1]} color="#0e1526" />
      {/* Tiny lit windows */}
      <ToonBox args={[0.2, 0.25, 0.06]} position={[-1.7, 3.4, -5.76]} color="#ffd166" emissive="#ffd166" emissiveIntensity={1.2} outline={false} />
      <ToonBox args={[0.2, 0.25, 0.06]} position={[-1.1, 2.9, -5.76]} color="#38e8ff" emissive="#38e8ff" emissiveIntensity={1.0} outline={false} />
      <ToonBox args={[0.2, 0.25, 0.06]} position={[2.6, 3.2, -5.66]} color="#ffd166" emissive="#ffd166" emissiveIntensity={1.2} outline={false} />

      {/* String lights posts */}
      <ToonCylinder args={[0.05, 0.05, 3.3, 6]} position={[-4.2, 1.65, -3.4]} color="#1a1412" />
      <ToonCylinder args={[0.05, 0.05, 3.3, 6]} position={[4.2, 1.65, -3.4]} color="#1a1412" />
      <StringLights y={3.25} z={-3.4} width={8.4} colors={['#ffd166', '#ffe599', '#ff9f1c']} />

      {/* Patio table & chairs */}
      <group position={[0, 0, -1.6]}>
        <ToonCylinder args={[0.68, 0.68, 0.08, 12]} position={[0, 0.78, 0]} color="#6c4632" />
        <ToonCylinder args={[0.08, 0.14, 0.76, 8]} position={[0, 0.38, 0]} color="#2b211c" />
        <ToonCylinder args={[0.06, 0.05, 0.18, 8]} position={[-0.2, 0.91, 0.1]} color="#38e8ff" />
        <ToonCylinder args={[0.06, 0.05, 0.18, 8]} position={[0.22, 0.91, -0.08]} color="#35e08a" />

        {/* Left chair */}
        <ToonBox args={[0.56, 0.08, 0.56]} position={[-1.1, 0.48, 0]} color="#40916c" />
        <ToonBox args={[0.08, 0.56, 0.56]} position={[-1.34, 0.76, 0]} color="#2d6a4f" />
        <ToonBox args={[0.46, 0.46, 0.46]} position={[-1.1, 0.23, 0]} color="#1b4332" />

        {/* Right chair */}
        <ToonBox args={[0.56, 0.08, 0.56]} position={[1.1, 0.48, 0]} color="#40916c" />
        <ToonBox args={[0.08, 0.56, 0.56]} position={[1.34, 0.76, 0]} color="#2d6a4f" />
        <ToonBox args={[0.46, 0.46, 0.46]} position={[1.1, 0.23, 0]} color="#1b4332" />
      </group>

      <PottedPlant position={[-3.4, 0, -2.8]} />
      <PottedPlant position={[3.3, 0, -2.9]} />
      <PottedPlant position={[-3.6, 0, -0.5]} />

      <FriendGroup
        count={Math.min(friends, 4)}
        spots={[
          { pos: [-2.1, 0, -1.7], rotY: 0.8 },
          { pos: [2.1, 0, -1.5], rotY: -0.9 },
          { pos: [-0.9, 0, -2.7], rotY: 0.3 },
          { pos: [1.0, 0, -2.8], rotY: -0.4 },
        ]}
      />
    </group>
  );
}
