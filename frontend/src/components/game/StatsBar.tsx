import { useLanguage } from '@/context/LanguageContext';
import type { RunView } from '@/types/api';

interface StatsBarProps {
  stats: RunView['stats'];
}

export function StatsBar({ stats }: StatsBarProps) {
  const { t } = useLanguage();

  const meters = [
    { key: 'alcohol', label: t.game.stats.alcohol, value: stats.alcohol, tone: 'danger' },
    {
      key: 'hype',
      label: t.game.stats.hype,
      value: Math.min(100, stats.hype),
      raw: stats.hype,
      tone: 'accent',
    },
    { key: 'bladder', label: t.game.stats.bladder, value: stats.bladder, tone: 'warn' },
    { key: 'energy', label: t.game.stats.energy, value: stats.energy, tone: 'ok' },
  ];

  return (
    <section className="stats-panel" aria-label="Stats">
      <div className="meters-grid">
        {meters.map((meter) => (
          <div key={meter.key} className="meter-item">
            <div className="meter-head">
              <span>{meter.label}</span>
              <strong>{meter.raw !== undefined ? meter.raw : `${meter.value}%`}</strong>
            </div>
            <div className="meter-track">
              <div
                className={`meter-fill meter-${meter.tone}`}
                style={{ width: `${Math.max(0, Math.min(100, meter.value))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="counters-row">
        <div className="counter-chip">
          <span className="counter-label">{t.game.stats.cash}</span>
          <strong>${stats.cash}</strong>
        </div>
        <div className="counter-chip">
          <span className="counter-label">{t.game.stats.friends}</span>
          <strong>{stats.friends}</strong>
        </div>
        <div className="counter-chip">
          <span className="counter-label">{t.game.stats.score}</span>
          <strong>{stats.score}</strong>
        </div>
      </div>
    </section>
  );
}
