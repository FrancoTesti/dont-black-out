import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { RunView } from '@/types/api';

interface PhoneModalProps {
  run: RunView;
  busy: boolean;
  onChoosePlan: (plan: 'friends' | 'solo') => void;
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
            💬 {isEs ? 'Chat' : 'Chat'}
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
                <small>{isEs ? 'Santi, Mica, Tomi' : 'Santi, Mica, Tomi'}</small>
              </div>

              <div className="chat-messages">
                <div className="chat-bubble is-in">
                  <span className="chat-sender">Santi</span>
                  <p>
                    {isEs
                      ? 'Eu! Hoy explotan las barras LED del boliche 🪩 ¿Qué plan pintó?'
                      : 'Yo! The club is gonna be packed tonight 🪩 What is the plan?'}
                  </p>
                </div>
                <div className="chat-bubble is-in">
                  <span className="chat-sender">Mica</span>
                  <p>
                    {isEs
                      ? 'Acordate de sacar la entrada QR por acá y llevar el DNI, el patovica está re estricto!'
                      : 'Remember to buy the QR ticket here and grab your ID, security is super strict!'}
                  </p>
                </div>

                {run.plan !== 'pending' && (
                  <div className="chat-bubble is-out">
                    <p>
                      {run.plan === 'friends'
                        ? isEs
                          ? '¡Vengan para casa que armamos previa! 🥃'
                          : 'Come over, pre-game at my place! 🥃'
                        : isEs
                          ? 'Hoy salgo solo a ver qué onda, ¡nos cruzamos adentro!'
                          : 'Rolling solo tonight, see you guys inside!'}
                    </p>
                  </div>
                )}
              </div>

              {run.plan === 'pending' && (
                <div className="chat-replies">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busy}
                    onClick={() => onChoosePlan('friends')}
                  >
                    {isEs
                      ? 'Previa con los pibes (+1 amigo, +8 hype)'
                      : 'Pre-game with squad (+1 friend, +8 hype)'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={busy}
                    onClick={() => onChoosePlan('solo')}
                  >
                    {isEs ? 'Salir solo (+$15 ahorrados)' : 'Go solo (+$15 saved)'}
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
                      onClick={onBuyTicket}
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
                  {isEs ? 'Elegir plan en el chat' : 'Choose your plan in chat'}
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
