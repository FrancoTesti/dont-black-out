import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import type { RunSummary } from '@/types/api';

interface EndingSummaryProps {
  summary: RunSummary;
  onPlayAgain: () => void;
}

export function EndingSummary({ summary, onPlayAgain }: EndingSummaryProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { run, choices } = summary;
  const isVictory = run.status === 'won';

  return (
    <section className={`ending-card ${isVictory ? 'ending-victory' : 'ending-defeat'}`}>
      <span className="ending-badge">
        {isVictory ? t.game.ending.victory : t.game.ending.defeat}
      </span>
      <h1 className="ending-title">{run.ending?.title}</h1>
      <p className="ending-desc">{run.ending?.description}</p>

      <div className="ending-stats">
        <div className="counter-chip">
          <span className="counter-label">{t.game.ending.finalScore}</span>
          <strong>{run.stats.score}</strong>
        </div>
        <div className="counter-chip">
          <span className="counter-label">{t.game.ending.friendsMade}</span>
          <strong>{run.stats.friends}</strong>
        </div>
        <div className="counter-chip">
          <span className="counter-label">{t.game.ending.endedAt}</span>
          <strong>{run.clock}</strong>
        </div>
      </div>

      <div className="ending-choices">
        <h2>{t.game.ending.choicesTitle}</h2>
        {choices.length === 0 ? (
          <p className="muted-text">{t.game.ending.noChoices}</p>
        ) : (
          <ul className="summary-list">
            {choices.map((item, idx) => (
              <li key={`${item.eventCode}-${idx}`} className="summary-row">
                <div>
                  <span className="summary-clock">{item.clock}</span>
                  <strong>{item.eventTitle}</strong>
                  <p>{item.choiceLabel}</p>
                </div>
                <div className="summary-pct">
                  <strong>{item.percentage}%</strong>
                  <small>{t.game.ending.sameChoice}</small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!user && <p className="guest-hint">{t.game.ending.guestHint}</p>}

      <div className="hero-cta">
        <button type="button" className="btn btn-primary" onClick={onPlayAgain}>
          {t.game.ending.playAgain}
        </button>
        <Link to="/endings" className="btn btn-secondary">
          {t.game.ending.viewEndings}
        </Link>
      </div>
    </section>
  );
}
