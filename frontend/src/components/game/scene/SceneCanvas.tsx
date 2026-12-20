import { Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import type { GameZone, ZoneNpcView } from '@/types/api';
import {
  ClubBarScene,
  ClubPatioScene,
  ClubRestroomScene,
  DanceFloorScene,
  FoodStandScene,
} from './ClubZones';
import { FirstPersonController } from './FirstPersonController';
import { FirstPersonHand, type HandAnimation, type HeldDrink } from './FirstPersonHand';
import type { ResolvedInteractable } from './interactables';
import { InteractableWorld } from './InteractableWorld';
import {
  BedroomScene,
  KitchenScene,
  LivingRoomScene,
  PregamePatioScene,
  PregameRestroomScene,
} from './PregameZones';
import { ClubEntranceScene, CombiScene } from './TransitZones';
import { ZoneNpcs3D } from './ZoneNpcs3D';

const ZONE_ATMOSPHERE: Record<GameZone, { bg: string; fog: string }> = {
  bedroom: { bg: '#120d1f', fog: '#171126' },
  living_room: { bg: '#160d24', fog: '#1b112c' },
  kitchen: { bg: '#0f1e26', fog: '#132630' },
  pregame_restroom: { bg: '#131d27', fog: '#172330' },
  pregame_patio: { bg: '#0a1222', fog: '#101c33' },
  combi: { bg: '#050814', fog: '#0b1228' },
  club_entrance: { bg: '#070b18', fog: '#0d152b' },
  dance_floor: { bg: '#0a0414', fog: '#140826' },
  bar: { bg: '#12060d', fog: '#1c0a15' },
  club_restroom: { bg: '#0d101b', fog: '#141829' },
  club_patio: { bg: '#091020', fog: '#101a30' },
  food_stand: { bg: '#120b09', fog: '#1c120e' },
};

function ZoneWorld({ zone, bedroomLightOn }: { zone: GameZone; bedroomLightOn: boolean }) {
  switch (zone) {
    case 'bedroom':
      return <BedroomScene lightOn={bedroomLightOn} />;
    case 'living_room':
      return <LivingRoomScene />;
    case 'kitchen':
      return <KitchenScene />;
    case 'pregame_restroom':
      return <PregameRestroomScene />;
    case 'pregame_patio':
      return <PregamePatioScene />;
    case 'combi':
      return <CombiScene />;
    case 'club_entrance':
      return <ClubEntranceScene />;
    case 'dance_floor':
      return <DanceFloorScene />;
    case 'bar':
      return <ClubBarScene />;
    case 'club_restroom':
      return <ClubRestroomScene />;
    case 'club_patio':
      return <ClubPatioScene />;
    case 'food_stand':
      return <FoodStandScene />;
  }
}

class WebGLErrorBoundary extends Component<
  { fallbackBg: string; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="scene-fallback"
          style={{
            background: `radial-gradient(circle at 50% 40%, #2d1b4e, ${this.props.fallbackBg})`,
          }}
        />
      );
    }
    return this.props.children;
  }
}

interface SceneCanvasProps {
  zone: GameZone;
  alcohol: number;
  inBed: boolean;
  inCombiSeat: boolean;
  frozen: boolean;
  talkingNpcId: string | null;
  npcMouthMoving: boolean;
  zoneNpcs: ZoneNpcView[];
  interactables: ResolvedInteractable[];
  focusedId: string | null;
  heldDrink: HeldDrink | null;
  handAnimation: HandAnimation | null;
  bedroomLightOn?: boolean;
  onLeaveBed: () => void;
  onLeaveCombiSeat: () => void;
  onFocusChange: (item: ResolvedInteractable | null) => void;
}

export function SceneCanvas({
  zone,
  alcohol,
  inBed,
  inCombiSeat,
  frozen,
  talkingNpcId,
  npcMouthMoving,
  zoneNpcs,
  interactables,
  focusedId,
  heldDrink,
  handAnimation,
  bedroomLightOn = true,
  onLeaveBed,
  onLeaveCombiSeat,
  onFocusChange,
}: SceneCanvasProps) {
  const atmosphere =
    zone === 'bedroom' && bedroomLightOn
      ? { bg: '#2c2347', fog: '#3a2f5c' }
      : ZONE_ATMOSPHERE[zone];
  const fogNear = zone === 'bedroom' && bedroomLightOn ? 16 : 6;
  const fogFar =
    zone === 'bedroom' && bedroomLightOn
      ? 34
      : zone === 'dance_floor' || zone === 'club_entrance'
        ? 29
        : 19;
  const activeNpcIds = new Set(zoneNpcs.map((n) => n.id));

  return (
    <WebGLErrorBoundary fallbackBg={atmosphere.bg}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 68, near: 0.05, far: 48, position: [0, 1.6, 2.5] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[atmosphere.bg]} />
        <fog attach="fog" args={[atmosphere.fog, fogNear, fogFar]} />
        <FirstPersonController
          zone={zone}
          alcohol={alcohol}
          inBed={inBed}
          inCombiSeat={inCombiSeat}
          frozen={frozen}
          talkingNpcId={talkingNpcId}
          activeNpcIds={activeNpcIds}
          interactables={interactables}
          onLeaveBed={onLeaveBed}
          onLeaveCombiSeat={onLeaveCombiSeat}
          onFocusChange={onFocusChange}
        />
        <FirstPersonHand heldDrink={heldDrink} animation={handAnimation} />
        <ZoneWorld key={zone} zone={zone} bedroomLightOn={bedroomLightOn} />
        <ZoneNpcs3D
          zone={zone}
          zoneNpcs={zoneNpcs}
          focusedId={focusedId}
          talkingNpcId={talkingNpcId}
          npcMouthMoving={npcMouthMoving}
        />
        <InteractableWorld zone={zone} items={interactables} focusedId={focusedId} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
