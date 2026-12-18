import { useLanguage } from '@/context/LanguageContext';
import type { RunView } from '@/types/api';

interface BouncerDoorModalProps {
  run: RunView;
  busy: boolean;
  onOpenPhone: () => void;
  onConfirmEntry: () => void;
  onClose: () => void;
}

export function BouncerDoorModal({
  run,
  busy,
  onOpenPhone,
  onConfirmEntry,
  onClose,
}: BouncerDoorModalProps) {
  const { locale } = useLanguage();
  const isEs = locale === 'es';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card npc-chat-card" onClick={(e) => e.stopPropagation()}>
        <div className="npc-chat-head">
          <div>
            <span className="scene-phase-pill">
              {isEs ? '🚪 Control de Patovicas' : '🚪 Bouncer Door Check'}
            </span>
            <h2>
              {isEs
                ? 'Patovica Marcos y Rolo te frenan en la puerta'
                : 'Bouncers Marcos & Rolo stop you at the door'}
            </h2>
          </div>
          <button type="button" className="phone-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <p className="bouncer-quote">
          {isEs
            ? '“Buenas noches. Mostrame DNI físico y la entrada QR del celular para entrar al boliche.”'
            : '“Good evening. Show me your physical ID and the QR pass on your phone to enter.”'}
        </p>

        <div className="bouncer-check-row">
          <span className={`check-pill ${run.hasId ? 'is-ok' : 'is-miss'}`}>
            {run.hasId ? '✅ DNI físico' : isEs ? '❌ Sin DNI (quedó en casa)' : '❌ Missing ID'}
          </span>
          <span className={`check-pill ${run.hasTicket ? 'is-ok' : 'is-miss'}`}>
            {run.hasTicket
              ? isEs
                ? '✅ Entrada QR'
                : '✅ QR Ticket'
              : isEs
                ? '❌ Sin entrada QR'
                : '❌ Missing QR Ticket'}
          </span>
        </div>

        {!run.hasTicket && (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={busy}
            onClick={onOpenPhone}
          >
            {isEs
              ? `📱 Sacar el celu y comprar entrada QR ($${run.clubEntryFee})`
              : `📱 Pull out phone & buy QR ticket ($${run.clubEntryFee})`}
          </button>
        )}

        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={onConfirmEntry}
        >
          {run.hasId && run.hasTicket
            ? isEs
              ? 'Mostrar DNI + QR y entrar al boliche'
              : 'Show ID + QR and enter the club'
            : isEs
              ? 'Intentar pasar igual…'
              : 'Try to get in anyway…'}
        </button>

        <button type="button" className="btn btn-secondary" disabled={busy} onClick={onClose}>
          {isEs ? 'Dar un paso atrás a la vereda' : 'Step back onto the sidewalk'}
        </button>
      </div>
    </div>
  );
}
