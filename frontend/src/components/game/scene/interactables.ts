import type { GameZone, RunActionView, RunView } from '@/types/api';

export type Vec3 = [number, number, number];

export type InteractableVisual =
  | 'door'
  | 'club-door'
  | 'water'
  | 'beer'
  | 'strong-drink'
  | 'energy-drink'
  | 'food'
  | 'dance'
  | 'chat'
  | 'restroom'
  | 'air';

export interface ZoneBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  spawn: Vec3;
  spawnYaw?: number;
}

export const ZONE_BOUNDS: Record<GameZone, ZoneBounds> = {
  living_room: { minX: -3.7, maxX: 3.7, minZ: -3.1, maxZ: 3.2, spawn: [0, 0, 2.3] },
  kitchen: { minX: -3.3, maxX: 3.3, minZ: -2.9, maxZ: 3.0, spawn: [0, 0, 2.2] },
  pregame_restroom: { minX: -2.4, maxX: 2.4, minZ: -2.1, maxZ: 2.4, spawn: [0, 0, 1.6] },
  pregame_patio: { minX: -3.8, maxX: 3.8, minZ: -3.2, maxZ: 3.2, spawn: [0, 0, 2.3] },
  dance_floor: { minX: -4.4, maxX: 4.4, minZ: -3.4, maxZ: 3.8, spawn: [0, 0, 2.8] },
  bar: { minX: -3.8, maxX: 3.8, minZ: -2.6, maxZ: 3.1, spawn: [0, 0, 2.2] },
  club_restroom: { minX: -2.9, maxX: 2.7, minZ: -2.2, maxZ: 2.6, spawn: [0, 0, 1.8] },
  club_patio: { minX: -4.0, maxX: 4.0, minZ: -3.1, maxZ: 3.2, spawn: [0, 0, 2.3] },
  food_stand: { minX: -3.7, maxX: 3.7, minZ: -2.1, maxZ: 3.1, spawn: [0, 0, 2.2] },
};

interface SpotTemplate {
  id: string;
  kind: 'action' | 'zone' | 'club';
  targetCode: string;
  position: Vec3;
  rotationY?: number;
  visual: InteractableVisual;
  color: string;
  reach?: number;
}

const ZONE_SPOTS: Record<GameZone, SpotTemplate[]> = {
  living_room: [
    { id: 'lr-dance', kind: 'action', targetCode: 'dance', position: [1.5, 0.05, -0.3], visual: 'dance', color: '#ff3e7f', reach: 2.9 },
    { id: 'lr-chat', kind: 'action', targetCode: 'socialize', position: [-1.4, 1.0, -1.6], visual: 'chat', color: '#35e08a', reach: 3.0 },
    { id: 'lr-to-kitchen', kind: 'zone', targetCode: 'kitchen', position: [-4.32, 0, 0.8], rotationY: Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.0 },
    { id: 'lr-to-restroom', kind: 'zone', targetCode: 'pregame_restroom', position: [-4.32, 0, -1.7], rotationY: Math.PI / 2, visual: 'door', color: '#8ecae6', reach: 3.0 },
    { id: 'lr-to-patio', kind: 'zone', targetCode: 'pregame_patio', position: [4.32, 0, 0.8], rotationY: -Math.PI / 2, visual: 'door', color: '#52b788', reach: 3.0 },
    { id: 'lr-to-club', kind: 'club', targetCode: 'club', position: [0, 0, 3.82], rotationY: Math.PI, visual: 'club-door', color: '#ff006e', reach: 3.1 },
  ],
  kitchen: [
    { id: 'k-water', kind: 'action', targetCode: 'water', position: [0.5, 1.08, -2.55], visual: 'water', color: '#38e8ff', reach: 2.7 },
    { id: 'k-beer', kind: 'action', targetCode: 'beer', position: [-0.8, 1.08, -2.55], visual: 'beer', color: '#ffd166', reach: 2.7 },
    { id: 'k-strong', kind: 'action', targetCode: 'strong-drink', position: [-2.0, 1.08, -2.4], visual: 'strong-drink', color: '#ff3e7f', reach: 2.7 },
    { id: 'k-energy', kind: 'action', targetCode: 'energy-drink', position: [1.75, 1.08, -2.55], visual: 'energy-drink', color: '#35e08a', reach: 2.7 },
    { id: 'k-food', kind: 'action', targetCode: 'street-food', position: [0.1, 1.02, -0.8], visual: 'food', color: '#f4a261', reach: 2.8 },
    { id: 'k-to-living', kind: 'zone', targetCode: 'living_room', position: [3.92, 0, 0.9], rotationY: -Math.PI / 2, visual: 'door', color: '#9b5de5', reach: 3.0 },
    { id: 'k-to-patio', kind: 'zone', targetCode: 'pregame_patio', position: [-3.92, 0, 0.9], rotationY: Math.PI / 2, visual: 'door', color: '#52b788', reach: 3.0 },
    { id: 'k-to-restroom', kind: 'zone', targetCode: 'pregame_restroom', position: [0, 0, 3.62], rotationY: Math.PI, visual: 'door', color: '#8ecae6', reach: 3.0 },
  ],
  pregame_restroom: [
    { id: 'pr-use', kind: 'action', targetCode: 'restroom', position: [1.7, 0.7, -1.9], visual: 'restroom', color: '#8ecae6', reach: 3.0 },
    { id: 'pr-to-living', kind: 'zone', targetCode: 'living_room', position: [0, 0, 2.92], rotationY: Math.PI, visual: 'door', color: '#9b5de5', reach: 3.0 },
    { id: 'pr-to-kitchen', kind: 'zone', targetCode: 'kitchen', position: [-2.92, 0, 0.4], rotationY: Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.0 },
  ],
  pregame_patio: [
    { id: 'pp-air', kind: 'action', targetCode: 'fresh-air', position: [-1.8, 0.9, -2.5], visual: 'air', color: '#6fffe9', reach: 3.0 },
    { id: 'pp-chat', kind: 'action', targetCode: 'socialize', position: [1.1, 0.9, -1.5], visual: 'chat', color: '#35e08a', reach: 3.0 },
    { id: 'pp-to-living', kind: 'zone', targetCode: 'living_room', position: [-4.42, 0, 0.6], rotationY: Math.PI / 2, visual: 'door', color: '#9b5de5', reach: 3.0 },
    { id: 'pp-to-kitchen', kind: 'zone', targetCode: 'kitchen', position: [4.42, 0, 0.6], rotationY: -Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.0 },
    { id: 'pp-to-club', kind: 'club', targetCode: 'club', position: [0, 0, 3.92], rotationY: Math.PI, visual: 'club-door', color: '#ff006e', reach: 3.1 },
  ],
  dance_floor: [
    { id: 'df-dance', kind: 'action', targetCode: 'dance', position: [0, 0.05, -0.8], visual: 'dance', color: '#ff006e', reach: 3.2 },
    { id: 'df-to-bar', kind: 'zone', targetCode: 'bar', position: [-5.08, 0, 0.6], rotationY: Math.PI / 2, visual: 'door', color: '#ffbe0b', reach: 3.2 },
    { id: 'df-to-restroom', kind: 'zone', targetCode: 'club_restroom', position: [-5.08, 0, -2.0], rotationY: Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.2 },
    { id: 'df-to-patio', kind: 'zone', targetCode: 'club_patio', position: [5.08, 0, 0.6], rotationY: -Math.PI / 2, visual: 'door', color: '#6fffe9', reach: 3.2 },
    { id: 'df-to-food', kind: 'zone', targetCode: 'food_stand', position: [0, 0, 4.42], rotationY: Math.PI, visual: 'door', color: '#ff9f1c', reach: 3.2 },
  ],
  bar: [
    { id: 'b-beer', kind: 'action', targetCode: 'beer', position: [-1.8, 1.2, -1.25], visual: 'beer', color: '#ffd166', reach: 2.8 },
    { id: 'b-strong', kind: 'action', targetCode: 'strong-drink', position: [-0.6, 1.2, -1.25], visual: 'strong-drink', color: '#ff006e', reach: 2.8 },
    { id: 'b-water', kind: 'action', targetCode: 'water', position: [0.6, 1.2, -1.25], visual: 'water', color: '#38e8ff', reach: 2.8 },
    { id: 'b-energy', kind: 'action', targetCode: 'energy-drink', position: [1.8, 1.2, -1.25], visual: 'energy-drink', color: '#35e08a', reach: 2.8 },
    { id: 'b-chat', kind: 'action', targetCode: 'socialize', position: [2.8, 1.0, 0.2], visual: 'chat', color: '#35e08a', reach: 3.0 },
    { id: 'b-to-dance', kind: 'zone', targetCode: 'dance_floor', position: [4.42, 0, 0.9], rotationY: -Math.PI / 2, visual: 'door', color: '#ff006e', reach: 3.0 },
    { id: 'b-to-restroom', kind: 'zone', targetCode: 'club_restroom', position: [-4.42, 0, 0.9], rotationY: Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.0 },
    { id: 'b-to-food', kind: 'zone', targetCode: 'food_stand', position: [0, 0, 3.72], rotationY: Math.PI, visual: 'door', color: '#ff9f1c', reach: 3.0 },
  ],
  club_restroom: [
    { id: 'cr-use', kind: 'action', targetCode: 'restroom', position: [-0.35, 1.0, -2.5], visual: 'restroom', color: '#38e8ff', reach: 3.0 },
    { id: 'cr-to-dance', kind: 'zone', targetCode: 'dance_floor', position: [0, 0, 3.22], rotationY: Math.PI, visual: 'door', color: '#ff006e', reach: 3.0 },
    { id: 'cr-to-bar', kind: 'zone', targetCode: 'bar', position: [-3.52, 0, 0.8], rotationY: Math.PI / 2, visual: 'door', color: '#ffbe0b', reach: 3.0 },
  ],
  club_patio: [
    { id: 'cp-air', kind: 'action', targetCode: 'fresh-air', position: [-1.8, 0.9, -2.1], visual: 'air', color: '#6fffe9', reach: 3.0 },
    { id: 'cp-chat', kind: 'action', targetCode: 'socialize', position: [1.6, 0.9, -1.5], visual: 'chat', color: '#35e08a', reach: 3.0 },
    { id: 'cp-to-dance', kind: 'zone', targetCode: 'dance_floor', position: [-4.62, 0, -1.8], rotationY: Math.PI / 2, visual: 'door', color: '#ff006e', reach: 3.1 },
    { id: 'cp-to-food', kind: 'zone', targetCode: 'food_stand', position: [4.62, 0, 0.6], rotationY: -Math.PI / 2, visual: 'door', color: '#ff9f1c', reach: 3.0 },
    { id: 'cp-to-bar', kind: 'zone', targetCode: 'bar', position: [0, 0, 3.92], rotationY: Math.PI, visual: 'door', color: '#ffbe0b', reach: 3.0 },
  ],
  food_stand: [
    { id: 'fs-food', kind: 'action', targetCode: 'street-food', position: [-0.6, 1.18, -1.7], visual: 'food', color: '#ff9f1c', reach: 2.9 },
    { id: 'fs-water', kind: 'action', targetCode: 'water', position: [0.8, 1.18, -1.7], visual: 'water', color: '#38e8ff', reach: 2.9 },
    { id: 'fs-to-dance', kind: 'zone', targetCode: 'dance_floor', position: [0, 0, 3.82], rotationY: Math.PI, visual: 'door', color: '#ff006e', reach: 3.0 },
    { id: 'fs-to-bar', kind: 'zone', targetCode: 'bar', position: [-4.32, 0, 0.8], rotationY: Math.PI / 2, visual: 'door', color: '#ffbe0b', reach: 3.0 },
    { id: 'fs-to-patio', kind: 'zone', targetCode: 'club_patio', position: [4.32, 0, 0.8], rotationY: -Math.PI / 2, visual: 'door', color: '#6fffe9', reach: 3.0 },
  ],
};

export interface ResolvedInteractable extends SpotTemplate {
  label: string;
  subtitle?: string;
  disabled: boolean;
  action?: RunActionView;
}

export function resolveZoneInteractables(
  run: RunView,
  labels: { goToClub: string; goToPrefix: string; free: string; minutes: string },
): ResolvedInteractable[] {
  const templates = ZONE_SPOTS[run.zone] ?? [];
  const resolved: ResolvedInteractable[] = [];

  for (const spot of templates) {
    if (spot.kind === 'action') {
      const action = run.availableActions.find((a) => a.code === spot.targetCode);
      if (!action) continue;
      const costText = action.cost > 0 ? `$${action.cost}` : labels.free;
      resolved.push({
        ...spot,
        label: action.name,
        subtitle: `${costText} · ${action.minutes} ${labels.minutes}`,
        disabled: !action.canAfford,
        action,
      });
    } else if (spot.kind === 'zone') {
      const zone = run.availableZones.find((z) => z.code === spot.targetCode);
      if (!zone || zone.current) continue;
      resolved.push({
        ...spot,
        label: `${labels.goToPrefix} ${zone.label}`,
        disabled: false,
      });
    } else if (spot.kind === 'club') {
      if (run.phase !== 'pregame') continue;
      resolved.push({
        ...spot,
        label: labels.goToClub,
        subtitle: `$${run.clubEntryFee}`,
        disabled: !run.canGoToClub,
      });
    }
  }

  return resolved;
}
