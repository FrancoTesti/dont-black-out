import { useRef, type CSSProperties, type MouseEvent } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { GameZone, NightPhase } from '@/types/api';
import type { PointerState } from './scene/PovCamera';
import { SceneCanvas } from './scene/SceneCanvas';

interface SceneViewProps {
  zone: GameZone;
  zoneLabel: string;
  phase: NightPhase;
  clock: string;
  alcohol: number;
  friends: number;
  lastMessage: string | null;
  madeNewFriend: boolean;
}

function getAlcoholFilterStyle(alcohol: number): CSSProperties {
  if (alcohol <= 30) return {};
  if (alcohol <= 60) {
    const sat = 1 + ((alcohol - 30) / 30) * 0.38;
    return { filter: `saturate(${sat.toFixed(2)})` };
  }
  if (alcohol <= 85) {
    const progress = (alcohol - 60) / 25;
    const blur = (progress * 1.5).toFixed(2);
    return {
      filter: `saturate(1.45) contrast(1.06) blur(${blur}px)`,
    };
  }
  return {
    filter: 'saturate(1.65) contrast(1.12) blur(2.1px)',
  };
}

export function SceneView({
  zone,
  zoneLabel,
  phase,
  clock,
  alcohol,
  friends,
  lastMessage,
  madeNewFriend,
}: SceneViewProps) {
  const { t } = useLanguage();
  const pointerRef = useRef<PointerState>({ x: 0, y: 0 });
  const alcoholStyle = getAlcoholFilterStyle(alcohol);
  const isCritical = alcohol >= 86;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
  };

  const handleMouseLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  return (
    <div
      className={`scene-frame ${isCritical ? 'scene-critical' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="scene-canvas-wrap" style={alcoholStyle}>
        <SceneCanvas zone={zone} alcohol={alcohol} friends={friends} pointerRef={pointerRef} />
      </div>

      <div className="scene-halftone" aria-hidden="true" />
      <div className="scene-comic-frame" aria-hidden="true" />
      {isCritical && <div className="scene-vignette" aria-hidden="true" />}

      <div className="scene-overlay">
        <div className="scene-header">
          <div className="scene-title-group">
            <span className="scene-phase-pill">
              {phase === 'pregame' ? t.game.phasePregame : t.game.phaseClub}
            </span>
            <h1 className="scene-zone-title">{zoneLabel}</h1>
          </div>
          <div className="scene-meta-right">
            <span className="scene-clock">{clock}</span>
            <span className="scene-look-hint">{t.game.lookHint}</span>
          </div>
        </div>

        <div className="scene-footer">
          {isCritical && <p className="scene-alert">{t.game.dangerWarning}</p>}
          {madeNewFriend && <p className="scene-toast scene-toast-friend">{t.game.newFriend}</p>}
          {lastMessage && <p className="scene-caption">{lastMessage}</p>}
        </div>
      </div>
    </div>
  );
}
