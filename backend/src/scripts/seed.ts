import 'reflect-metadata';
import 'dotenv/config';
import { EntityManager, MikroORM } from '@mikro-orm/postgresql';
import { Archetype } from '../entities/Archetype.entity';
import { Consumable } from '../entities/Consumable.entity';
import { Ending } from '../entities/Ending.entity';
import { GameEvent } from '../entities/GameEvent.entity';
import config from '../mikro-orm.config';
import type { EndingCategory, EventChoice, GameZone, NightPhase } from '../types/game';
import type { LocalizedText } from '../types/i18n';

interface ArchetypeSeed {
  code: string;
  name: LocalizedText;
  description: LocalizedText;
  startingCash: number;
  startingEnergy: number;
  startingHype: number;
  startingFriends: number;
  alcoholMultiplier: number;
  hypeMultiplier: number;
  recoveryMultiplier: number;
  bladderMultiplier: number;
  friendBonusChance: number;
  deescalateBonus: boolean;
}

const ARCHETYPES: ArchetypeSeed[] = [
  {
    code: 'the-social',
    name: { es: 'El Social', en: 'The Social' },
    description: {
      es: 'Arrancás con +2 amigos y conocés gente fácil, pero el alcohol te pega más rápido.',
      en: 'You start with +2 friends and make new ones easily, but alcohol hits you faster.',
    },
    startingCash: 100,
    startingEnergy: 95,
    startingHype: 30,
    startingFriends: 2,
    alcoholMultiplier: 1.15,
    hypeMultiplier: 1.05,
    recoveryMultiplier: 1,
    bladderMultiplier: 1,
    friendBonusChance: 0.2,
    deescalateBonus: false,
  },
  {
    code: 'the-hype',
    name: { es: 'El Manija', en: 'The Hype' },
    description: {
      es: 'Ganás +20% de hype y arrancás con mucha energía, aunque te cansás más rápido.',
      en: 'You gain +20% hype and start energized, though you burn stamina faster.',
    },
    startingCash: 100,
    startingEnergy: 100,
    startingHype: 40,
    startingFriends: 1,
    alcoholMultiplier: 1,
    hypeMultiplier: 1.2,
    recoveryMultiplier: 0.9,
    bladderMultiplier: 1,
    friendBonusChance: 0.05,
    deescalateBonus: false,
  },
  {
    code: 'the-chill',
    name: { es: 'El Tranquilo', en: 'The Chill' },
    description: {
      es: 'El alcohol te sube 15% menos y evitás peleas con facilidad, pero arrancás con menos hype.',
      en: 'Alcohol rises 15% slower and you de-escalate trouble easily, but you start with lower hype.',
    },
    startingCash: 120,
    startingEnergy: 100,
    startingHype: 15,
    startingFriends: 1,
    alcoholMultiplier: 0.85,
    hypeMultiplier: 0.95,
    recoveryMultiplier: 1.05,
    bladderMultiplier: 0.95,
    friendBonusChance: 0,
    deescalateBonus: true,
  },
  {
    code: 'iron-stomach',
    name: { es: 'Estómago de Acero', en: 'Iron Stomach' },
    description: {
      es: 'Te recuperás mucho mejor con agua y comida, pero la vejiga te avisa antes.',
      en: 'You recover much better with water and food, but your bladder fills up faster.',
    },
    startingCash: 110,
    startingEnergy: 100,
    startingHype: 25,
    startingFriends: 1,
    alcoholMultiplier: 0.95,
    hypeMultiplier: 1,
    recoveryMultiplier: 1.25,
    bladderMultiplier: 1.15,
    friendBonusChance: 0,
    deescalateBonus: false,
  },
];

interface ConsumableSeed {
  code: string;
  name: LocalizedText;
  description: LocalizedText;
  zones: GameZone[];
  minutes: number;
  pregameCost: number;
  clubCost: number;
  alcoholDelta: number;
  hypeDelta: number;
  bladderDelta: number;
  energyDelta: number;
  friendChance: number;
  isDrink: boolean;
}

const CONSUMABLES: ConsumableSeed[] = [
  {
    code: 'water',
    name: { es: 'Agua', en: 'Water' },
    description: {
      es: 'Tu mejor aliado para bajar un cambio y seguir la noche.',
      en: 'Your best ally to cool down and keep the night going.',
    },
    zones: ['living_room', 'kitchen', 'combi', 'bar', 'food_stand'],
    minutes: 10,
    pregameCost: 0,
    clubCost: 5,
    alcoholDelta: -14,
    hypeDelta: -2,
    bladderDelta: 15,
    energyDelta: 5,
    friendChance: 0,
    isDrink: true,
  },
  {
    code: 'beer',
    name: { es: 'Cerveza', en: 'Beer' },
    description: {
      es: 'Pinta bien fría. Sube el hype de a poco sin pegarte de golpe.',
      en: 'Ice-cold pint. Boosts hype steadily without hitting too hard.',
    },
    zones: ['living_room', 'kitchen', 'combi', 'bar'],
    minutes: 15,
    pregameCost: 6,
    clubCost: 14,
    alcoholDelta: 12,
    hypeDelta: 10,
    bladderDelta: 20,
    energyDelta: 0,
    friendChance: 0.05,
    isDrink: true,
  },
  {
    code: 'white-wine',
    name: { es: 'Vino blanco', en: 'White wine' },
    description: {
      es: 'Fresco y suave. Se puede cortar con soda o tomar solo.',
      en: 'Crisp and smooth. Mix with soda or drink neat.',
    },
    zones: ['living_room', 'kitchen', 'bar'],
    minutes: 15,
    pregameCost: 9,
    clubCost: 18,
    alcoholDelta: 14,
    hypeDelta: 12,
    bladderDelta: 15,
    energyDelta: -1,
    friendChance: 0.05,
    isDrink: true,
  },
  {
    code: 'red-wine',
    name: { es: 'Vino tinto', en: 'Red wine' },
    description: {
      es: 'Con cuerpo. Elegí cuánta gaseosa le ponés o mandalo puro.',
      en: 'Full-bodied. Pick your soda ratio or pour it neat.',
    },
    zones: ['living_room', 'kitchen', 'bar'],
    minutes: 15,
    pregameCost: 9,
    clubCost: 18,
    alcoholDelta: 16,
    hypeDelta: 13,
    bladderDelta: 14,
    energyDelta: -2,
    friendChance: 0.05,
    isDrink: true,
  },
  {
    code: 'fernet',
    name: { es: 'Fernet', en: 'Fernet' },
    description: {
      es: 'El clásico de la previa. Regulá el porcentaje de Coca-Cola a tu gusto.',
      en: 'The pre-game classic. Dial in the exact Cola mix ratio.',
    },
    zones: ['living_room', 'kitchen', 'combi', 'bar'],
    minutes: 15,
    pregameCost: 10,
    clubCost: 20,
    alcoholDelta: 20,
    hypeDelta: 16,
    bladderDelta: 14,
    energyDelta: -2,
    friendChance: 0.08,
    isDrink: true,
  },
  {
    code: 'vodka',
    name: { es: 'Vodka', en: 'Vodka' },
    description: {
      es: 'Pega fuerte. Cortalo con jugo o arriesgate a tomarlo puro.',
      en: 'Hits hard. Mix it with juice or risk pouring it neat.',
    },
    zones: ['living_room', 'kitchen', 'combi', 'bar'],
    minutes: 15,
    pregameCost: 12,
    clubCost: 24,
    alcoholDelta: 26,
    hypeDelta: 19,
    bladderDelta: 11,
    energyDelta: -4,
    friendChance: 0.05,
    isDrink: true,
  },
  {
    code: 'energy-drink',
    name: { es: 'Energizante', en: 'Energy drink' },
    description: {
      es: 'Te devuelve la batería cuando el cuerpo pide cama.',
      en: 'Recharges your battery when your body asks for bed.',
    },
    zones: ['living_room', 'kitchen', 'combi', 'bar'],
    minutes: 10,
    pregameCost: 8,
    clubCost: 16,
    alcoholDelta: 0,
    hypeDelta: 8,
    bladderDelta: 12,
    energyDelta: 25,
    friendChance: 0,
    isDrink: true,
  },
  {
    code: 'street-food',
    name: { es: 'Comida / Pizza / Pancho', en: 'Food / Pizza / Hot dog' },
    description: {
      es: 'Absorbe alcohol y te devuelve energía para aguantar hasta las 6.',
      en: 'Soaks up alcohol and restores energy to make it to 6 AM.',
    },
    zones: ['living_room', 'kitchen', 'food_stand'],
    minutes: 20,
    pregameCost: 5,
    clubCost: 18,
    alcoholDelta: -22,
    hypeDelta: 4,
    bladderDelta: 0,
    energyDelta: 20,
    friendChance: 0.05,
    isDrink: false,
  },
  {
    code: 'dance',
    name: { es: 'Bailar', en: 'Dance' },
    description: {
      es: 'Lo que más hype da. Gasta energía pero podés hacer amigos.',
      en: 'Top hype booster. Costs energy, great chance to meet people.',
    },
    zones: ['living_room', 'dance_floor'],
    minutes: 25,
    pregameCost: 0,
    clubCost: 0,
    alcoholDelta: -5,
    hypeDelta: 18,
    bladderDelta: 5,
    energyDelta: -15,
    friendChance: 0.25,
    isDrink: false,
  },
  {
    code: 'socialize',
    name: { es: 'Charlar y conocer gente', en: 'Chat & socialize' },
    description: {
      es: 'Sumás amigos para multiplicar tu hype y cuidarte en grupo.',
      en: 'Make friends to multiply hype and keep each other safe.',
    },
    zones: ['living_room', 'pregame_patio', 'dance_floor', 'bar', 'club_patio'],
    minutes: 20,
    pregameCost: 0,
    clubCost: 0,
    alcoholDelta: -4,
    hypeDelta: 12,
    bladderDelta: 5,
    energyDelta: -5,
    friendChance: 0.5,
    isDrink: false,
  },
  {
    code: 'restroom',
    name: { es: 'Ir al baño', en: 'Use restroom' },
    description: {
      es: 'Vaciás la vejiga. En el boliche puede haber fila.',
      en: 'Empties your bladder. At the club there might be a line.',
    },
    zones: ['pregame_restroom', 'club_restroom'],
    minutes: 15,
    pregameCost: 0,
    clubCost: 0,
    alcoholDelta: -3,
    hypeDelta: -2,
    bladderDelta: -100,
    energyDelta: 5,
    friendChance: 0.05,
    isDrink: false,
  },
  {
    code: 'fresh-air',
    name: { es: 'Tomar aire fresco', en: 'Get fresh air' },
    description: {
      es: 'Despejás la cabeza, bajás alcohol y recuperás energía.',
      en: 'Clear your head, drop alcohol, and recover some energy.',
    },
    zones: ['pregame_patio', 'club_patio'],
    minutes: 20,
    pregameCost: 0,
    clubCost: 0,
    alcoholDelta: -12,
    hypeDelta: -5,
    bladderDelta: 0,
    energyDelta: 12,
    friendChance: 0.1,
    isDrink: false,
  },
];

interface EndingSeed {
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  category: EndingCategory;
}

const ENDINGS: EndingSeed[] = [
  {
    code: 'legend-of-the-night',
    title: { es: 'Leyenda de la Noche', en: 'Legend of the Night' },
    description: {
      es: 'Llegaste a las 6:00 AM con un grupo gigante, el hype por las nubes y sin quebrar.',
      en: 'You made it to 6:00 AM with a huge squad, sky-high hype, and totally intact.',
    },
    category: 'victory',
  },
  {
    code: 'smooth-operator',
    title: { es: 'Control Total', en: 'Smooth Operator' },
    description: {
      es: 'Disfrutaste toda la noche con la cabeza fría, buen hype y cero resaca.',
      en: 'You enjoyed the whole night with a clear head, great hype, and zero hangover.',
    },
    category: 'victory',
  },
  {
    code: 'the-survivor',
    title: { es: 'Sobreviviente al Límite', en: 'The Survivor' },
    description: {
      es: 'Llegaste a las 6:00 AM raspando, pero llegaste. A dormir 12 horas.',
      en: 'You barely scraped through to 6:00 AM, but you made it. Time to sleep 12 hours.',
    },
    category: 'victory',
  },
  {
    code: 'quiet-night',
    title: { es: 'Noche Tranquila', en: 'Quiet Night' },
    description: {
      es: 'Sano, salvo y sin drama. No fue la fiesta del siglo, pero mañana estás fresco.',
      en: 'Safe, sound, and drama-free. Not the party of the century, but tomorrow feels great.',
    },
    category: 'victory',
  },
  {
    code: 'black-out',
    title: { es: 'Black Out', en: 'Black Out' },
    description: {
      es: 'Te pasaste de largo. Te pidieron un auto antes de tiempo y perdiste el resto de la noche.',
      en: 'You crossed the line. Someone called you a ride home early and your night is over.',
    },
    category: 'defeat',
  },
  {
    code: 'bathroom-emergency',
    title: { es: 'Emergencia de Baño', en: 'Bathroom Emergency' },
    description: {
      es: 'No aguantaste más la vejiga y tuviste que abandonar la fiesta a las corridas.',
      en: "Your bladder couldn't take it anymore and you had to sprint straight home.",
    },
    category: 'defeat',
  },
  {
    code: 'asleep-on-couch',
    title: { es: 'Dormido en el Sillón', en: 'Asleep on the Couch' },
    description: {
      es: 'Te quedaste sin batería y te dormiste en el primer rincón que encontraste.',
      en: 'Your energy hit zero and you knocked out in the very first corner you found.',
    },
    category: 'defeat',
  },
  {
    code: 'kicked-out',
    title: { es: 'Afuera por el Patovica', en: 'Kicked Out by Security' },
    description: {
      es: 'Un cruce se fue de mambo y seguridad te acompañó amablemente a la salida.',
      en: 'A tense moment got out of hand and security politely escorted you to the exit.',
    },
    category: 'defeat',
  },
  {
    code: 'er-visit',
    title: { es: 'Noche en la Guardia', en: 'ER Visit' },
    description: {
      es: 'Estabas solo y muy pasado cuando se armó pelea. Terminaste la noche en la guardia.',
      en: 'You were alone and too drunk when a fight broke out. Your night ended at the ER.',
    },
    category: 'defeat',
  },
  {
    code: 'no-id',
    title: { es: 'Sin DNI No Pasás', en: 'No ID, No Entry' },
    description: {
      es: 'Te tomaste el bondi con toda la onda pero dejaste el DNI en la mesa de luz. El patovica no te dejó pasar.',
      en: 'You rode the bus all hyped up only to leave your ID on your nightstand. The bouncer turned you away.',
    },
    category: 'defeat',
  },
  {
    code: 'no-ticket',
    title: { es: 'Te Olvidaste la Entrada', en: 'Forgot the Ticket' },
    description: {
      es: 'Llegaste a la puerta sin el QR comprado en el celular. Te quedaste afuera escuchando los bajos desde la vereda.',
      en: 'You showed up without a QR ticket on your phone. Stuck outside listening to the bass from the sidewalk.',
    },
    category: 'defeat',
  },
];

interface GameEventSeed {
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  phases: NightPhase[];
  zones: GameZone[];
  minAlcohol: number;
  maxAlcohol: number;
  minMinute: number;
  maxMinute: number;
  weight: number;
  choices: EventChoice[];
}

const EVENTS: GameEventSeed[] = [
  {
    code: 'tense-bump',
    title: { es: 'Choque en el medio del boliche', en: 'Tense bump in the crowd' },
    description: {
      es: 'Alguien te choca fuerte, se le cae el vaso y se da vuelta re caliente a buscarte pelea.',
      en: 'Someone bumps into you hard, spills their drink, and turns around looking for a fight.',
    },
    phases: ['club'],
    zones: ['dance_floor', 'bar'],
    minAlcohol: 20,
    maxAlcohol: 100,
    minMinute: 120,
    maxMinute: 460,
    weight: 16,
    choices: [
      {
        code: 'apologize-calmly',
        label: {
          es: 'Pedir disculpas tranquilo (alcohol < 50%)',
          en: 'Apologize calmly (alcohol < 50%)',
        },
        outcomeText: {
          es: 'Con la cabeza fría bajaste la tensión en segundos. Todo en paz.',
          en: 'With a clear head you cooled things down in seconds. All good.',
        },
        requiresMaxAlcohol: 49,
        minutesDelta: 10,
        hypeDelta: 4,
      },
      {
        code: 'friends-step-in',
        label: {
          es: 'Tus amigos te frenan y te sacan (2+ amigos)',
          en: 'Friends pull you back (2+ friends)',
        },
        outcomeText: {
          es: 'Tu grupo se metió al toque, calmó las aguas y te acercó un vaso de agua.',
          en: 'Your squad stepped right in, defused the moment, and handed you some water.',
        },
        requiresMinFriends: 2,
        minutesDelta: 15,
        alcoholDelta: -8,
        hypeDelta: -4,
        bladderDelta: 10,
      },
      {
        code: 'dodge-to-patio',
        label: { es: 'Escabullirte rápido al patio', en: 'Slip away to the patio' },
        outcomeText: {
          es: 'Evitaste el quilombo raspando, pero te comiste un mal momento y perdiste tiempo.',
          en: 'You dodged the trouble, but it killed the vibe and cost you time.',
        },
        minutesDelta: 30,
        hypeDelta: -14,
        energyDelta: -10,
      },
      {
        code: 'argue-back',
        label: { es: 'Contestarle de mala manera', en: 'Snap back at them' },
        outcomeText: {
          es: 'La discusión escaló rápido y seguridad apareció al segundo.',
          en: 'The argument escalated fast and security showed up in seconds.',
        },
        endingCode: 'kicked-out',
      },
    ],
  },
  {
    code: 'solo-brawl-risk',
    title: { es: 'Noche picante a la salida de la barra', en: 'Heated moment near the bar' },
    description: {
      es: 'Estás muy pasado y te quedaste lejos de tus amigos. Dos personas empiezan a gritarte.',
      en: "You're way too drunk and drifted away from your friends. Two people start yelling at you.",
    },
    phases: ['club'],
    zones: ['bar', 'dance_floor', 'club_patio'],
    minAlcohol: 70,
    maxAlcohol: 100,
    minMinute: 180,
    maxMinute: 460,
    weight: 14,
    choices: [
      {
        code: 'friends-rescue',
        label: {
          es: 'Aparecen tus amigos a rescatarte (3+ amigos)',
          en: 'Your friends show up to rescue you (3+ friends)',
        },
        outcomeText: {
          es: 'Justo a tiempo. Te abrazaron, pidieron disculpas y te llevaron a tomar aire.',
          en: 'Just in time. They grabbed you, apologized, and walked you out for fresh air.',
        },
        requiresMinFriends: 3,
        minutesDelta: 20,
        alcoholDelta: -12,
        energyDelta: 5,
      },
      {
        code: 'walk-away-fast',
        label: { es: 'Buscar al de seguridad e irte de ahí', en: 'Walk straight toward security' },
        outcomeText: {
          es: 'Safaste de un golpe, aunque el de seguridad te vio mal y te pidió que te retires.',
          en: 'You avoided getting hurt, though security noticed your state and asked you to leave.',
        },
        endingCode: 'kicked-out',
      },
      {
        code: 'stay-and-fight',
        label: { es: 'Quedarte a hacerte el valiente', en: 'Stand your ground' },
        outcomeText: {
          es: 'Muy mala decisión estando solo y pasado. Terminaste la noche en la guardia.',
          en: 'Terrible call while alone and wasted. Your night ended at the ER.',
        },
        endingCode: 'er-visit',
      },
    ],
  },
  {
    code: 'restroom-line',
    title: { es: 'Fila eterna en el baño', en: 'Endless restroom line' },
    description: {
      es: 'La fila da la vuelta a la esquina, pero la gente atrás tuyo está charlando de buen humor.',
      en: 'The line wraps around the corner, though the people behind you are super friendly.',
    },
    phases: ['club'],
    zones: ['club_restroom'],
    minAlcohol: 0,
    maxAlcohol: 100,
    minMinute: 90,
    maxMinute: 460,
    weight: 14,
    choices: [
      {
        code: 'chat-in-line',
        label: { es: 'Hacer sociales mientras esperás', en: 'Chat while waiting' },
        outcomeText: {
          es: 'Se te pasó volando y pegaste buena onda con alguien nuevo.',
          en: 'Time flew by and you hit it off with someone new.',
        },
        minutesDelta: 15,
        hypeDelta: 8,
        friendsDelta: 1,
      },
      {
        code: 'hold-it-and-leave',
        label: { es: 'Aguantar e irte a la pista', en: 'Hold it and head back' },
        outcomeText: {
          es: 'Ahorraste tiempo, pero la vejiga te lo va a recordar pronto.',
          en: 'Saved time, though your bladder will remind you soon.',
        },
        bladderDelta: 20,
      },
    ],
  },
  {
    code: 'friend-brings-water',
    title: { es: 'Rescate hidratante', en: 'Hydration rescue' },
    description: {
      es: 'Un amigo te ve un poco mareado y te aparece con una botella de agua bien fría.',
      en: 'A friend spots you looking a bit dizzy and hands you an ice-cold bottle of water.',
    },
    phases: ['pregame', 'club'],
    zones: ['living_room', 'dance_floor', 'bar', 'club_patio'],
    minAlcohol: 45,
    maxAlcohol: 99,
    minMinute: 60,
    maxMinute: 460,
    weight: 14,
    choices: [
      {
        code: 'drink-it',
        label: { es: 'Aceptarla y agradecerle', en: 'Drink it and say thanks' },
        outcomeText: {
          es: 'Un verdadero héroe sin capa. Volvés a sentirte humano.',
          en: 'A true unsung hero. You feel human again.',
        },
        alcoholDelta: -16,
        bladderDelta: 15,
        energyDelta: 10,
      },
      {
        code: 'pass-it',
        label: { es: 'Decir "estoy re bien" y seguir', en: 'Say "I am totally fine"' },
        outcomeText: {
          es: 'Te quedaste con el orgullo intacto, aunque la cabeza sigue dando vueltas.',
          en: 'Pride intact, though the room is still spinning.',
        },
        hypeDelta: 4,
        alcoholDelta: 4,
      },
    ],
  },
  {
    code: 'dj-plays-banger',
    title: { es: 'Sonó TU tema favorito', en: 'Your favorite song just dropped' },
    description: {
      es: 'El DJ pone ese clásico que todo el mundo se sabe de memoria. La pista explota.',
      en: 'The DJ drops that classic everyone knows by heart. The dance floor erupts.',
    },
    phases: ['pregame', 'club'],
    zones: ['living_room', 'dance_floor'],
    minAlcohol: 0,
    maxAlcohol: 95,
    minMinute: 30,
    maxMinute: 460,
    weight: 15,
    choices: [
      {
        code: 'go-all-out',
        label: { es: 'Dejar la vida cantando y saltando', en: 'Go all out singing and jumping' },
        outcomeText: {
          es: 'Momento inolvidable. Tres personas te chocaron los cinco.',
          en: 'Unforgettable moment. Three strangers high-fived you.',
        },
        hypeDelta: 22,
        energyDelta: -14,
        friendsDelta: 1,
      },
      {
        code: 'vibe-calmly',
        label: { es: 'Disfrutarlo tranqui para guardar aire', en: 'Vibe calmly to save energy' },
        outcomeText: {
          es: 'La pasaste genial sin fundirte.',
          en: 'Great time without burning out.',
        },
        hypeDelta: 10,
      },
    ],
  },
  {
    code: 'surprise-round',
    title: { es: 'Ronda gratis en la mesa', en: 'Surprise free round' },
    description: {
      es: 'Alguien cumple años y reparte una ronda gratis para todos los que están cerca.',
      en: "It's someone's birthday and they hand out a free round to everyone nearby.",
    },
    phases: ['pregame', 'club'],
    zones: ['living_room', 'kitchen', 'bar'],
    minAlcohol: 0,
    maxAlcohol: 95,
    minMinute: 0,
    maxMinute: 420,
    weight: 12,
    choices: [
      {
        code: 'toast-and-drink',
        label: { es: '¡Feliz cumple! Tomarlo de una', en: 'Happy birthday! Drink it' },
        outcomeText: {
          es: 'Aplausos generales, risas y un golpe extra de alcohol.',
          en: 'Cheers all around, laughs, and an extra kick of alcohol.',
        },
        alcoholDelta: 20,
        hypeDelta: 14,
        bladderDelta: 12,
        friendsDelta: 1,
      },
      {
        code: 'toast-with-water',
        label: { es: 'Brindar con agua o un sorbito', en: 'Toast with water or a tiny sip' },
        outcomeText: {
          es: 'Nadie se ofendió, igual te sumaste al brindis y te cuidaste.',
          en: 'Nobody minded—you still joined the toast and stayed sharp.',
        },
        alcoholDelta: 3,
        hypeDelta: 8,
        friendsDelta: 1,
      },
    ],
  },
  {
    code: 'lost-bill',
    title: { es: 'Billete volando en el piso', en: 'Mystery bill on the floor' },
    description: {
      es: 'Mientras caminás ves un billete tirado cerca de una silla vacía. No parece ser de nadie.',
      en: 'While walking you spot cash near an empty chair. Nobody around seems to notice.',
    },
    phases: ['pregame', 'club'],
    zones: ['living_room', 'bar', 'club_patio', 'food_stand'],
    minAlcohol: 0,
    maxAlcohol: 90,
    minMinute: 0,
    maxMinute: 440,
    weight: 8,
    choices: [
      {
        code: 'keep-it',
        label: { es: 'Guardarlo para el pancho de la salida', en: 'Keep it for late-night food' },
        outcomeText: {
          es: 'La noche te regaló un alivio para el bolsillo.',
          en: 'The night just gave your wallet a nice boost.',
        },
        cashDelta: 25,
        hypeDelta: 5,
      },
      {
        code: 'ask-around',
        label: { es: 'Preguntar si a alguien se le cayó', en: 'Ask if anyone dropped it' },
        outcomeText: {
          es: 'Era de un chico de al lado. Te agradeció mil y se quedó charlando con vos.',
          en: 'It belonged to someone nearby. They thanked you and hung out with you.',
        },
        hypeDelta: 12,
        friendsDelta: 1,
      },
    ],
  },
  {
    code: 'pregame-playlist-debate',
    title: { es: 'Te pasan el Bluetooth', en: 'They pass you the aux' },
    description: {
      es: 'Todos se dan vuelta y te dicen: "Poné un tema vos, no nos defraudes".',
      en: 'Everyone turns around: "Put on a track—do not let us down."',
    },
    phases: ['pregame'],
    zones: ['living_room'],
    minAlcohol: 0,
    maxAlcohol: 80,
    minMinute: 0,
    maxMinute: 180,
    weight: 14,
    choices: [
      {
        code: 'crowd-pleaser',
        label: { es: 'Ir a lo seguro con un hit infalible', en: 'Play a guaranteed crowd-pleaser' },
        outcomeText: {
          es: 'Éxito total. Te nombraron DJ oficial de la previa.',
          en: 'Total hit. You are officially the pre-game DJ.',
        },
        hypeDelta: 16,
        friendsDelta: 1,
      },
      {
        code: 'weird-remix',
        label: { es: 'Mandar un remix bizarro de meme', en: 'Drop a bizarre meme remix' },
        outcomeText: {
          es: 'Dos segundos de silencio... y después se tentaron todos de risa.',
          en: 'Two seconds of silence... then everyone bursts out laughing.',
        },
        hypeDelta: 12,
      },
    ],
  },
  {
    code: 'old-classmate',
    title: { es: 'Ex Compañero de Secundaria', en: 'Old High School Classmate' },
    description: {
      es: 'Alguien te grita tu nombre desde el medio de la pista. ¡Era un compañero que no veías hace años!',
      en: 'Someone shouts your name across the dance floor. An old classmate you have not seen in years!',
    },
    phases: ['club'],
    zones: ['dance_floor', 'bar', 'club_patio'],
    minAlcohol: 0,
    maxAlcohol: 100,
    minMinute: 60,
    maxMinute: 460,
    weight: 4,
    choices: [
      {
        code: 'hug-and-hang',
        label: {
          es: 'Abrazarlo y sumarlo a tu grupo',
          en: 'Hug them and invite them to your squad',
        },
        outcomeText: {
          es: '¡Qué buen reencuentro! Se pusieron al día a los gritos.',
          en: 'Awesome reunion! You caught up shouting over the music.',
        },
        hypeDelta: 14,
        friendsDelta: 1,
        minutesDelta: 15,
      },
      {
        code: 'quick-wave',
        label: { es: 'Saludar rápido y seguir bailando', en: 'Wave quickly and keep dancing' },
        outcomeText: {
          es: 'Buena onda, cero pérdida de tiempo.',
          en: 'Good vibes, zero time wasted.',
        },
        hypeDelta: 6,
        minutesDelta: 5,
      },
    ],
  },
  {
    code: 'dj-favorite-track',
    title: { es: 'El DJ Pone Tu Tema', en: 'DJ Drops Your Anthem' },
    description: {
      es: 'Bajan las luces, se prenden las barras LED y suena ESE tema que te sabés de memoria.',
      en: 'The lights dim, the LED tunnel ignites, and THAT track you know by heart drops.',
    },
    phases: ['club'],
    zones: ['dance_floor'],
    minAlcohol: 0,
    maxAlcohol: 90,
    minMinute: 90,
    maxMinute: 470,
    weight: 5,
    choices: [
      {
        code: 'go-all-out',
        label: { es: 'Dejar la vida en la pista', en: 'Go all out on the floor' },
        outcomeText: {
          es: 'La rompiste toda. Un par de desconocidos te chocaron los cinco.',
          en: 'You crushed it. Strangers high-fived you all around.',
        },
        hypeDelta: 24,
        energyDelta: -14,
        friendsDelta: 1,
      },
      {
        code: 'vibe-calm',
        label: { es: 'Cantarlo tranqui guardando energía', en: 'Sing along and save energy' },
        outcomeText: {
          es: 'Lo disfrutaste sin quedarte sin aire.',
          en: 'Enjoyed it without burning out.',
        },
        hypeDelta: 12,
        energyDelta: -4,
      },
    ],
  },
  {
    code: 'free-shot-offer',
    title: { es: 'Ronda de Shots Gratis', en: 'Free Shot Round' },
    description: {
      es: 'Un grupo que festeja un cumpleaños te acerca un shot de vodka para brindar.',
      en: 'A birthday crew hands you a free vodka shot for a toast.',
    },
    phases: ['club'],
    zones: ['bar', 'dance_floor'],
    minAlcohol: 10,
    maxAlcohol: 95,
    minMinute: 100,
    maxMinute: 450,
    weight: 4,
    choices: [
      {
        code: 'take-shot',
        label: { es: '¡Fondo blanco por el cumple!', en: 'Down it for the birthday!' },
        outcomeText: {
          es: 'Te quemó la garganta, pero todos te aplaudieron.',
          en: 'Burned your throat, but everyone cheered.',
        },
        alcoholDelta: 22,
        hypeDelta: 18,
        bladderDelta: 10,
        friendsDelta: 1,
      },
      {
        code: 'toast-water',
        label: { es: 'Brindar y cambiarlo por agua', en: 'Toast and swap it for water' },
        outcomeText: {
          es: 'Nadie se dio cuenta y tu yo de mañana te lo agradece.',
          en: 'Nobody noticed, and tomorrow-you says thanks.',
        },
        alcoholDelta: -6,
        hypeDelta: 6,
      },
    ],
  },
  {
    code: 'group-photo',
    title: { es: 'Foto Grupal del Recuerdo', en: 'Squad Photo Time' },
    description: {
      es: 'Pasa el fotógrafo del boliche y tus amigos te llaman para salir adelante.',
      en: 'The club photographer walks by and your friends wave you to the front.',
    },
    phases: ['club'],
    zones: ['dance_floor', 'bar', 'club_patio'],
    minAlcohol: 0,
    maxAlcohol: 100,
    minMinute: 120,
    maxMinute: 460,
    weight: 3,
    choices: [
      {
        code: 'epic-pose',
        label: { es: 'Tirar pose épica con todos', en: 'Strike an epic pose' },
        outcomeText: {
          es: 'Fotón para subir a historias mañana.',
          en: 'Absolute banger photo for tomorrow.',
        },
        hypeDelta: 15,
        minutesDelta: 10,
      },
      {
        code: 'hide-back',
        label: { es: 'Mejor me quedo atrás', en: 'Stay in the back' },
        outcomeText: {
          es: 'Perfil bajo, igual saliste con buena onda.',
          en: 'Low profile, still good vibes.',
        },
        hypeDelta: 5,
      },
    ],
  },
  {
    code: 'ice-run-out',
    title: { es: 'Se Acaba el Hielo en la Previa', en: 'Running Out of Ice' },
    description: {
      es: 'Abren el freezer y quedan dos cubitos contados para el fernet.',
      en: 'Someone opens the freezer and there are literally two ice cubes left.',
    },
    phases: ['pregame'],
    zones: ['kitchen', 'living_room'],
    minAlcohol: 0,
    maxAlcohol: 70,
    minMinute: 15,
    maxMinute: 180,
    weight: 4,
    choices: [
      {
        code: 'buy-ice',
        label: {
          es: 'Bajar al kiosco a comprar hielo ($6)',
          en: 'Grab ice from the corner store ($6)',
        },
        requiresMinCash: 6,
        outcomeText: {
          es: 'Héroe oficial de la previa. ¡Fernet helado para todos!',
          en: 'Official hero of the pre-game. Ice-cold drinks for everyone!',
        },
        cashDelta: -6,
        hypeDelta: 18,
        friendsDelta: 1,
        minutesDelta: 15,
      },
      {
        code: 'skip-ice',
        label: { es: 'Tomarlo así nomás natural', en: 'Drink it room temp' },
        outcomeText: {
          es: 'Todos se quejaron un poco, pero la previa siguió.',
          en: 'Everyone complained a bit, but the party kept rolling.',
        },
        hypeDelta: -4,
      },
    ],
  },
  {
    code: 'lost-squad',
    title: { es: 'Perdiste a Tu Grupo en la Pista', en: 'Lost Your Squad in the Crowd' },
    description: {
      es: 'Te diste vuelta un segundo por las luces y desaparecieron todos entre la multitud.',
      en: 'You turned around for one second and everyone vanished into the crowd.',
    },
    phases: ['club'],
    zones: ['dance_floor'],
    minAlcohol: 25,
    maxAlcohol: 100,
    minMinute: 140,
    maxMinute: 460,
    weight: 4,
    choices: [
      {
        code: 'search-vip',
        label: { es: 'Buscarlos cerca de la barra', en: 'Look for them near the bar' },
        outcomeText: {
          es: '¡Ahí estaban pidiendo agua! Te salvaron la noche.',
          en: 'Found them grabbing water! Crisis averted.',
        },
        hypeDelta: 8,
        minutesDelta: 15,
      },
      {
        code: 'stay-and-dance',
        label: {
          es: 'Seguir bailando solo y hacer amigos nuevos',
          en: 'Keep dancing and meet new people',
        },
        requiresMaxAlcohol: 65,
        outcomeText: {
          es: 'Te sumaste a un grupo copado al lado del escenario.',
          en: 'You joined a super friendly crew near the stage.',
        },
        hypeDelta: 16,
        friendsDelta: 1,
        minutesDelta: 10,
      },
    ],
  },
];

async function upsertByCode<T extends { code: string }>(
  em: EntityManager,
  entityClass: new () => T,
  items: Array<Omit<T, 'id'>>,
): Promise<void> {
  for (const data of items) {
    const existing = await em.findOne(entityClass, { code: data.code } as never);
    if (existing) {
      em.assign(existing as object, data as object);
    } else {
      em.create(entityClass as never, data as never);
    }
  }
}

export async function runSeed(em: EntityManager): Promise<void> {
  await upsertByCode(em, Archetype, ARCHETYPES);
  await upsertByCode(em, Consumable, CONSUMABLES);
  await em.nativeDelete(Consumable, { code: 'strong-drink' });
  await upsertByCode(em, Ending, ENDINGS);
  await upsertByCode(em, GameEvent, EVENTS);
  await em.flush();
}

async function main(): Promise<void> {
  const orm = await MikroORM.init(config);
  try {
    await runSeed(orm.em.fork());
    console.log(
      `Seed completed: ${ARCHETYPES.length} archetypes, ${CONSUMABLES.length} consumables, ` +
        `${ENDINGS.length} endings, ${EVENTS.length} events.`,
    );
  } finally {
    await orm.close(true);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
