import { useState } from 'react';
import { playPhoneActionSound } from '@/audio/gameAudio';
import { useLanguage } from '@/context/LanguageContext';
import type { RunView, SelectableNightPlan } from '@/types/api';

interface PhoneModalProps {
  run: RunView;
  busy: boolean;
  onChoosePlan: (plan: SelectableNightPlan) => void;
  onBuyTicket: () => void;
  onClose: () => void;
}

type PhoneTab = 'chat' | 'ticket' | 'check';

export function PhoneModal({
  run,
  busy,
  onChoosePlan,
  onBuyTicket,
  onClose,
}: PhoneModalProps) {
  const { locale, t } = useLanguage();
  const [tab, setTab] = useState<PhoneTab>(run.plan === 'pending' ? 'chat' : 'ticket');
  const isEs = locale === 'es';

  const canAffordTicket = run.stats.cash >= run.clubEntryFee;

  const chosenReplyText = () => {
    if (run.plan === 'pregame_friends' || run.plan === 'friends') {
      return isEs
        ? '¡Vengan para casa que hacemos previa acá antes de salir! 🥃'
        : 'Come over to my place, pre-game here before the club! 🥃';
    }
    if (run.plan === 'direct_friends') {
      return isEs
        ? 'Salgo de la cama y nos vemos directo en el bondi para ir al boliche 🚌'
        : 'Getting out of bed now, let us meet straight on the bus to the club 🚌';
    }
    return isEs
      ? 'Hoy me mando directo al boliche solo, ¡nos cruzamos adentro!'
      : 'Heading straight to the club solo tonight, see you inside!';
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="phone-frame" onClick={(e) => e.stopPropagation()}>
        <div className="phone-notch" />
        <div className="phone-status-bar">
          <span>{run.clock}</span>
          <span>5G · 84%</span>
          <button type="button" className="phone-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="phone-tabs">
          <button
            type="button"
            className={tab === 'chat' ? 'is-active' : ''}
            onClick={() => setTab('chat')}
          >
            💬 Chat
            {run.plan === 'pending' && <span className="phone-badge">1</span>}
          </button>
          <button
            type="button"
            className={tab === 'ticket' ? 'is-active' : ''}
            onClick={() => setTab('ticket')}
          >
            🎟️ {isEs ? 'Entrada' : 'Ticket'}
            {!run.hasTicket && run.phase === 'pregame' && <span className="phone-badge">!</span>}
          </button>
          <button
            type="button"
            className={tab === 'check' ? 'is-active' : ''}
            onClick={() => setTab('check')}
          >
            ✅ {isEs ? 'Lista' : 'Check'}
          </button>
        </div>

        <div className="phone-screen">
          {tab === 'chat' && (
            <div className="phone-chat">
              <div className="chat-header">
                <strong>{isEs ? 'Los Pibes 🔥' : 'The Squad 🔥'}</strong>
                <small>Santi, Mica, Tomi</small>
              </div>

              <div className="chat-messages">
                <div className="chat-bubble is-in">
                  <span className="chat-sender">Santi</span>
                  <p>
                    {isEs
                      ? '¡Eu! ¿Seguís tirado en la cama? Hoy explota el boliche 🪩 ¿Hacemos previa en tu casa o vamos directo?'
                      : 'Yo! Still in bed? The club is packed tonight 🪩 Pre-game at yours or head straight there?'}
                  </p>
                </div>
                <div className="chat-bubble is-in">
                  <span className="chat-sender">Mica</span>
                  <p>
                    {isEs
                      ? 'Decidí por acá así nos organizamos, y no te olvides la entrada QR ni el DNI de tu mesa de luz!'
                      : 'Pick the plan here so we organize, and do not forget your QR ticket and ID on your nightstand!'}
                  </p>
                </div>

                {run.plan !== 'pending' && (
                  <div className="chat-bubble is-out">
                    <p>{chosenReplyText()}</p>
                  </div>
                )}
              </div>

              {run.plan === 'pending' && (
                <div className="chat-replies">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busy}
                    onClick={() => {
                      playPhoneActionSound();
                      onChoosePlan('pregame_friends');
                    }}
                  >
                    {isEs
                      ? '🏠 Hacer previa en casa con los pibes (+1 amigo, +8 hype)'
                      : '🏠 Host pre-game with squad (+1 friend, +8 hype)'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={busy}
                    onClick={() => {
                      playPhoneActionSound();
                      onChoosePlan('direct_friends');
                    }}
                  >
                    {isEs
                      ? '🚌 Ir directo al boliche con amigos (+1 amigo, +10% energía)'
                      : '🚌 Go straight to club with friends (+1 friend, +10% energy)'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={busy}
                    onClick={() => {
                      playPhoneActionSound();
                      onChoosePlan('direct_solo');
                    }}
                  >
                    {isEs
                      ? '🚶 Ir directo al boliche solo (+$15 ahorrados)'
                      : '🚶 Go straight to club solo (+$15 saved)'}
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === 'ticket' && (
            <div className="phone-ticket">
              <h3>{isEs ? 'Entrada Digital QR' : 'Digital QR Pass'}</h3>
              {run.hasTicket ? (
                <div className="qr-card is-valid">
                  <div className="qr-grid" aria-hidden="true" />
                  <strong>{isEs ? 'ENTRADA VALIDADA' : 'TICKET VALID'}</strong>
                  <small>DON&apos;T BLACK OUT · {run.clock}</small>
                </div>
              ) : (
                <div className="qr-card is-locked">
                  <p>
                    {isEs
                      ? 'Sin esta entrada el patovica no te deja entrar al boliche.'
                      : 'Without this pass the bouncer will turn you away.'}
                  </p>
                  <div className="qr-price">${run.clubEntryFee}</div>
                  {run.phase === 'pregame' && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={busy || !canAffordTicket}
                      onClick={() => {
                        playPhoneActionSound();
                        onBuyTicket();
                      }}
                    >
                      {canAffordTicket
                        ? isEs
                          ? `Comprar ahora ($${run.clubEntryFee})`
                          : `Buy now ($${run.clubEntryFee})`
                        : t.game.hud.notEnoughCash}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'check' && (
            <div className="phone-check">
              <h3>{isEs ? 'Antes de salir' : 'Before leaving'}</h3>
              <ul>
                <li className={run.plan !== 'pending' ? 'is-ok' : ''}>
                  {run.plan !== 'pending' ? '✅' : '⬜'}{' '}
                  {isEs
                    ? 'Organizar en el chat (¿previa o directo?)'
                    : 'Organize in chat (pre-game or direct?)'}
                </li>
                <li className={run.hasId ? 'is-ok' : ''}>
                  {run.hasId ? '✅' : '⬜'}{' '}
                  {isEs ? 'DNI físico (mesa de luz del cuarto)' : 'Physical ID (bedroom nightstand)'}
                </li>
                <li className={run.hasTicket ? 'is-ok' : ''}>
                  {run.hasTicket ? '✅' : '⬜'}{' '}
                  {isEs ? `Entrada QR ($${run.clubEntryFee})` : `QR Ticket ($${run.clubEntryFee})`}
                </li>
              </ul>
              <p className="muted-text">
                {isEs
                  ? 'Tecla [P] para abrir/cerrar el celular en cualquier momento.'
                  : 'Press [P] to open/close your phone anytime.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
