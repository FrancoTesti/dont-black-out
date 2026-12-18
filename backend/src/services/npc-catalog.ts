import type { GameZone, NpcTopic } from '../types/game';
import type { LocalizedText } from '../types/i18n';

export interface TopicReaction {
  affinityDelta: number;
  hypeDelta: number;
  playerLine: LocalizedText;
  reply: LocalizedText;
}

export interface NpcProfile {
  id: string;
  name: string;
  zones: GameZone[];
  initialAffinity: number;
  temperament: 'chill' | 'normal' | 'hothead';
  bio: LocalizedText;
  greeting: LocalizedText;
  favoriteTopics: NpcTopic[];
  dislikedTopics: NpcTopic[];
  customReplies?: Partial<Record<NpcTopic, LocalizedText>>;
}

const DEFAULT_PLAYER_LINES: Record<NpcTopic, LocalizedText> = {
  football: {
    es: '¿Viste el partido de esta semana? Qué locura cómo se definió sobre la hora.',
    en: 'Did you catch the match this week? Crazy last-minute finish.',
  },
  university: {
    es: '¿Cómo venís con la facultad y los parciales este cuatrimestre?',
    en: 'How are university classes and midterms treating you this semester?',
  },
  school: {
    es: '¿Te acordás de las épocas de la escuela y el viaje de egresados?',
    en: 'Remember high school days and our graduation trip?',
  },
  music: {
    es: 'Tremendo el set que está tirando el DJ con las luces LED hoy, ¿no?',
    en: 'The DJ set and these LED lights tonight are insane, right?',
  },
  vibe: {
    es: '¡Qué buena onda cruzarte hoy! La noche recién arranca.',
    en: 'Awesome running into you tonight! The night is just getting started.',
  },
  rude: {
    es: 'Qué embole hablar con vos, encima mirá la facha espantosa que trajiste hoy.',
    en: 'Talking to you is a bore, and look at that awful outfit you wore tonight.',
  },
};

export const NPC_PROFILES: Record<string, NpcProfile> = {
  santi: {
    id: 'santi',
    name: 'Santi',
    zones: ['living_room', 'combi', 'dance_floor'],
    initialAffinity: 66,
    temperament: 'chill',
    bio: {
      es: 'Tu amigo del grupo · Fanático del fútbol y estudiante de Sistemas',
      en: 'Your squad buddy · Die-hard football fan & CS student',
    },
    greeting: {
      es: '¡Hermano! Qué noche se armó, decime que hoy llegamos a las 6 sin quebrar.',
      en: 'Bro! What a night, tell me we are making it to 6 AM without blacking out.',
    },
    favoriteTopics: ['football', 'university'],
    dislikedTopics: [],
    customReplies: {
      football: {
        es: '¡Olvidate! Ese gol al ángulo lo grité tanto que quedé disfónico. Este año damos la vuelta.',
        en: 'No doubt! I screamed so loud at that top-corner goal I lost my voice.',
      },
      university: {
        es: 'Aprobé Algoritmos y Base de Datos raspando, hoy se festeja fuerte pero con agua en el medio.',
        en: 'Barely passed Algorithms and Databases, tonight we celebrate smart with water breaks.',
      },
    },
  },
  mica: {
    id: 'mica',
    name: 'Mica',
    zones: ['living_room', 'combi', 'dance_floor'],
    initialAffinity: 64,
    temperament: 'chill',
    bio: {
      es: 'Amiga del grupo · Estudia Diseño y conoce a todos los DJs',
      en: 'Squad friend · Design student who knows every DJ in town',
    },
    greeting: {
      es: '¡Ey! Menos mal que viniste, mirá lo que está este lugar.',
      en: 'Hey! Glad you made it, look at the vibe in here.',
    },
    favoriteTopics: ['music', 'university'],
    dislikedTopics: ['football'],
    customReplies: {
      music: {
        es: '¡Este remix lo venía esperando toda la noche! Mirá cómo bajan las barras LED del techo.',
        en: 'I have been waiting for this remix all night! Look at the ceiling LED tunnel.',
      },
      football: {
        es: 'Jajaja cero fútbol yo, hablame de música o de la entrega de Diseño del lunes.',
        en: 'Haha zero football for me, talk to me about music or Monday design critiques.',
      },
    },
  },
  tomi: {
    id: 'tomi',
    name: 'Tomi',
    zones: ['living_room', 'combi', 'dance_floor'],
    initialAffinity: 62,
    temperament: 'normal',
    bio: {
      es: 'Compañero desde la secundaria · Siempre tira anécdotas del colegio',
      en: 'Friend since high school · Always brings up school stories',
    },
    greeting: {
      es: '¡Qué hacés fenómeno! Igualito a cuando salíamos en sexto año.',
      en: 'What is up legend! Just like when we went out in senior year.',
    },
    favoriteTopics: ['school', 'football'],
    dislikedTopics: ['university'],
    customReplies: {
      school: {
        es: '¡Jajaja cuando nos escapamos de la hora libre para comprar facturas! Qué épocas gloriosas.',
        en: 'Haha remember sneaking out during free period for pastries? Glorious days.',
      },
      university: {
        es: 'Uh no me nombres los parciales que vine acá para olvidarme de los apuntes.',
        en: 'Ugh do not mention midterms, I came here to forget my study notes.',
      },
    },
  },
  agus: {
    id: 'agus',
    name: 'Agus',
    zones: ['kitchen', 'club_patio'],
    initialAffinity: 58,
    temperament: 'chill',
    bio: {
      es: 'Estudiante de Medicina · El que cuida que nadie quiebre',
      en: 'Med student · The one making sure nobody blacks out',
    },
    greeting: {
      es: '¿Todo tranqui? Acordate de intercalar un vasito de agua cada tanto.',
      en: 'All good? Remember to mix in a glass of water every now and then.',
    },
    favoriteTopics: ['university', 'vibe'],
    dislikedTopics: [],
    customReplies: {
      university: {
        es: 'Rindo Anatomía el jueves pero necesitaba despejar la cabeza un rato con ustedes.',
        en: 'I have an Anatomy exam Thursday, needed to clear my head with you all.',
      },
    },
  },
  sofi: {
    id: 'sofi',
    name: 'Sofi',
    zones: ['kitchen'],
    initialAffinity: 56,
    temperament: 'normal',
    bio: {
      es: 'Amiga de Mica · Experta armando fernet 70/30',
      en: 'Mica’s friend · Expert at pouring a 70/30 fernet',
    },
    greeting: {
      es: '¡Hola! Ojo cómo armás ese vaso que después la noche es larga eh.',
      en: 'Hey! Careful how strong you pour that cup, the night is long.',
    },
    favoriteTopics: ['music', 'school'],
    dislikedTopics: ['football'],
  },
  nico: {
    id: 'nico',
    name: 'Nico',
    zones: ['pregame_patio', 'food_stand'],
    initialAffinity: 55,
    temperament: 'chill',
    bio: {
      es: 'Fan del fútbol y los panchos a las 4 AM',
      en: 'Football nerd & 4 AM street-food connoisseur',
    },
    greeting: {
      es: 'Acá tomando un poco de aire fresco, clave para aguantar toda la gira.',
      en: 'Getting some fresh air out here, key move to survive the whole night.',
    },
    favoriteTopics: ['football', 'vibe'],
    dislikedTopics: ['university'],
  },
  juli: {
    id: 'juli',
    name: 'Juli',
    zones: ['pregame_patio'],
    initialAffinity: 54,
    temperament: 'normal',
    bio: {
      es: 'Estudia Arquitectura · Vive a café y maquetas',
      en: 'Architecture student · Lives on coffee and scale models',
    },
    greeting: {
      es: '¡Buenas! Qué linda noche quedó afuera, ni frío hace.',
      en: 'Hey there! Such a nice night outside, not even cold.',
    },
    favoriteTopics: ['university', 'music'],
    dislikedTopics: [],
  },
  valen: {
    id: 'valen',
    name: 'Valen',
    zones: ['dance_floor'],
    initialAffinity: 50,
    temperament: 'normal',
    bio: {
      es: 'Estudiante de Ingeniería · Vino con su grupo de cursada',
      en: 'Engineering student · Out with classmates after exams',
    },
    greeting: {
      es: '¡Buenas! Terminamos de rendir Física hoy y vinimos directo a festejar.',
      en: 'Hey! We just finished our Physics exam today and came straight here.',
    },
    favoriteTopics: ['university', 'music'],
    dislikedTopics: ['school'],
  },
  cami: {
    id: 'cami',
    name: 'Cami',
    zones: ['dance_floor'],
    initialAffinity: 52,
    temperament: 'chill',
    bio: {
      es: 'Fanática de la electrónica y el cachengue · Siempre en el centro de la pista',
      en: 'Electronic & party music fan · Lives right in the middle of the floor',
    },
    greeting: {
      es: '¡No doy más de bailar y recién es la mitad de la noche!',
      en: 'My feet are killing me from dancing and the night is barely halfway!',
    },
    favoriteTopics: ['music', 'vibe'],
    dislikedTopics: ['university'],
  },
  lucho: {
    id: 'lucho',
    name: 'Lucho',
    zones: ['dance_floor'],
    initialAffinity: 44,
    temperament: 'hothead',
    bio: {
      es: 'Hincha fanático · Medio calentón si lo bardean',
      en: 'Hardcore football ultra · Short fuse if disrespected',
    },
    greeting: {
      es: '¿Qué onda loco? Todo bien mientras no me pisen las zapatillas nuevas.',
      en: 'What is up man? All cool as long as nobody steps on my new sneakers.',
    },
    favoriteTopics: ['football', 'music'],
    dislikedTopics: ['university'],
    customReplies: {
      football: {
        es: '¡Así se habla papá! El domingo copamos toda la popular de nuevo.',
        en: 'Now you are talking! Sunday we pack the stands all over again.',
      },
    },
  },
  fran: {
    id: 'fran',
    name: 'Fran',
    zones: ['dance_floor'],
    initialAffinity: 50,
    temperament: 'chill',
    bio: {
      es: 'Excompañero de tu escuela · Hace años no lo veías',
      en: 'Old school classmate · Haven’t seen him in years',
    },
    greeting: {
      es: '¡Nooo mirá a quién me vengo a cruzar! ¿Sos vos posta?',
      en: 'No way, look who I just ran into! Is that really you?',
    },
    favoriteTopics: ['school', 'vibe'],
    dislikedTopics: [],
    customReplies: {
      school: {
        es: '¡Todavía me acuerdo del profe de Matemática pidiéndonos silencio en el fondo! Qué risa.',
        en: 'I still remember our Math teacher begging the back row to quiet down!',
      },
    },
  },
  martu: {
    id: 'martu',
    name: 'Martu',
    zones: ['dance_floor'],
    initialAffinity: 50,
    temperament: 'normal',
    bio: {
      es: 'Estudia Psicología · Analiza a todo el boliche',
      en: 'Psychology major · Low-key analyzing everyone in the club',
    },
    greeting: {
      es: '¡Hola! Qué divertido ver cómo cambia la gente a medida que avanza la noche.',
      en: 'Hi! Funny watching how people change as the night goes on.',
    },
    favoriteTopics: ['university', 'vibe'],
    dislikedTopics: ['football'],
  },
  bauti: {
    id: 'bauti',
    name: 'Bauti',
    zones: ['dance_floor'],
    initialAffinity: 42,
    temperament: 'hothead',
    bio: {
      es: 'Rugbier del barrio · Se prende rápido si hay bardo',
      en: 'Local rugby player · Quick to square up if provoked',
    },
    greeting: {
      es: '¿Todo en orden maestro? Qué lleno que está el pasillo hoy.',
      en: 'Everything good chief? Packed dance floor tonight.',
    },
    favoriteTopics: ['football', 'school'],
    dislikedTopics: ['university'],
  },
  lara: {
    id: 'lara',
    name: 'Lara',
    zones: ['dance_floor'],
    initialAffinity: 53,
    temperament: 'chill',
    bio: {
      es: 'Productora musical · Vino a escuchar el sonido del club',
      en: 'Music producer · Came to check out the club sound system',
    },
    greeting: {
      es: '¡Escuchá cómo pegan esos subgraves debajo del túnel LED!',
      en: 'Listen to how clean that sub-bass hits under the LED tunnel!',
    },
    favoriteTopics: ['music', 'vibe'],
    dislikedTopics: ['football'],
  },
  thiago: {
    id: 'thiago',
    name: 'Thiago',
    zones: ['dance_floor'],
    initialAffinity: 48,
    temperament: 'normal',
    bio: {
      es: 'Juega torneos universitarios de fútbol 5',
      en: 'Plays 5-a-side university football tournaments',
    },
    greeting: {
      es: '¡Qué hacés crack! Hoy jugamos a la tarde y vinimos con todo el equipo.',
      en: 'What is up champ! Played this afternoon and came out with the whole team.',
    },
    favoriteTopics: ['football', 'university'],
    dislikedTopics: [],
  },
  delfi: {
    id: 'delfi',
    name: 'Delfi',
    zones: ['dance_floor'],
    initialAffinity: 52,
    temperament: 'chill',
    bio: {
      es: 'Festejando su cumple con amigas en la pista',
      en: 'Celebrating her birthday with friends on the dance floor',
    },
    greeting: {
      es: '¡Hoy es mi cumple! Prohibido aburrirse o quebrar temprano eh.',
      en: 'It is my birthday tonight! Nobody is allowed to get bored or black out early.',
    },
    favoriteTopics: ['vibe', 'music'],
    dislikedTopics: ['university'],
  },
  mateo: {
    id: 'mateo',
    name: 'Mateo',
    zones: ['dance_floor'],
    initialAffinity: 45,
    temperament: 'hothead',
    bio: {
      es: 'Vino solo a la pista · Bastante susceptible con el fútbol',
      en: 'Out solo on the floor · Pretty touchy about football',
    },
    greeting: {
      es: '¿Qué onda? Acá viendo qué pinta en la pista.',
      en: 'Sup? Just checking out the crowd on the floor.',
    },
    favoriteTopics: ['music', 'school'],
    dislikedTopics: ['football'],
  },
  cata: {
    id: 'cata',
    name: 'Cata',
    zones: ['dance_floor'],
    initialAffinity: 51,
    temperament: 'normal',
    bio: {
      es: 'Compañera del colegio de al lado · Re sociable',
      en: 'Went to the school next door · Super outgoing',
    },
    greeting: {
      es: '¡Ey, vos tenés cara conocida! ¿No íbamos a los mismos intercolegiales?',
      en: 'Hey, you look familiar! Didn’t we go to the same school tournaments?',
    },
    favoriteTopics: ['school', 'vibe'],
    dislikedTopics: [],
  },
  enzo: {
    id: 'enzo',
    name: 'Enzo',
    zones: ['dance_floor'],
    initialAffinity: 49,
    temperament: 'normal',
    bio: {
      es: 'Estudiante de Derecho · Debate hasta en medio del boliche',
      en: 'Law student · Will debate anything even in the middle of a club',
    },
    greeting: {
      es: '¡Buenas noches! Gran ambiente hoy, cero quilombo por ahora.',
      en: 'Good evening! Great crowd tonight, zero drama so far.',
    },
    favoriteTopics: ['university', 'football'],
    dislikedTopics: ['music'],
  },
  zoe: {
    id: 'zoe',
    name: 'Zoe',
    zones: ['dance_floor'],
    initialAffinity: 54,
    temperament: 'chill',
    bio: {
      es: 'Fotógrafa de fiestas · Conoce las mejores anécdotas',
      en: 'Nightlife photographer · Knows all the best party stories',
    },
    greeting: {
      es: '¡Las luces azules y violetas de esta pista salen increíbles en las fotos!',
      en: 'The blue and purple lights on this floor look unreal in photos!',
    },
    favoriteTopics: ['music', 'vibe'],
    dislikedTopics: ['school'],
  },
  lean: {
    id: 'lean',
    name: 'Lean',
    zones: ['bar'],
    initialAffinity: 52,
    temperament: 'chill',
    bio: {
      es: 'Bartender principal · Ve todo lo que pasa en la barra',
      en: 'Head bartender · Sees everything that goes down at the bar',
    },
    greeting: {
      es: '¿Qué tomamos hoy? Si vas fuerte con el vodka o fernet, pedime agua también.',
      en: 'What are we drinking? If you go heavy on vodka or fernet, ask me for water too.',
    },
    favoriteTopics: ['music', 'vibe'],
    dislikedTopics: [],
  },
  joaco: {
    id: 'joaco',
    name: 'Joaco',
    zones: ['bar'],
    initialAffinity: 43,
    temperament: 'hothead',
    bio: {
      es: 'Esperando en la barra · Poca paciencia si lo empujan',
      en: 'Waiting by the bar · Zero patience if pushed or insulted',
    },
    greeting: {
      es: 'Hace diez minutos quiero pedir en la barra, está explotado esto.',
      en: 'Been trying to order for ten minutes, the bar is packed.',
    },
    favoriteTopics: ['football', 'school'],
    dislikedTopics: ['vibe'],
  },
  pili: {
    id: 'pili',
    name: 'Pili',
    zones: ['bar'],
    initialAffinity: 53,
    temperament: 'chill',
    bio: {
      es: 'Estudia Comunicación · Charla con todo el mundo en la barra',
      en: 'Communications student · Chats with everyone at the bar',
    },
    greeting: {
      es: '¡Hola! La barra es el mejor lugar del boliche para ponerse a charlar.',
      en: 'Hi! The bar is honestly the best spot in the club to actually talk.',
    },
    favoriteTopics: ['university', 'school'],
    dislikedTopics: ['football'],
  },
  rama: {
    id: 'rama',
    name: 'Rama',
    zones: ['club_patio'],
    initialAffinity: 51,
    temperament: 'chill',
    bio: {
      es: 'Descansando en el patio · Fan del fútbol y las charlas largas',
      en: 'Chilling on the patio · Loves football and deep 3 AM talks',
    },
    greeting: {
      es: 'Salí dos minutos del ruido de la pista, acá en el patio se respira otra paz.',
      en: 'Stepped out from the loud floor for two minutes, way more peaceful out here.',
    },
    favoriteTopics: ['football', 'school'],
    dislikedTopics: ['music'],
  },
  vicky: {
    id: 'vicky',
    name: 'Vicky',
    zones: ['club_patio'],
    initialAffinity: 53,
    temperament: 'normal',
    bio: {
      es: 'Estudia Bioquímica · Recuperando energía en los sillones',
      en: 'Biochemistry student · Recharging on the patio benches',
    },
    greeting: {
      es: '¡Buenas! Un ratito de aire fresco te baja diez puntos el mareo, posta.',
      en: 'Hey! A few minutes of fresh air genuinely clears your head.',
    },
    favoriteTopics: ['university', 'vibe'],
    dislikedTopics: [],
  },
  beto: {
    id: 'beto',
    name: 'Beto',
    zones: ['food_stand'],
    initialAffinity: 58,
    temperament: 'chill',
    bio: {
      es: 'El rey del puesto de panchos · Salvó miles de noches desde 2008',
      en: 'King of the street-food stand · Saving nights since 2008',
    },
    greeting: {
      es: '¡Pasá campeón! Un buen pancho con lluvia de papas te deja cero kilómetro.',
      en: 'Step right up champ! A loaded hot dog will get you right back on your feet.',
    },
    favoriteTopics: ['football', 'vibe'],
    dislikedTopics: [],
  },
  mati: {
    id: 'mati',
    name: 'Mati',
    zones: ['combi'],
    initialAffinity: 56,
    temperament: 'chill',
    bio: {
      es: 'El DJ oficial de la combi · Puso el parlante Bluetooth al mango',
      en: 'Official party-van DJ · Blasting the Bluetooth speaker',
    },
    greeting: {
      es: '¡Subí el volumen que en diez cuadras llegamos al boliche! ¿Pasás ese vaso?',
      en: 'Turn it up, ten blocks till the club! Passing that cup around?',
    },
    favoriteTopics: ['music', 'vibe'],
    dislikedTopics: ['university'],
  },
  lucas: {
    id: 'lucas',
    name: 'Lucas',
    zones: ['combi'],
    initialAffinity: 52,
    temperament: 'normal',
    bio: {
      es: 'Viajando en los asientos del fondo · Siempre comparte fernet',
      en: 'Riding in the back seats · Always down to share a drink',
    },
    greeting: {
      es: '¡Qué viaje se armó en esta combi! Acá atrás trajimos hielo y todo.',
      en: 'What a ride in this van! We brought a whole cooler back here.',
    },
    favoriteTopics: ['football', 'school'],
    dislikedTopics: [],
  },
  facu: {
    id: 'facu',
    name: 'Facu',
    zones: ['club_entrance'],
    initialAffinity: 52,
    temperament: 'chill',
    bio: {
      es: 'Haciendo fila en las vallas · Ansioso por entrar a la pista',
      en: 'Waiting in the entry queue · Hyped to hit the dance floor',
    },
    greeting: {
      es: '¡Escuchá cómo retumba la música desde afuera! ¿Trajiste DNI y el QR?',
      en: 'Hear that bass booming from outside? Got your ID and QR ready?',
    },
    favoriteTopics: ['music', 'football'],
    dislikedTopics: ['school'],
  },
  bianca: {
    id: 'bianca',
    name: 'Bianca',
    zones: ['club_entrance'],
    initialAffinity: 54,
    temperament: 'normal',
    bio: {
      es: 'Esperando a su grupo en la vereda del boliche',
      en: 'Waiting for her squad outside on the club sidewalk',
    },
    greeting: {
      es: '¡Hola! Ojo con los patovicas de la entrada que hoy piden DNI y QR sí o sí.',
      en: 'Hey! Heads up, the bouncers at the door are strictly checking ID and QR tonight.',
    },
    favoriteTopics: ['university', 'vibe'],
    dislikedTopics: ['football'],
  },
  marcos: {
    id: 'marcos',
    name: 'Patovica Marcos',
    zones: ['club_entrance'],
    initialAffinity: 45,
    temperament: 'hothead',
    bio: {
      es: 'Jefe de seguridad en la puerta · Cero tolerancia al bardo',
      en: 'Head bouncer at the door · Zero tolerance for trouble',
    },
    greeting: {
      es: 'Buenas noches. Andá preparando DNI físico y código QR en mano para pasar.',
      en: 'Good evening. Have your physical ID and QR pass ready before stepping to the door.',
    },
    favoriteTopics: ['football', 'vibe'],
    dislikedTopics: ['school', 'music'],
  },
  rolo: {
    id: 'rolo',
    name: 'Patovica Rolo',
    zones: ['club_entrance'],
    initialAffinity: 44,
    temperament: 'hothead',
    bio: {
      es: 'Control de ingreso · Vigila toda la fila de las vallas',
      en: 'Door security · Watching the entire barrier queue',
    },
    greeting: {
      es: 'Ordenaditos en la fila, sin empujar. Cuando estés listo pasá por el control.',
      en: 'Keep the line orderly, no pushing. Step up to the door check when ready.',
    },
    favoriteTopics: ['football'],
    dislikedTopics: ['university', 'school'],
  },
};

export function getNpcProfile(npcId: string): NpcProfile | undefined {
  return NPC_PROFILES[npcId];
}

export function evaluateNpcTopicExchange(
  profile: NpcProfile,
  topic: NpcTopic,
  alreadyTalkedTopic: boolean,
  alcohol: number,
): TopicReaction {
  const playerLine = DEFAULT_PLAYER_LINES[topic];

  if (topic === 'rude') {
    const drop =
      profile.temperament === 'hothead' ? -42 : profile.temperament === 'normal' ? -34 : -28;
    const reply: LocalizedText =
      profile.temperament === 'hothead'
        ? {
            es: '¿Qué te pasa salame? ¿A quién te comiste para hablarme así? Mirá que acá se pudre todo eh.',
            en: 'What is your problem? Who do you think you are talking to me like that? Back off right now.',
          }
        : {
            es: 'Pará un cambio, ¿qué te pasa? Cero necesidad de tirar esa mala leche.',
            en: 'Whoa chill out, what is wrong with you? Zero need for that disrespect.',
          };
    return {
      affinityDelta: drop,
      hypeDelta: -6,
      playerLine,
      reply,
    };
  }

  if (alreadyTalkedTopic) {
    return {
      affinityDelta: -7,
      hypeDelta: -2,
      playerLine,
      reply: {
        es: 'Che, literalmente me acabás de decir lo mismo recién jajaja, cambiá de tema.',
        en: 'Hey, you literally just told me that a minute ago haha, switch the topic.',
      },
    };
  }

  const drunkPenalty = alcohol >= 68 ? -8 : 0;
  const custom = profile.customReplies?.[topic];

  if (profile.favoriteTopics.includes(topic)) {
    const reply: LocalizedText = custom ?? {
      es:
        topic === 'football'
          ? '¡Mal! Qué lindo hablar de fútbol con alguien que entiende del tema, te re banco.'
          : topic === 'university'
            ? '¡Tal cual! La cursada está pesadísima pero charlar esto con buena onda te sube el ánimo.'
            : topic === 'school'
              ? '¡Jajaja qué recuerdos! Las anécdotas de la secundaria son insuperables.'
              : topic === 'music'
                ? '¡Temazo tras temazo! Se nota que tenés re buen oído para la música.'
                : '¡Qué crack que sos! Me caíste diez puntos posta.',
      en:
        topic === 'football'
          ? 'For real! Awesome talking football with someone who actually knows ball.'
          : topic === 'university'
            ? 'Totally! Uni has been intense lately, great meeting someone who gets it.'
            : topic === 'school'
              ? 'Haha such good memories! High school stories never get old.'
              : topic === 'music'
                ? 'Banger after banger! You seriously know good music.'
                : 'You have awesome energy! Really glad we started chatting.',
    };
    return {
      affinityDelta: 20 + drunkPenalty,
      hypeDelta: 8,
      playerLine,
      reply:
        drunkPenalty < 0
          ? {
              es: `${reply.es} (Igual estás medio trabado hablando eh, ¡tomá agua!)`,
              en: `${reply.en} (You are slurring a bit though, grab some water!)`,
            }
          : reply,
    };
  }

  if (profile.dislikedTopics.includes(topic)) {
    const reply: LocalizedText = custom ?? {
      es: 'Mmm la verdad ese tema me re embolia un poco hoy, hablemos de otra cosa jajaja.',
      en: 'Honestly not really into that topic tonight, let us talk about something else haha.',
    };
    return {
      affinityDelta: -8 + drunkPenalty,
      hypeDelta: 0,
      playerLine,
      reply,
    };
  }

  return {
    affinityDelta: 10 + drunkPenalty,
    hypeDelta: 5,
    playerLine,
    reply: custom ?? {
      es: 'Sí, re bien por suerte. Se re presta la noche para charlar un rato.',
      en: 'Yeah, pretty cool honestly. Great vibe tonight to hang out and chat.',
    },
  };
}
