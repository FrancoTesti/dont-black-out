import { useLanguage } from '@/context/LanguageContext';
import type { RunEventView } from '@/types/api';

interface EventModalProps {
  event: RunEventView;
  busy: boolean;
  onSelectChoice: (choiceCode: string) => void;
}

export function EventModal({ event, busy, onSelectChoice }: EventModalProps) {
  const { t } = useLanguage();

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="event-title">
      <div className="modal-card">
        <span className="modal-kicker">!</span>
        <h2 id="event-title" className="modal-title">
          {event.title}
        </h2>
        <p className="modal-desc">{event.description}</p>

        <div className="choice-list">
          {event.choices.map((choice) => (
            <button
              key={choice.code}
              type="button"
              className="choice-btn"
              disabled={!choice.allowed || busy}
              onClick={() => {
                try {
                  const stage = document.querySelector<HTMLElement>('.fps-stage');
                  const res = stage?.requestPointerLock?.() as unknown as Promise<void> | undefined;
                  if (res && typeof res.catch === 'function') res.catch(() => {});
                } catch {
                  // Ignore pointer lock cooldown errors
                }
                onSelectChoice(choice.code);
              }}
            >
              <span>{choice.label}</span>
              {!choice.allowed && choice.lockReason && (
                <small className="choice-lock">{t.game.lockReasons[choice.lockReason]}</small>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
