import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { NpcDialogueView, NpcTopic, ZoneNpcView } from '@/types/api';

interface NpcChatModalProps {
  npc: ZoneNpcView;
  busy: boolean;
  heldDrinkName?: string | null;
  onShareDrink?: (npcId: string) => Promise<string | null>;
  onSelectTopic: (npcId: string, topic: NpcTopic) => Promise<NpcDialogueView | null>;
  onClose: () => void;
}

interface ChatTurn {
  playerLine: string;
  npcReply: string;
  delta: number;
  becameFriends: boolean;
  fightTriggered: boolean;
}

function getMoodLabel(affinity: number, hostile: boolean, befriended: boolean, isEs: boolean): string {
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

  const topics: Array<{ code: NpcTopic; icon: string; labelEs: string; labelEn: string; rude?: boolean }> = [
    { code: 'football', icon: '⚽', labelEs: 'Fútbol', labelEn: 'Football' },
    { code: 'university', icon: '🎓', labelEs: 'Universidad / Facu', labelEn: 'University' },
    { code: 'school', icon: '🏫', labelEs: 'Escuela / Secundaria', labelEn: 'High School' },
    { code: 'music', icon: '🎵', labelEs: 'Música y DJ', labelEn: 'Music & DJ' },
    { code: 'vibe', icon: '✨', labelEs: 'Tirar buena onda', labelEn: 'Good vibes' },
    {
      code: 'rude',
      icon: '💀',
      labelEs: 'Comentario feo / Irrespetuoso',
      labelEn: 'Rude & disrespectful remark',
      rude: true,
    },
  ];

  const handleTopicClick = async (topic: NpcTopic) => {
    if (busy) return;
    const result = await onSelectTopic(npc.id, topic);
    if (!result) return;

    setLastDelta(result.affinityDelta);
    setTurns((prev) => [
      ...prev.slice(-3),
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
      ...prev.slice(-3),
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
            const seen = npc.talkedTopics.includes(item.code);
            return (
              <button
                key={item.code}
                type="button"
                disabled={busy}
                className={`npc-topic-btn ${item.rude ? 'is-rude' : ''} ${seen && !item.rude ? 'is-seen' : ''}`}
                onClick={() => handleTopicClick(item.code)}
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
