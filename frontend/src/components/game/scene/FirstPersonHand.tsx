import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DRINK_SPECS, getBlendedLiquidColor } from './drinkStyles';

export interface HeldDrink {
  code: string;
  name: string;
  mixRatio?: number;
  sipsLeft: number;
  totalSips: number;
  playerSips: number;
  sipTimestamps: number[];
}

export type HandAnimType = 'sip' | 'share' | 'eat' | 'chat' | 'dance' | 'fight';

export interface HandAnimation {
  type: HandAnimType;
  id: number;
}

interface FirstPersonHandProps {
  heldDrink: HeldDrink | null;
  animation: HandAnimation | null;
}

function DrinkMesh3D({
  code,
  mixRatio,
  fillRatio,
}: {
  code: string;
  mixRatio?: number;
  fillRatio: number;
}) {
  const spec = DRINK_SPECS[code];
  if (!spec) return null;

  const liquidColor = getBlendedLiquidColor(code, mixRatio);
  const clampedFill = Math.max(0.06, Math.min(1, fillRatio));

  if (spec.shape === 'wine') {
    return (
      <group position={[0, 0.06, 0]}>
        {/* Base & stem */}
        <mesh position={[0, -0.09, 0]}>
          <cylinderGeometry args={[0.04, 0.045, 0.008, 12]} />
          <meshStandardMaterial color="#e8f4ff" transparent opacity={0.55} roughness={0.1} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.095, 8]} />
          <meshStandardMaterial color="#e8f4ff" transparent opacity={0.55} roughness={0.1} />
        </mesh>
        {/* Bowl */}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.045, 0.032, 0.09, 14, 1, true]} />
          <meshStandardMaterial
            color="#e8f4ff"
            transparent
            opacity={0.35}
            roughness={0.08}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Wine liquid */}
        <mesh position={[0, 0.002 + clampedFill * 0.032, 0]}>
          <cylinderGeometry args={[0.039, 0.029, 0.068 * clampedFill, 12]} />
          <meshStandardMaterial color={liquidColor} roughness={0.18} />
        </mesh>
      </group>
    );
  }

  if (spec.shape === 'can') {
    return (
      <group position={[0, 0.05, 0]}>
        <mesh>
          <cylinderGeometry args={[0.038, 0.038, 0.145, 14]} />
          <meshStandardMaterial color="#12141c" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.039, 0.039, 0.045, 14]} />
          <meshStandardMaterial color={liquidColor} emissive={liquidColor} emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[0, 0.074, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.005, 14]} />
          <meshStandardMaterial color="#d0d8e0" metalness={0.85} roughness={0.15} />
        </mesh>
      </group>
    );
  }

  const isPint = spec.shape === 'pint';
  const isShot = spec.shape === 'shot';
  const height = isPint ? 0.19 : isShot ? 0.12 : 0.175;
  const rTop = isPint ? 0.048 : isShot ? 0.04 : 0.045;
  const rBot = isPint ? 0.034 : isShot ? 0.034 : 0.036;
  const liqH = (height - 0.025) * clampedFill;

  return (
    <group position={[0, 0.05, 0]}>
      {/* Outer glass */}
      <mesh>
        <cylinderGeometry args={[rTop, rBot, height, 14]} />
        <meshStandardMaterial
          color="#dff2ff"
          transparent
          opacity={0.3}
          roughness={0.08}
          metalness={0.1}
        />
      </mesh>
      {/* Liquid inside */}
      <mesh position={[0, -height / 2 + 0.012 + liqH / 2, 0]}>
        <cylinderGeometry args={[rTop * 0.88, rBot * 0.88, liqH, 12]} />
        <meshStandardMaterial
          color={liquidColor}
          roughness={0.2}
          transparent={code === 'water' || code === 'vodka'}
          opacity={code === 'water' ? 0.72 : code === 'vodka' ? 0.8 : 0.96}
        />
      </mesh>
      {/* Foam (beer / fernet) */}
      {spec.foamColor && clampedFill > 0.12 && (
        <mesh position={[0, -height / 2 + 0.012 + liqH + 0.011, 0]}>
          <cylinderGeometry args={[rTop * 0.9, rTop * 0.86, 0.024, 12]} />
          <meshStandardMaterial color={spec.foamColor} roughness={0.85} />
        </mesh>
      )}
      {/* Ice cubes */}
      {spec.ice && clampedFill > 0.2 && (
        <>
          <mesh position={[-0.012, -height / 2 + 0.012 + liqH - 0.015, 0.008]} rotation={[0.4, 0.3, 0.2]}>
            <boxGeometry args={[0.022, 0.02, 0.022]} />
            <meshStandardMaterial color="#e8fbff" transparent opacity={0.78} roughness={0.1} />
          </mesh>
          <mesh position={[0.013, -height / 2 + 0.012 + liqH - 0.02, -0.006]} rotation={[-0.2, 0.7, 0.4]}>
            <boxGeometry args={[0.02, 0.018, 0.02]} />
            <meshStandardMaterial color="#e8fbff" transparent opacity={0.78} roughness={0.1} />
          </mesh>
        </>
      )}
    </group>
  );
}

const offsetVec = new THREE.Vector3();

export function FirstPersonHand({ heldDrink, animation }: FirstPersonHandProps) {
  const { camera } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const animRef = useRef<{ type: HandAnimType; start: number; duration: number } | null>(null);
  const clockRef = useRef(0);

  useEffect(() => {
    if (!animation) return;
    const durations: Record<HandAnimType, number> = {
      sip: 0.58,
      share: 0.72,
      eat: 0.85,
      chat: 0.95,
      dance: 1.5,
      fight: 0.65,
    };
    animRef.current = {
      type: animation.type,
      start: clockRef.current,
      duration: durations[animation.type],
    };
  }, [animation]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    clockRef.current = t;
    const root = rootRef.current;
    const rightArm = rightArmRef.current;
    const leftArm = leftArmRef.current;
    if (!root || !rightArm || !leftArm) return;

    // Anchor hands to the player's camera
    root.position.copy(camera.position);
    root.quaternion.copy(camera.quaternion);

    // Base idle pose (right hand visible when holding drink, subtle lower otherwise)
    let rx = heldDrink ? 0.27 : 0.34;
    let ry = heldDrink ? -0.22 + Math.sin(t * 2.4) * 0.008 : -0.32 + Math.sin(t * 2) * 0.006;
    let rz = heldDrink ? -0.44 : -0.42;
    let rRotX = 0.08;
    let rRotZ = 0.06;

    let lx = -0.34;
    let ly = -0.38;
    let lz = -0.42;
    let lRotX = 0.1;

    const active = animRef.current;
    if (active) {
      const p = (t - active.start) / active.duration;
      if (p >= 1) {
        animRef.current = null;
      } else {
        const wave = Math.sin(p * Math.PI);
        if (active.type === 'sip') {
          // Bring glass smoothly to mouth and tilt
          rx = THREE.MathUtils.lerp(0.27, 0.05, wave);
          ry = THREE.MathUtils.lerp(-0.22, -0.05, wave);
          rz = THREE.MathUtils.lerp(-0.44, -0.28, wave);
          rRotX = wave * 0.85;
          rRotZ = wave * 0.42;
        } else if (active.type === 'share') {
          // Extend glass forward to share a sip with a friend
          rx = THREE.MathUtils.lerp(0.27, 0.08, wave);
          ry = THREE.MathUtils.lerp(-0.22, -0.1, wave);
          rz = THREE.MathUtils.lerp(-0.44, -0.78, wave);
          rRotX = -wave * 0.28;
          rRotZ = -wave * 0.1;
        } else if (active.type === 'eat') {
          const bite = Math.sin(p * Math.PI * 3) * 0.5 + 0.5;
          rx = THREE.MathUtils.lerp(0.28, 0.06, wave);
          ry = THREE.MathUtils.lerp(-0.24, -0.06, wave) - bite * 0.02;
          rz = THREE.MathUtils.lerp(-0.42, -0.28, wave);
          rRotX = wave * 0.5;
        } else if (active.type === 'chat') {
          // Friendly wave / gesture
          lx = -0.26 + Math.sin(p * Math.PI * 4) * 0.06;
          ly = THREE.MathUtils.lerp(-0.38, -0.14, wave);
          lz = -0.46;
          lRotX = -wave * 0.5;
        } else if (active.type === 'dance') {
          // Both hands up pumping to the beat
          const beat = Math.sin(p * Math.PI * 6);
          ry = -0.1 + beat * 0.09;
          ly = -0.1 - beat * 0.09;
          rx = 0.28;
          lx = -0.28;
          rz = -0.45;
          lz = -0.45;
          rRotX = -0.4;
          lRotX = -0.4;
        } else if (active.type === 'fight') {
          // Quick jab forward with right & left hand
          const jab = Math.sin(p * Math.PI * 2);
          rx = 0.2;
          ry = -0.16;
          rz = -0.42 - Math.max(0, jab) * 0.34;
          rRotX = -0.9;
          lx = -0.2;
          ly = -0.16;
          lz = -0.42 - Math.max(0, -jab) * 0.34;
          lRotX = -0.9;
        }
      }
    }

    offsetVec.set(rx, ry, rz);
    rightArm.position.copy(offsetVec);
    rightArm.rotation.set(rRotX, 0, rRotZ);

    leftArm.position.set(lx, ly, lz);
    leftArm.rotation.set(lRotX, 0, 0);
  });

  const fillRatio = heldDrink ? heldDrink.sipsLeft / heldDrink.totalSips : 0;

  return (
    <group ref={rootRef}>
      {/* Right hand / forearm */}
      <group ref={rightArmRef}>
        <mesh position={[0, -0.09, 0.05]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[0.075, 0.075, 0.2]} />
          <meshStandardMaterial color="#e0ac69" roughness={0.65} />
        </mesh>
        {heldDrink && (
          <DrinkMesh3D
            code={heldDrink.code}
            mixRatio={heldDrink.mixRatio}
            fillRatio={fillRatio}
          />
        )}
      </group>

      {/* Left hand / forearm (for chat, dance, fight animations) */}
      <group ref={leftArmRef}>
        <mesh position={[0, -0.09, 0.05]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[0.075, 0.075, 0.2]} />
          <meshStandardMaterial color="#e0ac69" roughness={0.65} />
        </mesh>
      </group>
    </group>
  );
}
