import { DrinkCluster } from './DrinkProps';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  NightSkyBackdrop,
  StylizedCharacter,
  ToonBox,
  ToonCylinder,
  ToonSphere,
} from './ToonPrimitives';

function PassingStreetScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.z += delta * 22;
    if (groupRef.current.position.z > 14) {
      groupRef.current.position.z -= 14;
    }
  });

  const lampColors = ['#ffd166', '#38e8ff', '#ff006e', '#a855f7'];

  return (
    <group ref={groupRef}>
      {Array.from({ length: 12 }).map((_, i) => {
        const z = -26 + i * 3.5;
        const cLeft = lampColors[i % lampColors.length];
        const cRight = lampColors[(i + 2) % lampColors.length];
        return (
          <group key={i}>
            {/* Streetlight streaks outside windows */}
            <mesh position={[-3.4, 1.85, z]}>
              <boxGeometry args={[0.2, 0.3, 1.5]} />
              <meshBasicMaterial color={cLeft} />
            </mesh>
            <mesh position={[3.4, 1.85, z]}>
              <boxGeometry args={[0.2, 0.3, 1.5]} />
              <meshBasicMaterial color={cRight} />
            </mesh>
            {/* Dark passing city building silhouettes */}
            <mesh position={[-5.5, 2.2, z]}>
              <boxGeometry args={[1.6, 4.8, 2.4]} />
              <meshBasicMaterial color="#0b1022" />
            </mesh>
            <mesh position={[5.5, 2.5, z]}>
              <boxGeometry args={[1.6, 5.4, 2.4]} />
              <meshBasicMaterial color="#0d1328" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function CombiScene() {
  const ledStripRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!ledStripRef.current) return;
    const t = clock.getElapsedTime();
    const hue = (0.56 + Math.sin(t * 0.7) * 0.16 + 1) % 1;
    ledStripRef.current.color.setHSL(hue, 0.95, 0.58);
  });

  return (
    <group>
      <ambientLight intensity={0.46} color="#60a5fa" />
      <pointLight position={[0, 2.1, -0.5]} intensity={12} distance={10} color="#38e8ff" />
      <pointLight position={[0, 2.0, 2.0]} intensity={10} distance={9} color="#c084fc" />

      {/* City lights rushing past outside the windows */}
      <PassingStreetScene />

      {/* Van floor with anti-slip center runner */}
      <ToonBox args={[2.95, 0.18, 8.6]} position={[0, -0.09, 0]} color="#171f2e" />
      <ToonBox args={[1.05, 0.02, 7.6]} position={[0, 0.01, 0.2]} color="#253147" outline={false} />

      {/* Van roof + glowing RGB party LED ceiling rails */}
      <ToonBox args={[2.95, 0.18, 8.6]} position={[0, 2.42, 0]} color="#0f1522" />
      <mesh position={[-0.65, 2.31, 0]}>
        <boxGeometry args={[0.07, 0.05, 7.2]} />
        <meshBasicMaterial ref={ledStripRef} color="#38e8ff" />
      </mesh>
      <mesh position={[0.65, 2.31, 0]}>
        <boxGeometry args={[0.07, 0.05, 7.2]} />
        <meshBasicMaterial color="#ec4899" />
      </mesh>

      {/* Overhead metal grab handrails so you can stand up in the combi */}
      <ToonCylinder
        args={[0.025, 0.025, 6.8, 8]}
        position={[-0.45, 2.16, 0.2]}
        rotation={[Math.PI / 2, 0, 0]}
        color="#94a3b8"
      />
      <ToonCylinder
        args={[0.025, 0.025, 6.8, 8]}
        position={[0.45, 2.16, 0.2]}
        rotation={[Math.PI / 2, 0, 0]}
        color="#94a3b8"
      />

      {/* Lower side walls + window pillars (leaving open glass bands y = 1.05..2.05) */}
      <ToonBox args={[0.14, 1.02, 8.6]} position={[-1.42, 0.51, 0]} color="#1e293b" />
      <ToonBox args={[0.14, 0.36, 8.6]} position={[-1.42, 2.18, 0]} color="#1e293b" />
      <ToonBox args={[0.14, 1.02, 8.6]} position={[1.42, 0.51, 0]} color="#1e293b" />
      <ToonBox args={[0.14, 0.36, 8.6]} position={[1.42, 2.18, 0]} color="#1e293b" />

      {/* Tinted glass windows */}
      <mesh position={[-1.4, 1.52, 0]}>
        <boxGeometry args={[0.03, 0.98, 8.2]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.16} />
      </mesh>
      <mesh position={[1.4, 1.52, 0]}>
        <boxGeometry args={[0.03, 0.98, 8.2]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.16} />
      </mesh>

      {/* Window pillars */}
      {[-3.4, -1.6, 0.2, 2.0, 3.8].map((z) => (
        <group key={z}>
          <ToonBox args={[0.14, 1.05, 0.16]} position={[-1.41, 1.52, z]} color="#0f172a" />
          <ToonBox args={[0.14, 1.05, 0.16]} position={[1.41, 1.52, z]} color="#0f172a" />
        </group>
      ))}

      {/* Back wall */}
      <ToonBox args={[2.95, 2.42, 0.16]} position={[0, 1.21, 4.25]} color="#151d2c" />

      {/* Front dashboard, windshield & driver */}
      <group position={[0, 0, -3.55]}>
        <ToonBox args={[2.8, 0.92, 0.9]} position={[0, 0.46, 0]} color="#0f172a" />
        {/* Glowing GPS & speedometer */}
        <ToonBox
          args={[0.42, 0.24, 0.05]}
          position={[0.1, 1.02, 0.35]}
          color="#38e8ff"
          emissive="#38e8ff"
          emissiveIntensity={0.9}
        />
        {/* Steering wheel */}
        <ToonCylinder
          args={[0.2, 0.2, 0.05, 12]}
          position={[-0.68, 1.02, 0.42]}
          rotation={[0.9, 0, 0]}
          color="#1e293b"
        />
        {/* Driver sitting up front */}
        <StylizedCharacter
          position={[-0.68, -0.15, -0.05]}
          rotationY={Math.PI}
          shirtColor="#1e293b"
          skinColor="#d89b65"
          hairColor="#111118"
          hairStyle="cap"
          bobSpeed={2.2}
          bobAmount={0.015}
        />
      </group>

      {/* Left passenger seats */}
      {[-1.7, -0.35, 1.35, 2.75].map((z) => (
        <group key={`seat-l-${z}`} position={[-0.95, 0, z]}>
          <ToonBox args={[0.68, 0.44, 0.62]} position={[0, 0.26, 0]} color="#1d4ed8" />
          <ToonBox args={[0.68, 0.62, 0.14]} position={[0, 0.72, 0.24]} color="#1e40af" />
        </group>
      ))}

      {/* Right passenger seats + portable drink cooler table in the middle */}
      {[-1.6, -0.3, 2.8].map((z) => (
        <group key={`seat-r-${z}`} position={[0.95, 0, z]}>
          <ToonBox args={[0.68, 0.44, 0.62]} position={[0, 0.26, 0]} color="#1d4ed8" />
          <ToonBox args={[0.68, 0.62, 0.14]} position={[0, 0.72, 0.24]} color="#1e40af" />
        </group>
      ))}

      {/* Combi Cooler / Heladerita table for mixing & grabbing drinks + Bluetooth speaker */}
      <group position={[0.95, 0, 1.25]}>
        <ToonBox args={[0.72, 0.78, 1.35]} position={[0, 0.39, 0]} color="#e11d48" />
        <ToonBox args={[0.76, 0.1, 1.4]} position={[0, 0.82, 0]} color="#f8fafc" />
        <DrinkCluster position={[-0.1, 0.87, 0.2]} rotation={[0, Math.PI / 2, 0]} scale={0.9} />
        {/* Pulsing Bluetooth speaker */}
        <ToonBox
          args={[0.26, 0.18, 0.18]}
          position={[0.05, 0.96, -0.46]}
          color="#111827"
          emissive="#38e8ff"
          emissiveIntensity={0.6}
        />
      </group>
    </group>
  );
}

export function ClubEntranceScene() {
  return (
    <group>
      <ambientLight intensity={0.42} color="#4f6d9e" />
      <pointLight position={[0, 5.2, -5.2]} intensity={42} distance={20} color="#38e8ff" />
      <pointLight position={[-3.5, 4.2, -5.0]} intensity={25} distance={15} color="#a855f7" />
      <pointLight position={[3.5, 4.2, -5.0]} intensity={25} distance={15} color="#ec4899" />
      <pointLight position={[-4.5, 3.8, 3.8]} intensity={18} distance={14} color="#ffd166" />

      <NightSkyBackdrop />

      {/* Street asphalt & wide concrete sidewalk */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[20, 0.2, 20]} />
        <meshStandardMaterial color="#141821" roughness={0.78} />
      </mesh>
      {/* Sidewalk slab in front of the club */}
      <ToonBox args={[19.6, 0.12, 10.5]} position={[0, 0.04, -3.6]} color="#262c3a" outline={false} />
      {/* Yellow road lane dashes */}
      {[-6, -2, 2, 6].map((x) => (
        <ToonBox
          key={x}
          args={[1.8, 0.03, 0.18]}
          position={[x, 0.01, 5.2]}
          color="#facc15"
          outline={false}
        />
      ))}

      {/* Parked white Combi van where the player just stepped out */}
      <group position={[-6.1, 0, 5.2]}>
        <ToonBox args={[2.5, 2.25, 4.7]} position={[0, 1.32, 0]} color="#e2e8f0" />
        <ToonBox args={[2.54, 0.65, 4.5]} position={[0, 1.72, 0]} color="#0f172a" />
        {/* Open sliding door cavity facing the player */}
        <ToonBox args={[0.12, 1.55, 1.25]} position={[1.24, 1.1, -0.2]} color="#1e293b" />
        {/* Wheels */}
        {[
          [-1.2, -1.5],
          [1.2, -1.5],
          [-1.2, 1.5],
          [1.2, 1.5],
        ].map(([wx, wz], idx) => (
          <ToonCylinder
            key={idx}
            args={[0.38, 0.38, 0.26, 12]}
            position={[wx, 0.38, wz]}
            rotation={[0, 0, Math.PI / 2]}
            color="#090d16"
          />
        ))}
        {/* Glowing headlights & orange hazard lights */}
        <ToonSphere
          args={[0.14, 8, 8]}
          position={[-0.85, 0.92, -2.36]}
          color="#fef08a"
          emissive="#fde047"
          emissiveIntensity={1.8}
        />
        <ToonSphere
          args={[0.14, 8, 8]}
          position={[0.85, 0.92, -2.36]}
          color="#fef08a"
          emissive="#fde047"
          emissiveIntensity={1.8}
        />
        <ToonBox
          args={[0.2, 0.12, 0.08]}
          position={[1.15, 0.88, -2.35]}
          color="#fb923c"
          emissive="#f97316"
          emissiveIntensity={1.5}
        />
      </group>

      {/* Streetlamps */}
      {[-5.5, 5.5].map((x) => (
        <group key={x} position={[x, 0, 1.2]}>
          <ToonCylinder args={[0.07, 0.1, 4.2, 8]} position={[0, 2.1, 0]} color="#1e293b" />
          <ToonBox args={[0.8, 0.1, 0.14]} position={[x < 0 ? 0.35 : -0.35, 4.18, 0]} color="#1e293b" />
          <ToonSphere
            args={[0.16, 10, 10]}
            position={[x < 0 ? 0.65 : -0.65, 4.05, 0]}
            color="#fffbeb"
            emissive="#ffd166"
            emissiveIntensity={1.6}
          />
        </group>
      ))}

      {/* Imposing Mega-Boliche Front Facade (no third-party brand names) */}
      <group position={[0, 0, -6.6]}>
        <ToonBox args={[18.8, 7.6, 0.7]} position={[0, 3.8, 0]} color="#0b0f1d" />
        {/* Architectural stepped neon portal around the entrance */}
        <ToonBox
          args={[5.6, 4.8, 0.85]}
          position={[0, 2.4, 0.12]}
          color="#12172d"
        />
        {/* Vertical cyan & magenta LED pillars */}
        {[-6.8, -4.2, 4.2, 6.8].map((x, idx) => (
          <ToonBox
            key={x}
            args={[0.14, 6.2, 0.16]}
            position={[x, 3.4, 0.42]}
            color={idx % 2 === 0 ? '#00e5ff' : '#ec4899'}
            emissive={idx % 2 === 0 ? '#00e5ff' : '#ec4899'}
            emissiveIntensity={1.7}
          />
        ))}
        {/* Horizontal LED arch bars above the double doors */}
        {[3.5, 4.0, 4.5].map((y, idx) => (
          <ToonBox
            key={y}
            args={[4.6 - idx * 0.5, 0.1, 0.18]}
            position={[0, y, 0.58]}
            color={idx === 1 ? '#a855f7' : '#38e8ff'}
            emissive={idx === 1 ? '#a855f7' : '#38e8ff'}
            emissiveIntensity={1.8}
          />
        ))}
        {/* Red/blue carpet runner leading to the entrance */}
        <ToonBox args={[2.6, 0.03, 5.2]} position={[0, 0.11, 2.9]} color="#1e1b4b" outline={false} />
      </group>

      {/* Queue Stanchions & Velvet Ropes (Vallas de fila) */}
      {[-5.2, -3.9, -2.6, -1.3].map((z) => (
        <group key={z}>
          {/* Left post */}
          <ToonCylinder args={[0.045, 0.05, 0.96, 8]} position={[-1.9, 0.54, z]} color="#cbd5e1" />
          <ToonCylinder args={[0.16, 0.18, 0.06, 10]} position={[-1.9, 0.12, z]} color="#64748b" />
          {/* Right post */}
          <ToonCylinder args={[0.045, 0.05, 0.96, 8]} position={[1.9, 0.54, z]} color="#cbd5e1" />
          <ToonCylinder args={[0.16, 0.18, 0.06, 10]} position={[1.9, 0.12, z]} color="#64748b" />
        </group>
      ))}
      {/* Velvet ropes along left & right queue */}
      <ToonBox
        args={[0.07, 0.07, 4.0]}
        position={[-1.9, 0.88, -3.25]}
        color="#e11d48"
        emissive="#be123c"
        emissiveIntensity={0.4}
      />
      <ToonBox
        args={[0.07, 0.07, 4.0]}
        position={[1.9, 0.88, -3.25]}
        color="#e11d48"
        emissive="#be123c"
        emissiveIntensity={0.4}
      />
    </group>
  );
}
