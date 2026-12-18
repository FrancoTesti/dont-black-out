import type { GameZone, NpcSubtopic, NpcTopic } from '../types/game';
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

const SUBTOPIC_LINES: Record<
  NpcSubtopic,
  {
    isRude?: boolean;
    playerLine: LocalizedText;
    favReply: LocalizedText;
    neutralReply: LocalizedText;
  }
> = {
  uni_career: {
    playerLine: {
      es: '¿Qué carrera estás estudiando y en qué año andás?',
      en: 'What degree are you studying and what year are you in?',
    },
    favReply: {
      es: '¡Estoy a mitad de carrera metiéndole con todo! Re exigente pero me encanta lo que estudio.',
      en: 'Halfway through my degree grinding hard! Super demanding, though I genuinely love it.',
    },
    neutralReply: {
      es: 'Ahí ando cursando de a poco, tratando de llevar las materias al día sin volverme loco.',
      en: 'Taking classes bit by bit, trying to stay on track without losing my mind.',
    },
  },
  uni_exams: {
    playerLine: {
      es: 'No doy más con los parciales, los finales y las cátedras filtro este cuatri.',
      en: 'Midterms, finals and weed-out professors are destroying me this semester.',
    },
    favReply: {
      es: '¡Hermano, te juro que dormí cuatro horas toda la semana estudiando! Necesitaba salir hoy sí o sí.',
      en: 'I swear I slept four hours a night all week cramming! Needed tonight out so badly.',
    },
    neutralReply: {
      es: 'Uff mal ahí, época de parciales es durísima. Hoy desconectá un rato la cabeza.',
      en: 'Oof rough, exam season is brutal. Unplug your brain for a bit tonight.',
    },
  },
  uni_future: {
    playerLine: {
      es: '¿Cómo ves el tema proyectos, pasantías e inteligencia artificial en lo tuyo?',
      en: 'How are you feeling about projects, internships and AI in your field?',
    },
    favReply: {
      es: '¡Altísimo tema! Estoy armando un proyecto propio para el portfolio así salgo bien parado en entrevistas.',
      en: 'Great topic! I am building a solo portfolio project right now to stand out in interviews.',
    },
    neutralReply: {
      es: 'Está cambiando todo rapidísimo, hay que ir aprendiendo sobre la marcha.',
      en: 'Everything is changing super fast, gotta keep learning as we go.',
    },
  },
  uni_mock: {
    isRude: true,
    playerLine: {
      es: 'Igual lo que estudiás vos es puro chamuyo, esa carrera se aprueba sin abrir un libro.',
      en: 'What you study is total fluff anyway, anyone passes that degree without opening a book.',
    },
    favReply: {
      es: '¿Perdón? No tenés ni idea de las noches sin dormir que lleva, bajate del poni payaso.',
      en: 'Excuse me? You have zero clue how many sleepless nights it takes, get off your high horse.',
    },
    neutralReply: {
      es: '¿Qué te hacés el vivo bardeando así de gratis? Cero códigos tenés.',
      en: 'Why are you acting cocky insulting people for no reason? Zero class.',
    },
  },
  fb_match: {
    playerLine: {
      es: '¿Viste cómo se definió el partido de esta fecha en el descuento? Una locura.',
      en: 'Did you see that stoppage-time winner in this week’s match? Unreal.',
    },
    favReply: {
      es: '¡Tremendo partidazo! Cuando entró esa pelota en el minuto noventa se me paró el corazón.',
      en: 'Insane match! When that ball went in at the ninetieth minute my heart stopped.',
    },
    neutralReply: {
      es: 'Vi el resumen nomás, estuvo picante el final por lo que contaron.',
      en: 'Only caught the highlights, looked like a wild finish though.',
    },
  },
  fb_argentina: {
    playerLine: {
      es: 'La Selección Argentina es lo más grande que hay, te emociona siempre.',
      en: 'The Argentine National Team is the greatest thing ever, pure goosebumps.',
    },
    favReply: {
      es: '¡Olvidate papá! Campeones del mundo, cada vez que veo los goles se me pone la piel de gallina.',
      en: 'World champions baby! Every single time I rewatch those goals I still get chills.',
    },
    neutralReply: {
      es: 'En eso coincidimos todos, cuando juega la Selección es fiesta nacional.',
      en: 'Everyone agrees on that one, whenever the national team plays it is a holiday.',
    },
  },
  fb_f5: {
    playerLine: {
      es: 'Hay que organizar un fútbol 5 en la semana, falta uno que corra arriba.',
      en: 'We need to set up a 5-a-side match this week, need one more striker.',
    },
    favReply: {
      es: '¡Contá conmigo de una! Juego de ocho o arriba, avisame día y cancha y estoy.',
      en: 'Count me in! Just tell me the pitch and time and I am lacing up.',
    },
    neutralReply: {
      es: 'Jajaja soy de madera jugando pero para el tercer tiempo me anoto.',
      en: 'Haha I have two left feet on the pitch, count me in for post-game pizza though.',
    },
  },
  fb_mock: {
    isRude: true,
    playerLine: {
      es: 'Tu cuadro es amarguísimo hermano, son una heladera llena de pecho fríos.',
      en: 'Your club is pathetic man, stadium full of chokers with zero passion.',
    },
    favReply: {
      es: '¿Qué boqueás de mi equipo salame? Lavate la boca antes de hablar así que acá se pudre.',
      en: 'Talking trash about my club? Watch your mouth right now before this gets ugly.',
    },
    neutralReply: {
      es: 'Pará fantasma, ¿qué saltás a bardear así de la nada?',
      en: 'Chill out clown, why are you picking a fight out of nowhere?',
    },
  },
  sch_trip: {
    playerLine: {
      es: 'Las anécdotas del viaje de egresados a Bariloche no las supera nada.',
      en: 'Nothing ever tops graduation-trip stories from Bariloche.',
    },
    favReply: {
      es: '¡Jajaja cinco noches seguidas sin dormir con todo el curso! La mejor semana lejos.',
      en: 'Haha five straight nights with zero sleep and the whole class! Best week ever.',
    },
    neutralReply: {
      es: 'Qué lindas épocas aquellas, éramos re chicos y todo nos parecía gigante.',
      en: 'Good old days honestly, everything felt larger than life back then.',
    },
  },
  sch_teachers: {
    playerLine: {
      es: '¿Te acordás cuando nos rateábamos o zafábamos de pasar al pizarrón?',
      en: 'Remember praying the teacher wouldn’t call you up to the chalkboard?',
    },
    favReply: {
      es: '¡Me acuerdo sentarme bien atrás haciéndome el invisible! Qué adrenalina cuando abría la lista.',
      en: 'Sitting in the back row trying to turn invisible when the roll book opened! Classic.',
    },
    neutralReply: {
      es: 'Jajaja sí, siempre había un profesor que daba miedo hasta respirar.',
      en: 'Haha yeah, every school had that one terrifying teacher.',
    },
  },
  sch_nostalgia: {
    playerLine: {
      es: 'Cómo se extraña la secundaria cuando la única preocupación era el recreo.',
      en: 'Wild how much you miss school days when recess was your biggest worry.',
    },
    favReply: {
      es: '¡Totalmente! Volvería un viernes a la tarde con los pibes del colegio sin pensarlo.',
      en: 'So true! I would relive one Friday afternoon with the old school crew in a heartbeat.',
    },
    neutralReply: {
      es: 'Estaba bueno, aunque tener tu propia plata ahora también tiene lo suyo.',
      en: 'It was nice, though having adult freedom now has its perks too.',
    },
  },
  sch_mock: {
    isRude: true,
    playerLine: {
      es: 'Tenés una cara de que en la escuela eras el buchón que entregaba a todo el curso.',
      en: 'You look just like the class snitch everyone hated in high school.',
    },
    favReply: {
      es: '¿A quién le decís buchón, bobo? Seguí hablando así y vemos quién cobra.',
      en: 'Who are you calling a snitch, idiot? Keep talking and see what happens.',
    },
    neutralReply: {
      es: 'Cualquiera lo que acabás de tirar, re desubicado.',
      en: 'Way out of line saying something like that.',
    },
  },
  mus_dj: {
    playerLine: {
      es: '¡Tremendo cómo suena este set debajo del túnel de luces LED!',
      en: 'This DJ set hits crazy hard right under the RGB LED tunnel!',
    },
    favReply: {
      es: '¡La rompió toda con ese enganchado! Mirá cómo levantó a toda la pista de golpe.',
      en: 'That transition was filthy! Look how the whole dance floor just exploded.',
    },
    neutralReply: {
      es: 'Sí, la puesta de luces de este boliche está a otro nivel.',
      en: 'Yeah, the lighting rig in this club is seriously next level.',
    },
  },
  mus_taste: {
    playerLine: {
      es: '¿Qué música solés escuchar vos en la previa antes de salir?',
      en: 'What music do you put on during the pre-game before heading out?',
    },
    favReply: {
      es: 'Arranco tranqui con rock nacional o electrónica suave y después cachengue al palo.',
      en: 'Start smooth with Argentine rock or house, then full party classics before leaving.',
    },
    neutralReply: {
      es: 'Un poco de todo mientras tenga buen ritmo para levantar la noche.',
      en: 'A little bit of everything as long as it keeps the energy up.',
    },
  },
  mus_dance: {
    playerLine: {
      es: '¡Vamos a tirar unos pasos con el grupo ahora que suena este temazo!',
      en: 'Come hit the floor with our group while this banger is playing!',
    },
    favReply: {
      es: '¡De una, vamos! Prohibido quedarse parado con este tema.',
      en: 'Say less, let us go! Standing still during this song is illegal.',
    },
    neutralReply: {
      es: 'Dale, un par de temas me prendo.',
      en: 'Sure, I am down for a couple tracks.',
    },
  },
  mus_mock: {
    isRude: true,
    playerLine: {
      es: 'Che bailás durísimo, tenés menos ritmo que una heladera desenchufada.',
      en: 'Man you dance stiff as a board, zero rhythm whatsoever.',
    },
    favReply: {
      es: '¿Quién te pidió opinión fantasma? Tomátelas de acá antes de que tengamos un problema.',
      en: 'Who asked you clown? Get out of my face before we have a real problem.',
    },
    neutralReply: {
      es: 'Qué mala onda gratuita tenés encima che.',
      en: 'Such unnecessary bad energy from you man.',
    },
  },
  vibe_compliment: {
    playerLine: {
      es: '¡Qué buena energía tenés! Re piola haberse puesto a charlar con vos.',
      en: 'You have awesome energy! Really cool bumping into you tonight.',
    },
    favReply: {
      es: '¡Igualmente che! Da gusto cruzarse gente con tan buena onda en el boliche.',
      en: 'Right back at you! Refreshing meeting genuinely chill people out here.',
    },
    neutralReply: {
      es: '¡Gracias! La verdad que sí, re buena onda.',
      en: 'Thanks! Yeah, super chill chatting with you.',
    },
  },
  vibe_joke: {
    playerLine: {
      es: 'No sabés lo que nos costó organizar esta salida en el grupo de WhatsApp hoy.',
      en: 'You wouldn’t believe the chaos in our group chat trying to organize tonight.',
    },
    favReply: {
      es: '¡Jajaja en todos los grupos pasa igual! Hasta último momento nadie confirma nada.',
      en: 'Haha every squad chat is identical! Nobody confirms until ten minutes before leaving.',
    },
    neutralReply: {
      es: 'Jajaja clásico, organizar una salida siempre es un parto.',
      en: 'Haha classic, getting everyone out the door is always a mission.',
    },
  },
  vibe_toast: {
    playerLine: {
      es: '¡Por llegar enteros a las seis de la mañana sin que nadie quiebre!',
      en: 'Here is to making it to 6 AM in one piece without anyone blacking out!',
    },
    favReply: {
      es: '¡Amén a eso! Con cabeza, amigos cerca y un vaso de agua en el medio llegamos sobrados.',
      en: 'Amen to that! Pacing ourselves with friends and water breaks, we got this.',
    },
    neutralReply: {
      es: '¡Salud! Esa es la regla número uno de la noche.',
      en: 'Cheers! Rule number one of the night right there.',
    },
  },
  rude_direct: {
    isRude: true,
    playerLine: {
      es: 'Qué embole hablar con vos, encima mirá la facha espantosa que trajiste hoy.',
      en: 'Talking to you is a bore, and look at that awful outfit you wore tonight.',
    },
    favReply: {
      es: '¿Qué te pasa salame? ¿A quién te comiste para hablarme así? Mirá que acá se pudre todo eh.',
      en: 'What is your problem? Who do you think you are talking to me like that? Back off right now.',
    },
    neutralReply: {
      es: 'Pará un cambio, ¿qué te pasa? Cero necesidad de tirar esa mala leche.',
      en: 'Whoa chill out, what is wrong with you? Zero need for that disrespect.',
    },
  },
};

export function evaluateNpcTopicExchange(
  profile: NpcProfile,
  topic: NpcTopic,
  alreadyTalkedTopic: boolean,
  alcohol: number,
  subtopic?: NpcSubtopic,
): TopicReaction {
  const sub = subtopic ? SUBTOPIC_LINES[subtopic] : undefined;
  const playerLine = sub ? sub.playerLine : DEFAULT_PLAYER_LINES[topic];
  const isRude = topic === 'rude' || Boolean(sub?.isRude);

  if (isRude) {
    const drop =
      profile.temperament === 'hothead' ? -42 : profile.temperament === 'normal' ? -34 : -28;
    const reply: LocalizedText = sub
      ? profile.temperament === 'hothead'
        ? sub.favReply
        : sub.neutralReply
      : profile.temperament === 'hothead'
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
        es: 'Che, literalmente me acabás de decir eso mismo recién jajaja, cambiá el disco.',
        en: 'Hey, you literally just told me that exact thing haha, switch it up.',
      },
    };
  }

  const drunkPenalty = alcohol >= 68 ? -8 : 0;
  const custom = !sub ? profile.customReplies?.[topic] : undefined;

  if (profile.favoriteTopics.includes(topic)) {
    const reply: LocalizedText = sub?.favReply ??
      custom ?? {
        es: '¡Qué crack que sos! Me encanta charlar de esto con buena onda.',
        en: 'Awesome energy! Love talking about this stuff tonight.',
      };
    return {
      affinityDelta: 19 + drunkPenalty,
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
      es: 'Mmm la verdad ese tema me embolia un toque hoy, hablemos de otra cosa jajaja.',
      en: 'Honestly not really into that topic tonight, let us talk about something else haha.',
    };
    return {
      affinityDelta: -7 + drunkPenalty,
      hypeDelta: 0,
      playerLine,
      reply,
    };
  }

  return {
    affinityDelta: 11 + drunkPenalty,
    hypeDelta: 5,
    playerLine,
    reply: sub?.neutralReply ??
      custom ?? {
        es: 'Sí, re bien por suerte. Se re presta la noche para charlar un rato.',
        en: 'Yeah, pretty cool honestly. Great vibe tonight to hang out and chat.',
      },
  };
}
