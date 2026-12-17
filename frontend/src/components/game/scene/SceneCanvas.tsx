import { Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import type { GameZone } from '@/types/api';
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

const ZONE_ATMOSPHERE: Record<GameZone, { bg: string; fog: string }> = {
  bedroom: { bg: '#120d1f', fog: '#171126' },
  living_room: { bg: '#160d24', fog: '#1b112c' },
  kitchen: { bg: '#0f1e26', fog: '#132630' },
  pregame_restroom: { bg: '#131d27', fog: '#172330' },
  pregame_patio: { bg: '#0a1222', fog: '#101c33' },
  dance_floor: { bg: '#0a0414', fog: '#140826' },
  bar: { bg: '#12060d', fog: '#1c0a15' },
  club_restroom: { bg: '#0d101b', fog: '#141829' },
  club_patio: { bg: '#091020', fog: '#101a30' },
  food_stand: { bg: '#120b09', fog: '#1c120e' },
};

function ZoneWorld({ zone, friends }: { zone: GameZone; friends: number }) {
  switch (zone) {
    case 'bedroom':
      return <BedroomScene />;
    case 'living_room':
      return <LivingRoomScene friends={friends} />;
    case 'kitchen':
      return <KitchenScene friends={friends} />;
    case 'pregame_restroom':
      return <PregameRestroomScene />;
    case 'pregame_patio':
      return <PregamePatioScene friends={friends} />;
    case 'dance_floor':
      return <DanceFloorScene friends={friends} />;
    case 'bar':
      return <ClubBarScene friends={friends} />;
    case 'club_restroom':
      return <ClubRestroomScene />;
    case 'club_patio':
      return <ClubPatioScene friends={friends} />;
    case 'food_stand':
      return <FoodStandScene friends={friends} />;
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
  friends: number;
  locked: boolean;
  frozen: boolean;
  interactables: ResolvedInteractable[];
  focusedId: string | null;
  heldDrink: HeldDrink | null;
  handAnimation: HandAnimation | null;
  onFocusChange: (item: ResolvedInteractable | null) => void;
}

export function SceneCanvas({
  zone,
  alcohol,
  friends,
  locked,
  frozen,
  interactables,
  focusedId,
  heldDrink,
  handAnimation,
  onFocusChange,
}: SceneCanvasProps) {
  const atmosphere = ZONE_ATMOSPHERE[zone];
  const fogFar = zone === 'dance_floor' ? 29 : 17;

  return (
    <WebGLErrorBoundary fallbackBg={atmosphere.bg}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 68, near: 0.05, far: 48, position: [0, 1.6, 2.5] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[atmosphere.bg]} />
        <fog attach="fog" args={[atmosphere.fog, 6, fogFar]} />
        <FirstPersonController
          zone={zone}
          alcohol={alcohol}
          locked={locked}
          frozen={frozen}
          interactables={interactables}
          onFocusChange={onFocusChange}
        />
        <FirstPersonHand heldDrink={heldDrink} animation={handAnimation} />
        <ZoneWorld key={zone} zone={zone} friends={friends} />
        <InteractableWorld items={interactables} focusedId={focusedId} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
