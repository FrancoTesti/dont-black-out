import { useState } from 'react';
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

interface ChatTurn {
  playerLine: string;
  npcReply: string;
  delta: number;
  becameFriends: boolean;
  fightTriggered: boolean;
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
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [shaking, setShaking] = useState(false);

  const topics: Array<{
    code: NpcTopic;
    subtopic?: NpcSubtopic;
    icon: string;
    labelEs: string;
    labelEn: string;
    rude?: boolean;
  }> = [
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

  const handleTopicClick = async (topic: (typeof topics)[number]) => {
    if (busy) return;
    const result = await onSelectTopic(npc.id, topic.code, topic.subtopic);
    if (!result) return;

    setLastDelta(result.affinityDelta);
    setTurns((prev) => [
      ...prev,
      {
        playerLine: result.playerLine,
        npcReply: result.npcReply,
        delta: result.affinityDelta,
        becameFriends: result.becameFriends,
        fightTriggered: result.fightTriggered,
      },
    ]);

    if (result.fightTriggered) {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 650);
    }
  };

  const handleShareClick = async () => {
    if (busy || !onShareDrink || !heldDrinkName) return;
    const reply = await onShareDrink(npc.id);
    if (!reply) return;
    setLastDelta(16);
    setTurns((prev) => [
      ...prev,
      {
        playerLine: isEs
          ? `🥤 Tomá, te comparto un trago de mi ${heldDrinkName}.`
          : `🥤 Here, share a sip of my ${heldDrinkName}.`,
        npcReply: reply,
        delta: 16,
        becameFriends: false,
        fightTriggered: false,
      },
    ]);
  };

  const barColor = getBarColor(npc.affinity, npc.hostile, npc.befriended);
  const moodLabel = getMoodLabel(npc.affinity, npc.hostile, npc.befriended, isEs);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal-card npc-chat-card ${shaking ? 'is-fight-shake' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="npc-chat-head">
          <div>
            <span className="scene-phase-pill">{moodLabel}</span>
            <h2>{npc.name}</h2>
            {npc.bio && <p className="npc-bio">{npc.bio}</p>}
          </div>
          <button type="button" className="phone-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Affinity / Agrado meter */}
        <div className="npc-affinity-box">
          <div className="npc-affinity-head">
            <span>{isEs ? 'Nivel de Agrado' : 'Likability / Affinity'}</span>
            <strong>
              {npc.affinity}%
              {lastDelta !== null && lastDelta !== 0 && (
                <em className={lastDelta > 0 ? 'delta-up' : 'delta-down'}>
                  {' '}
                  ({lastDelta > 0 ? `+${lastDelta}` : lastDelta})
                </em>
              )}
            </strong>
          </div>
          <div className="fps-bar-track npc-affinity-track">
            <div
              className="fps-bar-fill"
              style={{
                width: `${Math.max(0, Math.min(100, npc.affinity))}%`,
                background: barColor,
              }}
            />
          </div>
          <small className="npc-affinity-hint">
            {isEs
              ? '80%+ suma +1 Amigo · Comentarios irrespetuosos bajan el agrado y pueden desatar pelea'
              : '80%+ adds +1 Friend · Disrespectful comments drop affinity and can start a fight'}
          </small>
        </div>

        {/* Conversation log */}
        <div className="npc-dialogue-feed">
          <div className="chat-bubble is-in">
            <span className="chat-sender">{npc.name}</span>
            <p>{npc.greeting}</p>
          </div>

          {turns.map((turn, idx) => (
            <div key={idx} className="npc-turn-pair">
              <div className="chat-bubble is-out">
                <p>{turn.playerLine}</p>
              </div>
              <div
                className={`chat-bubble is-in ${turn.fightTriggered ? 'is-fight-bubble' : turn.becameFriends ? 'is-friend-bubble' : ''}`}
              >
                <span className="chat-sender">{npc.name}</span>
                <p>{turn.npcReply}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Share held cup action */}
        {heldDrinkName && onShareDrink && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={handleShareClick}
          >
            {isEs
              ? `🥤 Compartir vaso de ${heldDrinkName} (+Agrado, menos alcohol para vos)`
              : `🥤 Share cup of ${heldDrinkName} (+Affinity, less alcohol for you)`}
          </button>
        )}

        {/* Topic buttons */}
        <div className="npc-topic-label">
          {isEs ? '¿De qué querés hablar?' : 'Choose a conversation topic:'}
        </div>
        <div className="npc-topics-grid">
          {topics.map((item) => {
            const seen = npc.talkedTopics.includes(item.subtopic ?? item.code);
            return (
              <button
                key={item.subtopic ?? item.code}
                type="button"
                disabled={busy}
                className={`npc-topic-btn ${item.rude ? 'is-rude' : ''} ${seen && !item.rude ? 'is-seen' : ''}`}
                onClick={() => handleTopicClick(item)}
              >
                <span>{item.icon}</span>
                <span>{isEs ? item.labelEs : item.labelEn}</span>
                {seen && !item.rude && <small>✓</small>}
              </button>
            );
          })}
        </div>

        <button type="button" className="btn btn-secondary npc-leave-btn" onClick={onClose}>
          {isEs ? 'Seguir caminando' : 'Keep walking'}
        </button>
      </div>
    </div>
  );
}
