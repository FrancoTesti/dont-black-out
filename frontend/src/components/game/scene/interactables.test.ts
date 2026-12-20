import { describe, expect, it } from 'vitest';
import type { RunView } from '@/types/api';
import {
  isConsumeInteractable,
  isHoldInteractable,
  resolveZoneInteractables,
} from './interactables';

const baseRun: RunView = {
  id: 1,
  status: 'active',
  phase: 'pregame',
  plan: 'pending',
  zone: 'bedroom',
  zoneLabel: 'Tu habitación',
  turnCount: 0,
  clock: '22:00',
  hasId: false,
  hasTicket: false,
  clubEntryFee: 15,
  madeNewFriend: false,
  lastMessage: '',
  stats: {
    alcohol: 0,
    hype: 40,
    bladder: 10,
    energy: 100,
    cash: 100,
    friends: 1,
    score: 720,
  },
  availableZones: [],
  availableActions: [],
  zoneNpcs: [],
  pendingEvent: null,
};

const baseLabels = {
  boardCombiLabel: 'Board combi',
  exitCombiLabel: 'Exit combi',
  enterClubBouncerLabel: 'Enter club',
  goToPrefix: 'Go to:',
  talkToPrefix: 'Talk to',
  affinityLabel: 'Affinity',
  friendBadge: 'Friend',
  hostileBadge: 'Hostile',
  planFirstDoorTitle: 'Bedroom door',
  planFirstDoorSub: 'Organize plan first',
  pickupIdLabel: 'Pick up ID',
  mixerLabel: 'Mix drink',
  mixerSub: 'Drinks',
  free: 'Free',
  minutes: 'min',
  turnOffLightLabel: 'Apagar la luz',
  turnOnLightLabel: 'Prender la luz',
  lightOnSub: '💡 Luz del techo encendida',
  lightOffSub: '🌑 Luz del techo apagada',
};

describe('resolveZoneInteractables - bedroom light switch', () => {
  it('places the light switch next to the bedroom door, starting ON and toggling with E', () => {
    const itemsOn = resolveZoneInteractables(baseRun, baseLabels);
    const switchOn = itemsOn.find((item) => item.id === 'br-light-switch');

    expect(switchOn).toBeDefined();
    expect(switchOn?.kind).toBe('light-switch');
    expect(switchOn?.lightOn).toBe(true);
    expect(switchOn?.label).toBe('Apagar la luz');
    expect(isHoldInteractable(switchOn!)).toBe(false);
    expect(isConsumeInteractable(switchOn!)).toBe(false);

    const itemsOff = resolveZoneInteractables(baseRun, baseLabels, { bedroomLightOn: false });
    const switchOff = itemsOff.find((item) => item.id === 'br-light-switch');

    expect(switchOff?.lightOn).toBe(false);
    expect(switchOff?.label).toBe('Prender la luz');
  });
});
