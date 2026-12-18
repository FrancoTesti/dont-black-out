import { ToonCylinder } from './ToonPrimitives';

type Vec3 = [number, number, number];

export type BottleKind = 'vodka' | 'fernet' | 'malbec' | 'white-wine' | 'water' | 'beer-can';

interface BottleStyle {
  glass: string;
  glassGlow?: string;
  radius: number;
  bodyH: number;
  shoulderH: number;
  neckR: number;
  neckH: number;
  cap: string;
  capH: number;
  label: string;
  labelY: number; // 0..1 along the body
  labelH: number;
  accent: string;
  accentH: number;
  accentY: number; // 0..1 along the body
  collar?: string; // foil / neck band colour
}

const BOTTLES: Record<Exclude<BottleKind, 'beer-can'>, BottleStyle> = {
  vodka: {
    glass: '#d9eef7',
    glassGlow: '#9fe3ff',
    radius: 0.048,
    bodyH: 0.2,
    shoulderH: 0.07,
    neckR: 0.02,
    neckH: 0.1,
    cap: '#c62828',
    capH: 0.04,
    label: '#f4f4f4',
    labelY: 0.5,
    labelH: 0.11,
    accent: '#c62828',
    accentY: 0.82,
    accentH: 0.03,
  },
  fernet: {
    glass: '#0f2d1a',
    radius: 0.046,
    bodyH: 0.21,
    shoulderH: 0.06,
    neckR: 0.019,
    neckH: 0.08,
    cap: '#1c1c1c',
    capH: 0.035,
    label: '#f2b76c',
    labelY: 0.5,
    labelH: 0.14,
    accent: '#2f8f4e',
    accentY: 0.74,
    accentH: 0.035,
    collar: '#2f8f4e',
  },
  malbec: {
    glass: '#1a0b10',
    radius: 0.037,
    bodyH: 0.2,
    shoulderH: 0.07,
    neckR: 0.015,
    neckH: 0.12,
    cap: '#7a1f33',
    capH: 0.05,
    label: '#f1efe9',
    labelY: 0.45,
    labelH: 0.1,
    accent: '#2a2a2a',
    accentY: 0.62,
    accentH: 0.02,
  },
  'white-wine': {
    glass: '#d8dc9a',
    glassGlow: '#e6e8a8',
    radius: 0.037,
    bodyH: 0.2,
    shoulderH: 0.07,
    neckR: 0.015,
    neckH: 0.12,
    cap: '#2aa6b8',
    capH: 0.05,
    label: '#f6f6f2',
    labelY: 0.45,
    labelH: 0.1,
    accent: '#2aa6b8',
    accentY: 0.5,
    accentH: 0.025,
  },
  water: {
    glass: '#cfeaf7',
    glassGlow: '#8fdcff',
    radius: 0.036,
    bodyH: 0.18,
    shoulderH: 0.05,
    neckR: 0.017,
    neckH: 0.03,
    cap: '#3b8fd1',
    capH: 0.025,
    label: '#f4fbff',
    labelY: 0.5,
    labelH: 0.07,
    accent: '#3b8fd1',
    accentY: 0.5,
    accentH: 0.02,
  },
};

interface PropProps {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}

/** Beer can in the style of a silver can with red band and yellow base. */
function BeerCanProp({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }: PropProps) {
  const h = 0.17;
  const r = 0.04;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <ToonCylinder args={[r, r, h, 16]} position={[0, h / 2, 0]} color="#d7dde3" />
      {/* yellow lower half */}
      <ToonCylinder args={[r * 1.02, r * 1.02, h * 0.4, 16]} position={[0, h * 0.22, 0]} color="#f7c61a" outline={false} />
      {/* red band */}
      <ToonCylinder args={[r * 1.03, r * 1.03, h * 0.17, 16]} position={[0, h * 0.58, 0]} color="#d3212c" outline={false} />
      {/* top rim + tab */}
      <ToonCylinder args={[r * 0.88, r, 0.012, 16]} position={[0, h + 0.004, 0]} color="#aab3bb" />
      <ToonCylinder args={[r * 0.3, r * 0.3, 0.004, 8]} position={[0, h + 0.012, 0]} color="#7d8791" outline={false} />
    </group>
  );
}

function GlassBottleProp({ kind, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }: PropProps & { kind: Exclude<BottleKind, 'beer-can'> }) {
  const s = BOTTLES[kind];
  const bodyBottom = 0;
  const bodyTop = s.bodyH;
  const shoulderTop = bodyTop + s.shoulderH;
  const neckTop = shoulderTop + s.neckH;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* body */}
      <ToonCylinder
        args={[s.radius, s.radius, s.bodyH, 14]}
        position={[0, bodyBottom + s.bodyH / 2, 0]}
        color={s.glass}
        emissive={s.glassGlow ?? '#000000'}
        emissiveIntensity={s.glassGlow ? 0.25 : 0}
      />
      {/* shoulder */}
      <ToonCylinder
        args={[s.neckR, s.radius, s.shoulderH, 14]}
        position={[0, bodyTop + s.shoulderH / 2, 0]}
        color={s.glass}
        emissive={s.glassGlow ?? '#000000'}
        emissiveIntensity={s.glassGlow ? 0.25 : 0}
        outline={false}
      />
      {/* neck */}
      <ToonCylinder
        args={[s.neckR, s.neckR, s.neckH, 10]}
        position={[0, shoulderTop + s.neckH / 2, 0]}
        color={s.glass}
        emissive={s.glassGlow ?? '#000000'}
        emissiveIntensity={s.glassGlow ? 0.25 : 0}
        outline={false}
      />
      {s.collar && (
        <ToonCylinder
          args={[s.neckR * 1.08, s.neckR * 1.08, s.neckH * 0.5, 10]}
          position={[0, shoulderTop + s.neckH * 0.45, 0]}
          color={s.collar}
          outline={false}
        />
      )}
      {/* cap */}
      <ToonCylinder args={[s.neckR * 1.1, s.neckR * 1.1, s.capH, 10]} position={[0, neckTop + s.capH / 2 - 0.004, 0]} color={s.cap} />
      {/* label */}
      <ToonCylinder
        args={[s.radius * 1.03, s.radius * 1.03, s.labelH, 14]}
        position={[0, s.bodyH * s.labelY, 0]}
        color={s.label}
        outline={false}
      />
      {/* accent stripe */}
      <ToonCylinder
        args={[s.radius * 1.04, s.radius * 1.04, s.accentH, 14]}
        position={[0, s.bodyH * s.accentY, 0]}
        color={s.accent}
        outline={false}
      />
    </group>
  );
}

export function DrinkBottleProp({ kind, ...rest }: PropProps & { kind: BottleKind }) {
  if (kind === 'beer-can') return <BeerCanProp {...rest} />;
  return <GlassBottleProp kind={kind} {...rest} />;
}

/** Generic red party jug used for every drink the player holds on a table. */
export function RedJugProp({ position = [0, 0, 0], liquid = '#38e8ff', scale = 1 }: { position?: Vec3; liquid?: string; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <ToonCylinder args={[0.07, 0.055, 0.2, 12]} position={[0, 0.1, 0]} color="#d62839" />
      <ToonCylinder args={[0.062, 0.062, 0.012, 12]} position={[0, 0.2, 0]} color={liquid} outline={false} />
      <mesh position={[0.085, 0.11, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.045, 0.01, 6, 12, Math.PI]} />
        <meshToonMaterial color="#b71c2c" />
      </mesh>
    </group>
  );
}

/** A cluster of real-looking drinks (bottles + can) for tables and counters. */
export function DrinkCluster({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }: PropProps) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <DrinkBottleProp kind="fernet" position={[-0.24, 0, -0.04]} />
      <DrinkBottleProp kind="vodka" position={[-0.1, 0, 0.04]} />
      <DrinkBottleProp kind="malbec" position={[0.04, 0, -0.03]} />
      <DrinkBottleProp kind="white-wine" position={[0.17, 0, 0.05]} />
      <DrinkBottleProp kind="beer-can" position={[0.3, 0, -0.02]} />
      <DrinkBottleProp kind="water" position={[0.4, 0, 0.06]} />
      <RedJugProp position={[0.06, 0, 0.22]} liquid="#3b1d0e" />
    </group>
  );
}
