import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getPlayerVoiceId,
  isVoiceMuted,
  prefetchSpeech,
  prepareSpeech,
  setVoiceMuted,
  speak,
  speechSupported,
  stopSpeaking,
} from '@/utils/speech';
import { useLanguage } from '@/context/LanguageContext';
import type { NpcDialogueView, NpcSubtopic, NpcTopic, ZoneNpcView } from '@/types/api';

interface NpcChatModalProps {
  npc: ZoneNpcView;
  busy: boolean;
  heldDrinkName?: string | null;
  onShareDrink?: (npcId: string) => Promise<string | null>;
  onSelectTopic: (
    npcId: string,
    topic: NpcTopic,
    subtopic?: NpcSubtopic,
  ) => Promise<NpcDialogueView | null>;
  onClose: () => void;
}

function getMoodLabel(
  affinity: number,
  hostile: boolean,
  befriended: boolean,
  isEs: boolean,
): string {
  if (hostile) return isEs ? '⚠️ Todo mal / Bronca' : '⚠️ Hostile';
  if (befriended) return isEs ? '★ Amigo del grupo' : '★ Squad Friend';
  if (affinity >= 70) return isEs ? '😄 Le caés re bien' : '😄 Loves your vibe';
  if (affinity >= 48) return isEs ? '🙂 Buena onda' : '🙂 Friendly';
  if (affinity >= 28) return isEs ? '😐 Medio tenso' : '😐 Lukewarm';
  return isEs ? '😡 A punto de pelear' : '😡 About to snap';
}

function getBarColor(affinity: number, hostile: boolean, befriended: boolean): string {
  if (hostile || affinity <= 25) return '#ff3b5c';
  if (befriended || affinity >= 78) return '#35e08a';
  if (affinity >= 48) return '#38e8ff';
  return '#ffd166';
}

const ANSWER_SECONDS = 15;
const OPTIONS_TOTAL = 5;
const RUDE_COUNT = 2;

type Phase = 'npc' | 'choose' | 'player' | 'reply' | 'silence';

type TopicOption = {
  code: NpcTopic;
  subtopic?: NpcSubtopic;
  icon: string;
  labelEs: string;
  labelEn: string;
  rude?: boolean;
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const ALL_TOPICS: TopicOption[] = [
    { code: 'football', icon: '⚽', labelEs: 'Fútbol', labelEn: 'Football' },
    {
      code: 'football',
      subtopic: 'fb_match',
      icon: '🏟️',
      labelEs: 'El partido de la fecha',
      labelEn: 'This week’s match',
    },
    {
      code: 'football',
      subtopic: 'fb_argentina',
      icon: '🇦🇷',
      labelEs: 'La Selección',
      labelEn: 'The national team',
    },
    {
      code: 'football',
      subtopic: 'fb_f5',
      icon: '🥅',
      labelEs: 'Armar un fútbol 5',
      labelEn: 'Set up a 5-a-side game',
    },
    { code: 'university', icon: '🎓', labelEs: 'Universidad / Facu', labelEn: 'University' },
    {
      code: 'university',
      subtopic: 'uni_career',
      icon: '📚',
      labelEs: 'Qué carrera estudia',
      labelEn: 'Their degree',
    },
    {
      code: 'university',
      subtopic: 'uni_exams',
      icon: '📝',
      labelEs: 'Parciales y finales',
      labelEn: 'Exams and finals',
    },
    {
      code: 'university',
      subtopic: 'uni_future',
      icon: '🚀',
      labelEs: 'Proyectos y futuro',
      labelEn: 'Projects and the future',
    },
    { code: 'school', icon: '🏫', labelEs: 'Escuela / Secundaria', labelEn: 'High School' },
    {
      code: 'school',
      subtopic: 'sch_trip',
      icon: '🚌',
      labelEs: 'Viaje de egresados',
      labelEn: 'Graduation trip',
    },
    {
      code: 'school',
      subtopic: 'sch_teachers',
      icon: '🧑‍🏫',
      labelEs: 'Profes y anécdotas',
      labelEn: 'Teachers and memories',
    },
    {
      code: 'school',
      subtopic: 'sch_nostalgia',
      icon: '🕰️',
      labelEs: 'Extrañar la secundaria',
      labelEn: 'Missing school days',
    },
    { code: 'music', icon: '🎵', labelEs: 'Música y DJ', labelEn: 'Music & DJ' },
    {
      code: 'music',
      subtopic: 'mus_dj',
      icon: '🎧',
      labelEs: 'El set del DJ',
      labelEn: 'The DJ set',
    },
    {
      code: 'music',
      subtopic: 'mus_taste',
      icon: '🎼',
      labelEs: 'Qué música escucha',
      labelEn: 'Their music taste',
    },
    {
      code: 'music',
      subtopic: 'mus_dance',
      icon: '🪩',
      labelEs: 'Salir a bailar',
      labelEn: 'Go dance',
    },
    { code: 'vibe', icon: '✨', labelEs: 'Tirar buena onda', labelEn: 'Good vibes' },
    {
      code: 'vibe',
      subtopic: 'vibe_compliment',
      icon: '🙌',
      labelEs: 'Hacer un cumplido',
      labelEn: 'Give a compliment',
    },
    {
      code: 'vibe',
      subtopic: 'vibe_joke',
      icon: '😄',
      labelEs: 'Reírse de la salida',
      labelEn: 'Laugh about the night',
    },
    {
      code: 'vibe',
      subtopic: 'vibe_toast',
      icon: '🥂',
      labelEs: 'Brindar por la noche',
      labelEn: 'Toast to the night',
    },
    {
      code: 'rude',
      icon: '💀',
      labelEs: 'Comentario feo / Irrespetuoso',
      labelEn: 'Rude & disrespectful remark',
      rude: true,
    },
    {
      code: 'football',
      subtopic: 'fb_mock',
      icon: '💢',
      labelEs: 'Bardear su equipo',
      labelEn: 'Trash-talk their team',
      rude: true,
    },
    {
      code: 'university',
      subtopic: 'uni_mock',
      icon: '💢',
      labelEs: 'Bardear su carrera',
      labelEn: 'Mock their degree',
      rude: true,
    },
    {
      code: 'school',
      subtopic: 'sch_mock',
      icon: '💢',
      labelEs: 'Cargarlo por la escuela',
      labelEn: 'Tease them about school',
      rude: true,
    },
    {
      code: 'music',
      subtopic: 'mus_mock',
      icon: '💢',
      labelEs: 'Criticar cómo baila',
      labelEn: 'Mock their dancing',
      rude: true,
    },
    {
      code: 'rude',
      subtopic: 'rude_direct',
      icon: '💢',
      labelEs: 'Tirar un comentario desubicado',
      labelEn: 'Make a rude comment',
      rude: true,
    },
];

/** 3 good options (from this NPC's favourite topics) + 2 rude ones, shuffled. */
function buildOptions(favorites: string[], talked: string[]): TopicOption[] {
  const good = ALL_TOPICS.filter((t) => !t.rude && t.subtopic);
  const favs = favorites.length > 0 ? favorites : ['vibe', 'football'];
  const pool = shuffle(good.filter((t) => favs.includes(t.code)));
  const rest = shuffle(good.filter((t) => !favs.includes(t.code)));
  const fresh = (t: TopicOption) => !talked.includes(t.subtopic ?? t.code);
  const ordered = [...pool.filter(fresh), ...pool.filter((t) => !fresh(t)), ...rest];
  const picked: TopicOption[] = [];
  const usedTopics = new Set<string>();
  // prefer variety across topics
  for (const t of ordered) {
    if (picked.length >= OPTIONS_TOTAL - RUDE_COUNT) break;
    if (!usedTopics.has(t.code)) {
      picked.push(t);
      usedTopics.add(t.code);
    }
  }
  for (const t of ordered) {
    if (picked.length >= OPTIONS_TOTAL - RUDE_COUNT) break;
    if (!picked.includes(t)) picked.push(t);
  }
  const rude = shuffle(ALL_TOPICS.filter((t) => t.rude)).slice(0, RUDE_COUNT);
  return shuffle([...picked, ...rude]);
}

export function NpcChatModal({
  npc,
  busy,
  heldDrinkName,
  onShareDrink,
  onSelectTopic,
  onClose,
}: NpcChatModalProps) {
  const { locale } = useLanguage();
  const isEs = locale === 'es';
  const [phase, setPhase] = useState<Phase>('npc');
  const [npcLine, setNpcLine] = useState(npc.greeting);
  const [playerLine, setPlayerLine] = useState('');
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [flag, setFlag] = useState<'fight' | 'friend' | null>(null);
  const [situationBanner, setSituationBanner] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ANSWER_SECONDS);
  const [round, setRound] = useState(0);
  const [talked, setTalked] = useState<string[]>(npc.talkedTopics);
  const resolving = useRef(false);
  const replyTimerRef = useRef<number | undefined>(undefined);
  const [muted, setMuted] = useState(isVoiceMuted());

  // Voice: NPC speaks greetings & replies; player speaks via pick()/handleShareClick()
  useEffect(() => {
    const lang = isEs ? 'es' : 'en';
    if (phase === 'npc' || phase === 'reply') {
      speak(npcLine, lang, npc.id, { isNpc: true });
    } else if (phase === 'silence') {
      stopSpeaking();
    }
  }, [phase, npcLine, isEs, npc.id]);

  useEffect(
    () => () => {
      window.clearTimeout(replyTimerRef.current);
      stopSpeaking();
    },
    [],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const options = useMemo(() => buildOptions(npc.favoriteTopics ?? [], talked), [npc.id, round]);

  const showChoices = useCallback(() => {
    setRound((r) => r + 1);
    setTimeLeft(ANSWER_SECONDS);
    resolving.current = false;
    setPhase('choose');
  }, []);

  // Greeting subtitle -> options
  useEffect(() => {
    if (phase !== 'npc') return;
    const t = window.setTimeout(showChoices, 3600);
    return () => window.clearTimeout(t);
  }, [phase, showChoices]);

  // After the NPC reply (or silence) -> next options
  useEffect(() => {
    if (phase !== 'reply' && phase !== 'silence') return;
    const t = window.setTimeout(showChoices, 6500);
    return () => window.clearTimeout(t);
  }, [phase, showChoices]);

  // After the player line -> wait for NPC reply handled in pick()

  const speakPlayerThenReply = useCallback(
    async (line: string, replyText: string) => {
      const lang = isEs ? 'es' : 'en';
      window.clearTimeout(replyTimerRef.current);
      prefetchSpeech(replyText, lang, npc.id);

      let transitioned = false;
      const moveToReply = (delayMs: number) => {
        if (transitioned) return;
        transitioned = true;
        window.clearTimeout(replyTimerRef.current);
        replyTimerRef.current = window.setTimeout(() => {
          setNpcLine(replyText);
          setPhase('reply');
        }, delayMs);
      };

      if (isVoiceMuted() || !speechSupported) {
        setPlayerLine(line);
        setPhase('player');
        moveToReply(2300);
        return;
      }

      // Wait for the fast warm-worker player clip so subtitle & voice start together (0ms lag)
      const voiceId = getPlayerVoiceId();
      await prepareSpeech(line, lang, voiceId);
      setPlayerLine(line);
      setPhase('player');

      // Safety cap in case audio never resolves
      replyTimerRef.current = window.setTimeout(() => moveToReply(0), 9000);
      speak(line, lang, voiceId, {
        isNpc: false,
        onEnd: () => moveToReply(250),
      });
    },
    [isEs, npc.id],
  );

  const pick = useCallback(
    async (item: TopicOption) => {
      if (busy || resolving.current) return;
      resolving.current = true;
      stopSpeaking();
      setSituationBanner(null);
      const result = await onSelectTopic(npc.id, item.code, item.subtopic);
      if (!result) {
        resolving.current = false;
        setPhase('choose');
        return;
      }
      setTalked((prev) => [...prev, item.subtopic ?? item.code]);
      setLastDelta(result.affinityDelta);
      setFlag(result.fightTriggered ? 'fight' : result.becameFriends ? 'friend' : null);
      setSituationBanner(result.situationBanner ?? null);
      if (result.fightTriggered) {
        setShaking(true);
        window.setTimeout(() => setShaking(false), 650);
      }
      void speakPlayerThenReply(result.playerLine, result.npcReply);
    },
    [busy, npc.id, onSelectTopic, speakPlayerThenReply],
  );

  // Countdown
  useEffect(() => {
    if (phase !== 'choose') return;
    if (timeLeft <= 0) {
      resolving.current = true;
      setPlayerLine(isEs ? '… (no dijiste nada)' : '… (you said nothing)');
      setNpcLine(
        isEs
          ? `${npc.name} te mira raro y mira el celular. Se enfrió el clima…`
          : `${npc.name} gives you a weird look and checks their phone. Awkward…`,
      );
      setFlag(null);
      setPhase('silence');
      return;
    }
    const t = window.setTimeout(() => setTimeLeft((v) => +(v - 0.1).toFixed(1)), 100);
    return () => window.clearTimeout(t);
  }, [phase, timeLeft, isEs, npc.name]);

  // Number keys 1-5
  useEffect(() => {
    if (phase !== 'choose') return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) {
        e.stopPropagation();
        void pick(options[n - 1]);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [phase, options, pick]);

  const handleShareClick = async () => {
    if (busy || !onShareDrink || !heldDrinkName || phase !== 'choose') return;
    stopSpeaking();
    const reply = await onShareDrink(npc.id);
    if (!reply) return;
    setLastDelta(16);
    setFlag(null);
    setSituationBanner(null);
    resolving.current = true;
    const shareLine = isEs
      ? `🥤 Tomá, te comparto un trago de mi ${heldDrinkName}.`
      : `🥤 Here, share a sip of my ${heldDrinkName}.`;
    void speakPlayerThenReply(shareLine, reply);
  };

  const barColor = getBarColor(npc.affinity, npc.hostile, npc.befriended);
  const moodLabel = getMoodLabel(npc.affinity, npc.hostile, npc.befriended, isEs);
  const choosing = phase === 'choose';
  const showPlayer = phase === 'player';
  const pct = Math.max(0, Math.min(100, (timeLeft / ANSWER_SECONDS) * 100));

  return (
    <div className="tt-backdrop">
      <div className={`tt-stage ${shaking ? 'is-fight-shake' : ''}`}>
        <div className="tt-top">
          <div className="tt-who">
            <strong>{npc.name}</strong>
            <span>{moodLabel}</span>
          </div>
          <div className="tt-affinity" title={isEs ? 'Nivel de agrado' : 'Affinity'}>
            <div className="tt-affinity-track">
              <div
                className="tt-affinity-fill"
                style={{ width: `${Math.max(0, Math.min(100, npc.affinity))}%`, background: barColor }}
              />
            </div>
            <small>
              {npc.affinity}%
              {lastDelta !== null && lastDelta !== 0 && (
                <em className={lastDelta > 0 ? 'delta-up' : 'delta-down'}>
                  {' '}
                  ({lastDelta > 0 ? `+${lastDelta}` : lastDelta})
                </em>
              )}
            </small>
          </div>
          {speechSupported && (
            <button
              type="button"
              className="phone-close-btn"
              title={isEs ? 'Voz' : 'Voice'}
              onClick={() => {
                setVoiceMuted(!muted);
                setMuted(!muted);
              }}
            >
              {muted ? '🔇' : '🔊'}
            </button>
          )}
          <button type="button" className="phone-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="tt-bottom">
          {situationBanner && (phase === 'reply' || phase === 'choose') && (
            <div
              className={`tt-situation-banner ${flag === 'fight' ? 'is-fight' : flag === 'friend' ? 'is-friend' : ''}`}
              role="status"
            >
              {situationBanner}
            </div>
          )}

          {!choosing && (
            <p
              key={`${phase}-${showPlayer ? playerLine : npcLine}`}
              className={`tt-subtitle ${showPlayer || (phase === 'silence' && false) ? 'is-player' : ''} ${
                phase === 'reply' && flag === 'fight' ? 'is-fight' : ''
              } ${phase === 'reply' && flag === 'friend' ? 'is-friend' : ''}`}
            >
              <span className="tt-speaker">{showPlayer ? (isEs ? 'Vos' : 'You') : npc.name}</span>
              {showPlayer ? playerLine : npcLine}
            </p>
          )}

          {choosing && (
            <>
              <p className="tt-subtitle tt-dim">
                <span className="tt-speaker">{npc.name}</span>
                {npcLine}
              </p>
              <div className="tt-timer" aria-hidden>
                <div
                  className={`tt-timer-fill ${timeLeft <= 5 ? 'is-low' : ''}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="tt-options">
                {options.map((item, idx) => (
                  <button
                    key={`${round}-${item.subtopic ?? item.code}`}
                    type="button"
                    disabled={busy}
                    className="tt-option"
                    onClick={() => void pick(item)}
                  >
                    <b>{idx + 1}</b>
                    <span>
                      {item.icon} {isEs ? item.labelEs : item.labelEn}
                    </span>
                  </button>
                ))}
              </div>
              {heldDrinkName && onShareDrink && (
                <button type="button" className="tt-share" disabled={busy} onClick={handleShareClick}>
                  {isEs
                    ? `🥤 Compartir vaso de ${heldDrinkName}`
                    : `🥤 Share cup of ${heldDrinkName}`}
                </button>
              )}
            </>
          )}

          <button type="button" className="tt-leave" onClick={onClose}>
            {isEs ? 'Seguir caminando' : 'Keep walking'}
          </button>
        </div>
      </div>
    </div>
  );
}
