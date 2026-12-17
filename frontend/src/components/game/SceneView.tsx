import { useState, type CSSProperties, type MouseEvent } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { GameZone, NightPhase } from '@/types/api';

interface SceneViewProps {
  zone: GameZone;
  zoneLabel: string;
  phase: NightPhase;
  clock: string;
  alcohol: number;
  lastMessage: string | null;
  madeNewFriend: boolean;
}

const ZONE_THEMES: Record<GameZone, { bg: string; glowA: string; glowB: string; icon: string }> = {
  living_room: {
    bg: 'linear-gradient(135deg, #1b1530 0%, #2d1b4e 55%, #120e1f 100%)',
    glowA: 'rgba(255, 166, 48, 0.35)',
    glowB: 'rgba(255, 62, 127, 0.25)',
    icon: '🛋️',
  },
  kitchen: {
    bg: 'linear-gradient(135deg, #12242c 0%, #1d3c47 55%, #0c171c 100%)',
    glowA: 'rgba(56, 232, 255, 0.32)',
    glowB: 'rgba(255, 214, 102, 0.2)',
    icon: '🧊',
  },
  pregame_restroom: {
    bg: 'linear-gradient(135deg, #16202a 0%, #253445 55%, #0e141a 100%)',
    glowA: 'rgba(130, 220, 255, 0.3)',
    glowB: 'rgba(255, 255, 255, 0.14)',
    icon: '🪞',
  },
  pregame_patio: {
    bg: 'linear-gradient(135deg, #0d1b2a 0%, #1b263b 55%, #081018 100%)',
    glowA: 'rgba(82, 183, 136, 0.28)',
    glowB: 'rgba(116, 198, 157, 0.18)',
    icon: '🌙',
  },
  dance_floor: {
    bg: 'linear-gradient(135deg, #240046 0%, #5a189a 48%, #10002b 100%)',
    glowA: 'rgba(255, 0, 110, 0.5)',
    glowB: 'rgba(56, 232, 255, 0.45)',
    icon: '🪩',
  },
  bar: {
    bg: 'linear-gradient(135deg, #2b0f1e 0%, #591c37 52%, #14070e 100%)',
    glowA: 'rgba(255, 190, 11, 0.38)',
    glowB: 'rgba(255, 62, 127, 0.38)',
    icon: '🍸',
  },
  club_restroom: {
    bg: 'linear-gradient(135deg, #141b29 0%, #2a243d 55%, #0b0e14 100%)',
    glowA: 'rgba(56, 232, 255, 0.3)',
    glowB: 'rgba(255, 62, 127, 0.26)',
    icon: '🚪',
  },
  club_patio: {
    bg: 'linear-gradient(135deg, #0b132b 0%, #1c2541 55%, #070c1a 100%)',
    glowA: 'rgba(111, 255, 233, 0.26)',
    glowB: 'rgba(255, 62, 127, 0.16)',
    icon: '💨',
  },
  food_stand: {
    bg: 'linear-gradient(135deg, #2c1608 0%, #5e2c0d 55%, #160a03 100%)',
    glowA: 'rgba(255, 159, 28, 0.45)',
    glowB: 'rgba(255, 77, 109, 0.24)',
    icon: '🌭',
  },
};

function getAlcoholVisualStyle(alcohol: number): CSSProperties {
  if (alcohol <= 30) return {};
  if (alcohol <= 60) {
    const sat = 1 + ((alcohol - 30) / 30) * 0.4;
    return { filter: `saturate(${sat.toFixed(2)})` };
  }
  if (alcohol <= 85) {
    const progress = (alcohol - 60) / 25;
    const blur = (progress * 1.4).toFixed(2);
    const tilt = (progress * 1.4).toFixed(2);
    return {
      filter: `saturate(1.45) blur(${blur}px)`,
      transform: `rotate(${tilt}deg) scale(1.02)`,
    };
  }
  return {
    filter: 'saturate(1.6) contrast(1.1) blur(2px)',
    transform: 'rotate(-1.8deg) scale(1.04)',
  };
}

export function SceneView({
  zone,
  zoneLabel,
  phase,
  clock,
  alcohol,
  lastMessage,
  madeNewFriend,
}: SceneViewProps) {
  const { t } = useLanguage();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const theme = ZONE_THEMES[zone];
  const alcoholStyle = getAlcoholVisualStyle(alcohol);
  const isCritical = alcohol >= 86;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * -16, y: ny * -10 });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <div
      className={`scene-frame ${isCritical ? 'scene-critical' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="scene-backdrop"
        style={{
          background: theme.bg,
          ...alcoholStyle,
        }}
      >
        <div
          className="scene-glow scene-glow-a"
          style={{
            background: theme.glowA,
            transform: `translate(${offset.x}px, ${offset.y}px)`,
          }}
        />
        <div
          className="scene-glow scene-glow-b"
          style={{
            background: theme.glowB,
            transform: `translate(${-offset.x}px, ${-offset.y}px)`,
          }}
        />
        <div className="scene-halftone" aria-hidden="true" />
      </div>

      {isCritical && <div className="scene-vignette" aria-hidden="true" />}

      <div className="scene-overlay">
        <div className="scene-header">
          <span className="scene-phase-pill">
            {phase === 'pregame' ? t.game.phasePregame : t.game.phaseClub}
          </span>
          <span className="scene-clock">{clock}</span>
        </div>

        <div className="scene-center">
          <span className="scene-icon" aria-hidden="true">
            {theme.icon}
          </span>
          <h1 className="scene-zone-title">{zoneLabel}</h1>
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
