import type { GameZone, RunActionView, RunView, ZoneNpcView } from '@/types/api';
import { isDrinkCode } from './drinkStyles';
import { ZONE_NPC_PLACEMENTS } from './zoneNpcs';

export type Vec3 = [number, number, number];

export interface Aabb {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type InteractableVisual =
  | 'door'
  | 'club-door'
  | 'id-card'
  | 'mixer'
  | 'water'
  | 'food'
  | 'dance'
  | 'npc-ring'
  | 'restroom'
  | 'air'
  | 'light-switch'
  | 'music';

export interface ZoneBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  spawn: Vec3;
  spawnYaw?: number;
}

export const ZONE_BOUNDS: Record<GameZone, ZoneBounds> = {
  bedroom: { minX: -3.2, maxX: 3.2, minZ: -2.9, maxZ: 2.9, spawn: [0.1, 0, 1.8], spawnYaw: 0 },
  living_room: { minX: -4.0, maxX: 4.0, minZ: -3.5, maxZ: 3.5, spawn: [0, 0, 2.5] },
  kitchen: { minX: -3.6, maxX: 3.6, minZ: -3.3, maxZ: 3.3, spawn: [0, 0, 2.3] },
  pregame_restroom: { minX: -2.6, maxX: 2.6, minZ: -2.6, maxZ: 2.6, spawn: [0, 0, 1.7] },
  pregame_patio: { minX: -4.1, maxX: 4.1, minZ: -3.6, maxZ: 3.6, spawn: [0, 0, 2.4] },
  combi: { minX: -1.08, maxX: 1.08, minZ: -2.95, maxZ: 3.45, spawn: [0, 0, 1.35], spawnYaw: 0 },
  club_entrance: {
    minX: -7.8,
    maxX: 7.8,
    minZ: -5.9,
    maxZ: 7.8,
    spawn: [-3.6, 0, 5.2],
    spawnYaw: -0.38,
  },
  dance_floor: { minX: -10.2, maxX: 10.2, minZ: -10.2, maxZ: 10.2, spawn: [0, 0, 7.6] },
  bar: { minX: -4.1, maxX: 4.1, minZ: -3.2, maxZ: 3.4, spawn: [0, 0, 2.3] },
  club_restroom: { minX: -3.2, maxX: 3.0, minZ: -2.8, maxZ: 2.9, spawn: [0, 0, 1.9] },
  club_patio: { minX: -4.3, maxX: 4.3, minZ: -3.6, maxZ: 3.6, spawn: [0, 0, 2.4] },
  food_stand: { minX: -4.0, maxX: 4.0, minZ: -3.3, maxZ: 3.4, spawn: [0, 0, 2.3] },
};

const FURNITURE_OBSTACLES: Record<GameZone, Aabb[]> = {
  bedroom: [
    // Bed
    { minX: -2.95, maxX: -0.85, minZ: -3.25, maxZ: -0.75 },
    // Nightstand
    { minX: -0.76, maxX: 0.06, minZ: -3.32, maxZ: -2.62 },
    // Desk
    { minX: 2.7, maxX: 3.62, minZ: -2.85, maxZ: -0.75 },
    // Wardrobe
    { minX: 2.2, maxX: 3.62, minZ: 2.5, maxZ: 3.35 },
  ],
  living_room: [
    // Couch
    { minX: -2.35, maxX: 0.55, minZ: -3.1, maxZ: -2.05 },
    // Coffee table
    { minX: -1.4, maxX: 0.6, minZ: -1.42, maxZ: -0.38 },
    // TV console + speakers
    { minX: 0.9, maxX: 3.5, minZ: -3.5, maxZ: -2.1 },
    // Standing lamp
    { minX: -3.65, maxX: -2.95, minZ: -3.05, maxZ: -2.35 },
    // Potted plant
    { minX: -3.85, maxX: -3.15, minZ: -0.75, maxZ: -0.05 },
  ],
  kitchen: [
    // Fridge
    { minX: -3.12, maxX: -1.88, minZ: -3.45, maxZ: -2.35 },
    // Back counter
    { minX: -1.65, maxX: 2.85, minZ: -3.5, maxZ: -2.48 },
    // Center island
    { minX: -1.02, maxX: 1.22, minZ: -1.35, maxZ: -0.25 },
  ],
  pregame_restroom: [
    // Vanity
    { minX: -1.02, maxX: 1.02, minZ: -2.95, maxZ: -2.08 },
    // Toilet
    { minX: 1.55, maxX: 2.25, minZ: -2.8, maxZ: -1.9 },
    // Plant
    { minX: -2.55, maxX: -1.85, minZ: -2.65, maxZ: -1.95 },
  ],
  pregame_patio: [
    // Table + chairs
    { minX: -1.45, maxX: 1.45, minZ: -2.3, maxZ: -0.9 },
    // Plants
    { minX: -3.75, maxX: -3.05, minZ: -3.15, maxZ: -2.45 },
    { minX: 2.95, maxX: 3.65, minZ: -3.25, maxZ: -2.55 },
  ],
  combi: [
    // Left passenger seats row
    { minX: -1.45, maxX: -0.64, minZ: -2.2, maxZ: 3.3 },
    // Right passenger seats + cooler table (open near front sliding door z = -2.65)
    { minX: 0.64, maxX: 1.45, minZ: -2.0, maxZ: 3.3 },
    // Driver dashboard in front
    { minX: -1.45, maxX: 1.45, minZ: -4.3, maxZ: -3.05 },
  ],
  club_entrance: [
    // Parked white Combi van on the street
    { minX: -7.55, maxX: -4.65, minZ: 2.75, maxZ: 7.65 },
    // Queue stanchion rails leading to bouncers
    { minX: -2.05, maxX: -1.75, minZ: -5.3, maxZ: -1.2 },
    { minX: 1.75, maxX: 2.05, minZ: -5.3, maxZ: -1.2 },
  ],
  dance_floor: [
    // Main curved DJ / VIP stage in back
    { minX: -5.2, maxX: 5.2, minZ: -10.5, maxZ: -6.8 },
    // Left VIP bar structure
    { minX: -10.5, maxX: -7.1, minZ: -5.5, maxZ: 2.5 },
    // Right balcony support columns
    { minX: 7.4, maxX: 10.5, minZ: -6.2, maxZ: 3.8 },
    // Giant speaker towers
    { minX: -6.6, maxX: -5.2, minZ: -7.8, maxZ: -6.2 },
    { minX: 5.2, maxX: 6.6, minZ: -7.8, maxZ: -6.2 },
    // Entrance glass-floor walkway railing pillars
    { minX: -3.2, maxX: -2.4, minZ: 4.5, maxZ: 5.3 },
    { minX: 2.4, maxX: 3.2, minZ: 4.5, maxZ: 5.3 },
  ],
  bar: [
    // Long bar counter
    { minX: -3.05, maxX: 3.05, minZ: -2.4, maxZ: -1.2 },
  ],
  club_restroom: [
    // Stalls
    { minX: -2.75, maxX: 2.05, minZ: -3.1, maxZ: -2.7 },
    // Right sink counter
    { minX: 2.4, maxX: 3.2, minZ: -2.05, maxZ: 0.25 },
  ],
  club_patio: [
    // Bench
    { minX: -1.65, maxX: 1.65, minZ: -2.98, maxZ: -2.02 },
    // Glow cube table
    { minX: -0.48, maxX: 0.48, minZ: -1.68, maxZ: -0.72 },
  ],
  food_stand: [
    // Food stand kiosk
    { minX: -1.95, maxX: 1.95, minZ: -3.35, maxZ: -1.65 },
    // High-top table
    { minX: -2.98, maxX: -1.82, minZ: -1.28, maxZ: -0.12 },
  ],
};

export function getZoneObstacles(zone: GameZone): Aabb[] {
  return FURNITURE_OBSTACLES[zone] ?? [];
}

export type InteractableKind =
  | 'action'
  | 'zone'
  | 'board-combi'
  | 'exit-combi'
  | 'club'
  | 'mixer'
  | 'pickup-id'
  | 'npc'
  | 'open-phone'
  | 'light-switch'
  | 'music';

interface SpotTemplate {
  id: string;
  kind: InteractableKind;
  targetCode: string;
  position: Vec3;
  rotationY?: number;
  visual: InteractableVisual;
  color: string;
  reach?: number;
  npcName?: string;
}

const ZONE_SPOTS: Record<GameZone, SpotTemplate[]> = {
  bedroom: [
    {
      id: 'br-id',
      kind: 'pickup-id',
      targetCode: 'dni',
      position: [-0.2, 0.66, -2.87],
      visual: 'id-card',
      color: '#38e8ff',
      reach: 2.9,
    },
  ],
  living_room: [
    { id: 'lr-mixer', kind: 'mixer', targetCode: 'mixer', position: [0.22, 0.56, -0.85], visual: 'mixer', color: '#ffd166', reach: 2.7 },
    { id: 'lr-food', kind: 'action', targetCode: 'street-food', position: [-0.82, 0.56, -0.85], visual: 'food', color: '#f4a261', reach: 2.7 },
    { id: 'lr-dance', kind: 'action', targetCode: 'dance', position: [1.9, 0.05, -0.2], visual: 'dance', color: '#ff3e7f', reach: 3.0 },
    { id: 'lr-music', kind: 'music', targetCode: 'music', position: [2.2, 0.72, -2.5], visual: 'music', color: '#ff3e7f', reach: 3.3 },
    { id: 'lr-to-bedroom', kind: 'zone', targetCode: 'bedroom', position: [4.32, 0, -1.7], rotationY: -Math.PI / 2, visual: 'door', color: '#9b5de5', reach: 3.0 },
    { id: 'lr-to-kitchen', kind: 'zone', targetCode: 'kitchen', position: [-4.32, 0, 1.1], rotationY: Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.0 },
    { id: 'lr-to-restroom', kind: 'zone', targetCode: 'pregame_restroom', position: [-4.32, 0, -1.7], rotationY: Math.PI / 2, visual: 'door', color: '#8ecae6', reach: 3.0 },
    { id: 'lr-to-patio', kind: 'zone', targetCode: 'pregame_patio', position: [4.32, 0, 0.9], rotationY: -Math.PI / 2, visual: 'door', color: '#52b788', reach: 3.0 },
    { id: 'lr-to-combi', kind: 'board-combi', targetCode: 'combi', position: [0, 0, 3.82], rotationY: Math.PI, visual: 'club-door', color: '#ff006e', reach: 3.2 },
  ],
  kitchen: [
    { id: 'k-mixer', kind: 'mixer', targetCode: 'mixer', position: [-0.6, 1.06, -2.85], visual: 'mixer', color: '#ffd166', reach: 2.8 },
    { id: 'k-water', kind: 'action', targetCode: 'water', position: [1.0, 1.06, -2.85], visual: 'water', color: '#38e8ff', reach: 2.8 },
    { id: 'k-food', kind: 'action', targetCode: 'street-food', position: [0.1, 1.0, -0.8], visual: 'food', color: '#f4a261', reach: 2.8 },
    { id: 'k-to-living', kind: 'zone', targetCode: 'living_room', position: [3.92, 0, 1.0], rotationY: -Math.PI / 2, visual: 'door', color: '#9b5de5', reach: 3.0 },
    { id: 'k-to-patio', kind: 'zone', targetCode: 'pregame_patio', position: [-3.92, 0, 1.0], rotationY: Math.PI / 2, visual: 'door', color: '#52b788', reach: 3.0 },
    { id: 'k-to-restroom', kind: 'zone', targetCode: 'pregame_restroom', position: [0, 0, 3.62], rotationY: Math.PI, visual: 'door', color: '#8ecae6', reach: 3.0 },
  ],
  pregame_restroom: [
    { id: 'pr-use', kind: 'action', targetCode: 'restroom', position: [1.85, 0.7, -1.7], visual: 'restroom', color: '#8ecae6', reach: 3.0 },
    { id: 'pr-to-living', kind: 'zone', targetCode: 'living_room', position: [0, 0, 2.92], rotationY: Math.PI, visual: 'door', color: '#9b5de5', reach: 3.0 },
    { id: 'pr-to-kitchen', kind: 'zone', targetCode: 'kitchen', position: [-2.92, 0, 0.4], rotationY: Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.0 },
  ],
  pregame_patio: [
    { id: 'pp-air', kind: 'action', targetCode: 'fresh-air', position: [-2.2, 0.9, -2.5], visual: 'air', color: '#6fffe9', reach: 3.0 },
    { id: 'pp-to-living', kind: 'zone', targetCode: 'living_room', position: [-4.42, 0, 0.6], rotationY: Math.PI / 2, visual: 'door', color: '#9b5de5', reach: 3.0 },
    { id: 'pp-to-kitchen', kind: 'zone', targetCode: 'kitchen', position: [4.42, 0, 0.6], rotationY: -Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.0 },
    { id: 'pp-to-combi', kind: 'board-combi', targetCode: 'combi', position: [0, 0, 3.92], rotationY: Math.PI, visual: 'club-door', color: '#ff006e', reach: 3.1 },
  ],
  combi: [
    {
      id: 'combi-mixer',
      kind: 'mixer',
      targetCode: 'mixer',
      position: [0.86, 0.88, 1.15],
      visual: 'mixer',
      color: '#ffd166',
      reach: 2.8,
    },
    {
      id: 'combi-water',
      kind: 'action',
      targetCode: 'water',
      position: [0.88, 0.88, 1.75],
      visual: 'water',
      color: '#38e8ff',
      reach: 2.8,
    },
    {
      id: 'combi-exit',
      kind: 'exit-combi',
      targetCode: 'club_entrance',
      position: [1.34, 0, -2.55],
      rotationY: -Math.PI / 2,
      visual: 'club-door',
      color: '#38e8ff',
      reach: 3.0,
    },
  ],
  club_entrance: [
    {
      id: 'ce-enter-club',
      kind: 'club',
      targetCode: 'club',
      position: [0, 0, -6.15],
      rotationY: 0,
      visual: 'club-door',
      color: '#ff006e',
      reach: 3.4,
    },
  ],
  dance_floor: [
    { id: 'df-dance', kind: 'action', targetCode: 'dance', position: [0, 0.05, -2.2], visual: 'dance', color: '#38e8ff', reach: 3.6 },
    { id: 'df-to-bar', kind: 'zone', targetCode: 'bar', position: [-10.8, 0, 5.8], rotationY: Math.PI / 2, visual: 'door', color: '#ffbe0b', reach: 3.6 },
    { id: 'df-to-restroom', kind: 'zone', targetCode: 'club_restroom', position: [-10.8, 0, -7.8], rotationY: Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.6 },
    { id: 'df-to-patio', kind: 'zone', targetCode: 'club_patio', position: [10.8, 0, 6.2], rotationY: -Math.PI / 2, visual: 'door', color: '#6fffe9', reach: 3.6 },
    { id: 'df-to-food', kind: 'zone', targetCode: 'food_stand', position: [0, 0, 10.8], rotationY: Math.PI, visual: 'door', color: '#ff9f1c', reach: 3.6 },
  ],
  bar: [
    { id: 'b-mixer', kind: 'mixer', targetCode: 'mixer', position: [-0.8, 1.2, -1.65], visual: 'mixer', color: '#ffd166', reach: 3.0 },
    { id: 'b-water', kind: 'action', targetCode: 'water', position: [1.4, 1.2, -1.65], visual: 'water', color: '#38e8ff', reach: 3.0 },
    { id: 'b-to-dance', kind: 'zone', targetCode: 'dance_floor', position: [4.42, 0, 0.9], rotationY: -Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.0 },
    { id: 'b-to-restroom', kind: 'zone', targetCode: 'club_restroom', position: [-4.42, 0, 0.9], rotationY: Math.PI / 2, visual: 'door', color: '#8ecae6', reach: 3.0 },
    { id: 'b-to-food', kind: 'zone', targetCode: 'food_stand', position: [0, 0, 3.72], rotationY: Math.PI, visual: 'door', color: '#ff9f1c', reach: 3.0 },
  ],
  club_restroom: [
    { id: 'cr-use', kind: 'action', targetCode: 'restroom', position: [-0.35, 1.0, -2.5], visual: 'restroom', color: '#38e8ff', reach: 3.0 },
    { id: 'cr-to-dance', kind: 'zone', targetCode: 'dance_floor', position: [0, 0, 3.22], rotationY: Math.PI, visual: 'door', color: '#38e8ff', reach: 3.0 },
    { id: 'cr-to-bar', kind: 'zone', targetCode: 'bar', position: [-3.52, 0, 0.8], rotationY: Math.PI / 2, visual: 'door', color: '#ffbe0b', reach: 3.0 },
  ],
  club_patio: [
    { id: 'cp-air', kind: 'action', targetCode: 'fresh-air', position: [-1.8, 0.9, -2.1], visual: 'air', color: '#6fffe9', reach: 3.0 },
    { id: 'cp-to-dance', kind: 'zone', targetCode: 'dance_floor', position: [-4.62, 0, -1.8], rotationY: Math.PI / 2, visual: 'door', color: '#38e8ff', reach: 3.1 },
    { id: 'cp-to-food', kind: 'zone', targetCode: 'food_stand', position: [4.62, 0, 0.6], rotationY: -Math.PI / 2, visual: 'door', color: '#ff9f1c', reach: 3.0 },
    { id: 'cp-to-bar', kind: 'zone', targetCode: 'bar', position: [0, 0, 3.92], rotationY: Math.PI, visual: 'door', color: '#ffbe0b', reach: 3.0 },
  ],
  food_stand: [
    { id: 'fs-food', kind: 'action', targetCode: 'street-food', position: [-0.6, 1.18, -1.7], visual: 'food', color: '#ff9f1c', reach: 2.9 },
    { id: 'fs-water', kind: 'action', targetCode: 'water', position: [0.8, 1.18, -1.7], visual: 'water', color: '#38e8ff', reach: 2.9 },
    { id: 'fs-to-dance', kind: 'zone', targetCode: 'dance_floor', position: [0, 0, 3.82], rotationY: Math.PI, visual: 'door', color: '#38e8ff', reach: 3.0 },
    { id: 'fs-to-bar', kind: 'zone', targetCode: 'bar', position: [-4.32, 0, 0.8], rotationY: Math.PI / 2, visual: 'door', color: '#ffbe0b', reach: 3.0 },
    { id: 'fs-to-patio', kind: 'zone', targetCode: 'club_patio', position: [4.32, 0, 0.8], rotationY: -Math.PI / 2, visual: 'door', color: '#6fffe9', reach: 3.0 },
  ],
};

export const HOLD_INTERACT_MS = 650;

/** Drinking / eating items: used with left mouse click. */
export function isConsumeInteractable(item: {
  kind: InteractableKind;
  targetCode: string;
}): boolean {
  if (item.kind === 'mixer') return true;
  return item.kind === 'action' && (isDrinkCode(item.targetCode) || item.targetCode === 'street-food');
}

/** Grabbing objects / opening doors: hold the E key. */
export function isHoldInteractable(item: { kind: InteractableKind }): boolean {
  return (
    item.kind === 'pickup-id' ||
    item.kind === 'zone' ||
    item.kind === 'board-combi' ||
    item.kind === 'exit-combi' ||
    item.kind === 'club' ||
    item.kind === 'open-phone'
  );
}

export interface ResolvedInteractable extends SpotTemplate {
  label: string;
  subtitle?: string;
  disabled: boolean;
  action?: RunActionView;
  npc?: ZoneNpcView;
  lightOn?: boolean;
}

export function resolveZoneInteractables(
  run: RunView,
  labels: {
    boardCombiLabel: string;
    exitCombiLabel: string;
    enterClubBouncerLabel: string;
    goToPrefix: string;
    talkToPrefix: string;
    affinityLabel: string;
    friendBadge: string;
    hostileBadge: string;
    planFirstDoorTitle: string;
    planFirstDoorSub: string;
    pickupIdLabel: string;
    mixerLabel: string;
    mixerSub: string;
    free: string;
    minutes: string;
    turnOffLightLabel?: string;
    turnOnLightLabel?: string;
    lightOnSub?: string;
    lightOffSub?: string;
    musicLabel?: string;
    musicSub?: string;
  },
  options?: { bedroomLightOn?: boolean },
): ResolvedInteractable[] {
  const templates = ZONE_SPOTS[run.zone] ?? [];
  const resolved: ResolvedInteractable[] = [];
  const hasDrinks = run.availableActions.some((a) => a.isDrink);

  for (const spot of templates) {
    if (spot.kind === 'pickup-id') {
      if (run.hasId) continue;
      resolved.push({
        ...spot,
        label: labels.pickupIdLabel,
        disabled: false,
      });
    } else if (spot.kind === 'mixer') {
      if (!hasDrinks) continue;
      resolved.push({
        ...spot,
        label: labels.mixerLabel,
        subtitle: labels.mixerSub,
        disabled: false,
      });
    } else if (spot.kind === 'action') {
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
    } else if (spot.kind === 'board-combi') {
      if (run.phase !== 'pregame') continue;
      resolved.push({
        ...spot,
        label: labels.boardCombiLabel,
        subtitle: run.hasId && run.hasTicket ? '🚐 DNI ✓ · QR ✓' : '⚠️ Acordate de llevar DNI + QR',
        disabled: false,
      });
    } else if (spot.kind === 'exit-combi') {
      resolved.push({
        ...spot,
        label: labels.exitCombiLabel,
        subtitle: '🏙️ Cuadra del boliche',
        disabled: false,
      });
    } else if (spot.kind === 'music') {
      resolved.push({
        ...spot,
        label: labels.musicLabel ?? 'Equipo de música',
        subtitle: labels.musicSub ?? '🎵 Prender, apagar o cambiar de tema',
        disabled: false,
      });
    } else if (spot.kind === 'club') {
      if (run.phase !== 'pregame') continue;
      resolved.push({
        ...spot,
        label: labels.enterClubBouncerLabel,
        subtitle: run.hasId && run.hasTicket ? '🪪 DNI ✓ · 🎟️ QR ✓' : '⚠️ Control de DNI + QR',
        disabled: false,
      });
    }
  }

  // Dynamic bedroom door: locked until plan chosen -> living room (pregame) OR direct to club!
  if (run.zone === 'bedroom') {
    if (run.plan === 'pending') {
      resolved.push({
        id: 'br-door-locked',
        kind: 'open-phone',
        targetCode: 'phone',
        position: [0, 0, 3.22],
        rotationY: Math.PI,
        visual: 'door',
        color: '#64748b',
        reach: 3.1,
        label: labels.planFirstDoorTitle,
        subtitle: labels.planFirstDoorSub,
        disabled: false,
      });
    } else if (run.plan === 'pregame_friends' || run.plan === 'friends') {
      const livingZone = run.availableZones.find((z) => z.code === 'living_room');
      if (livingZone) {
        resolved.push({
          id: 'br-to-living',
          kind: 'zone',
          targetCode: 'living_room',
          position: [0, 0, 3.22],
          rotationY: Math.PI,
          visual: 'door',
          color: '#9b5de5',
          reach: 3.1,
          label: `${labels.goToPrefix} ${livingZone.label}`,
          disabled: false,
        });
      }
    } else {
      resolved.push({
        id: 'br-to-combi-direct',
        kind: 'board-combi',
        targetCode: 'combi',
        position: [0, 0, 3.22],
        rotationY: Math.PI,
        visual: 'club-door',
        color: '#ff006e',
        reach: 3.2,
        label: labels.boardCombiLabel,
        subtitle: run.hasId && run.hasTicket ? '🚐 DNI ✓ · QR ✓' : '⚠️ Acordate de llevar DNI + QR',
        disabled: false,
      });
    }

    const lightOn = options?.bedroomLightOn ?? true;
    resolved.push({
      id: 'br-light-switch',
      kind: 'light-switch',
      targetCode: 'bedroom-light',
      position: [-0.98, 1.24, 3.28],
      rotationY: Math.PI,
      visual: 'light-switch',
      color: lightOn ? '#ffd166' : '#38e8ff',
      reach: 3.1,
      label: lightOn
        ? (labels.turnOffLightLabel ?? 'Apagar la luz')
        : (labels.turnOnLightLabel ?? 'Prender la luz'),
      subtitle: lightOn
        ? (labels.lightOnSub ?? '💡 Luz del techo encendida')
        : (labels.lightOffSub ?? '🌑 Luz del techo apagada'),
      disabled: false,
      lightOn,
    });
  }

  // Every named NPC in the current room is clickable for individual conversation
  const npcPlacements = ZONE_NPC_PLACEMENTS[run.zone] ?? [];
  const npcMap = new Map((run.zoneNpcs ?? []).map((n) => [n.id, n]));
  for (const placement of npcPlacements) {
    if (run.zoneNpcs && run.zoneNpcs.length > 0 && !npcMap.has(placement.id)) {
      continue;
    }
    const npcState = npcMap.get(placement.id) ?? {
      id: placement.id,
      name: placement.name,
      bio: '',
      greeting: '',
      affinity: 50,
      befriended: false,
      hostile: false,
      talkedTopics: [],
    };
    const statusExtra = npcState.befriended
      ? ` · ★ ${labels.friendBadge}`
      : npcState.hostile
        ? ` · ⚠️ ${labels.hostileBadge}`
        : '';
    resolved.push({
      id: `npc-${placement.id}`,
      kind: 'npc',
      targetCode: placement.id,
      position: [placement.pos[0], 0, placement.pos[2]],
      visual: 'npc-ring',
      color: placement.color,
      reach: placement.reach ?? 2.85,
      npcName: placement.name,
      label: `${labels.talkToPrefix} ${placement.name}`,
      subtitle: `${labels.affinityLabel}: ${npcState.affinity}%${statusExtra}`,
      disabled: false,
      npc: npcState,
    });
  }

  return resolved;
}
