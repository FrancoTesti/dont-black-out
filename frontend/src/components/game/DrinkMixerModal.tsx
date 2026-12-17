import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { RunActionView } from '@/types/api';
import { DRINK_SPECS, getBlendedLiquidColor } from './scene/drinkStyles';

interface DrinkMixerModalProps {
  drinks: RunActionView[];
  onConfirm: (action: RunActionView, mixRatio?: number) => void;
  onClose: () => void;
}

const PRESETS = [
  { ratio: 20, labelEs: '20/80 Suave', labelEn: '20/80 Light' },
  { ratio: 30, labelEs: '30/70 Clásico', labelEn: '30/70 Classic' },
  { ratio: 50, labelEs: '50/50 Fuerte', labelEn: '50/50 Strong' },
  { ratio: 70, labelEs: '70/30 Cargado', labelEn: '70/30 Heavy' },
  { ratio: 100, labelEs: '100% PURO', labelEn: '100% NEAT' },
];

function estimateAlcohol(baseDelta: number, ratio: number, mixable: boolean): number {
  if (!mixable) return baseDelta;
  if (ratio === 0) return 0;
  const r = ratio / 100;
  const mult = (ratio / 40) * (1 + Math.max(0, r - 0.5) * 0.45);
  return Math.round(baseDelta * mult);
}

export function DrinkMixerModal({ drinks, onConfirm, onClose }: DrinkMixerModalProps) {
  const { locale, t } = useLanguage();
  const [selectedCode, setSelectedCode] = useState<string>(drinks[0]?.code ?? 'fernet');
  const selected = drinks.find((d) => d.code === selectedCode) ?? drinks[0];
  const spec = selected ? DRINK_SPECS[selected.code] : undefined;
  const [ratio, setRatio] = useState<number>(spec?.defaultRatio ?? 30);

  if (!selected || !spec) return null;

  const handleSelectDrink = (code: string) => {
    setSelectedCode(code);
    setRatio(DRINK_SPECS[code]?.defaultRatio ?? 30);
  };

  const liquidColor = getBlendedLiquidColor(selected.code, spec.mixable ? ratio : undefined);
  const mixerName = spec.mixerName?.[locale] ?? '';
  const estAlc = estimateAlcohol(selected.alcoholDelta, ratio, spec.mixable);
  const mixerPct = 100 - ratio;

  const dangerLabel =
    !spec.mixable
      ? ''
      : ratio === 0
        ? t.game.mixer.pureMixer
        : ratio <= 30
          ? t.game.mixer.levelLight
          : ratio <= 55
            ? t.game.mixer.levelMedium
            : ratio < 90
              ? t.game.mixer.levelHeavy
              : t.game.mixer.levelNeat;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="mixer-card" onClick={(e) => e.stopPropagation()}>
        <div className="mixer-head">
          <h2>{t.game.mixer.title}</h2>
          <button type="button" className="btn btn-secondary mixer-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="mixer-grid">
          {drinks.map((drink) => {
            const dSpec = DRINK_SPECS[drink.code];
            const isSelected = drink.code === selected.code;
            return (
              <button
                key={drink.code}
                type="button"
                className={`mixer-drink-btn ${isSelected ? 'is-selected' : ''}`}
                disabled={!drink.canAfford}
                onClick={() => handleSelectDrink(drink.code)}
              >
                <span
                  className="mixer-swatch"
                  style={{ background: dSpec?.liquidColor ?? '#38e8ff' }}
                />
                <span className="mixer-drink-name">{drink.name}</span>
                <small>{drink.cost > 0 ? `$${drink.cost}` : t.game.free}</small>
              </button>
            );
          })}
        </div>

        <div className="mixer-preview-row">
          <div className="mixer-glass">
            <div
              className="mixer-glass-liquid"
              style={{
                height: '82%',
                background: spec.mixable
                  ? `linear-gradient(to top, ${spec.liquidColor} 0%, ${liquidColor} ${ratio}%, ${spec.mixerColor ?? liquidColor} 100%)`
                  : liquidColor,
              }}
            />
            {spec.foamColor && (
              <div className="mixer-glass-foam" style={{ background: spec.foamColor }} />
            )}
          </div>

          <div className="mixer-info">
            <h3>{selected.name}</h3>
            <p className="muted-text">{selected.description}</p>
            <div className="mixer-stats">
              <span className={estAlc >= 40 ? 'chip-danger' : 'chip-ok'}>
                {t.game.stats.alcohol}: {estAlc > 0 ? `+${estAlc}%` : `${estAlc}%`}
              </span>
              <span>
                {t.game.mixer.sipsLabel}: {spec.sips}
              </span>
              <span>
                {selected.cost > 0 ? `$${selected.cost}` : t.game.free}
              </span>
            </div>
            {dangerLabel && (
              <p className={`mixer-warn ${ratio >= 80 ? 'is-danger' : ''}`}>{dangerLabel}</p>
            )}
          </div>
        </div>

        {spec.mixable && (
          <div className="mixer-slider-box">
            <div className="mixer-slider-labels">
              <span>
                {selected.name}: <strong>{ratio}%</strong>
              </span>
              <span>
                {mixerName}: <strong>{mixerPct}%</strong>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={ratio}
              onChange={(e) => setRatio(Number(e.target.value))}
              className="mixer-range"
            />
            <div className="mixer-presets">
              {PRESETS.map((p) => (
                <button
                  key={p.ratio}
                  type="button"
                  className={`preset-btn ${ratio === p.ratio ? 'is-active' : ''}`}
                  onClick={() => setRatio(p.ratio)}
                >
                  {locale === 'es' ? p.labelEs : p.labelEn}
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary mixer-confirm"
          disabled={!selected.canAfford}
          onClick={() => onConfirm(selected, spec.mixable ? ratio : undefined)}
        >
          {t.game.mixer.grabCta}
        </button>
      </div>
    </div>
  );
}
