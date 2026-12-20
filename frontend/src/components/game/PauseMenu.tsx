import { useEffect, useState, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import {
  getPlayerVoiceId,
  refreshTtsStatus,
  speak,
  speechSupported,
  stopSpeaking,
  subscribeTtsStatus,
  voiceStatus,
} from '@/utils/speech';
import {
  getSettings,
  resetSettings,
  subscribeSettings,
  updateSettings,
  type GameSettings,
} from '@/utils/settings';

type Screen = 'main' | 'options';
type Tab = 'sound' | 'gameplay';

interface PauseMenuProps {
  onResume: () => void;
}

function useSettings(): GameSettings {
  return useSyncExternalStore(subscribeSettings, getSettings);
}

export function PauseMenu({ onResume }: PauseMenuProps) {
  const { locale } = useLanguage();
  const es = locale === 'es';
  const navigate = useNavigate();
  const s = useSettings();
  const [screen, setScreen] = useState<Screen>('main');
  const [tab, setTab] = useState<Tab>('sound');
  const [, setTick] = useState(0);

  // Voices load asynchronously in most browsers; refresh the status line when they do.
  useEffect(() => {
    refreshTtsStatus();
    const bump = () => setTick((n) => n + 1);
    const unsub = subscribeTtsStatus(bump);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', bump);
    }
    return () => {
      unsub();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener('voiceschanged', bump);
      }
    };
  }, []);

  useEffect(() => () => stopSpeaking(), []);

  const testVoice = () =>
    speak(
      es
        ? 'Che, ¿viste qué lindo está el boliche hoy? Vamos a tomar algo, pero con medida.'
        : "Hey, the club looks great tonight. Let's grab a drink, but take it easy.",
      es ? 'es' : 'en',
      getPlayerVoiceId(s.playerGender),
      { isNpc: false },
    );

  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const status = voiceStatus(es ? 'es' : 'en');

  const slider = (
    label: string,
    key: keyof GameSettings,
    min: number,
    max: number,
    step: number,
    fmt: (v: number) => string,
  ) => (
    <div className="pm-row">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={s[key] as number}
        onChange={(e) => updateSettings({ [key]: Number(e.target.value) })}
      />
      <b>{fmt(s[key] as number)}</b>
    </div>
  );

  const check = (label: string, key: keyof GameSettings) => (
    <label className="pm-row">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={s[key] as boolean}
        onChange={(e) => updateSettings({ [key]: e.target.checked })}
      />
    </label>
  );

  return (
    <div className="pm-backdrop" role="dialog" aria-modal="true">
      <div className="pm-card">
        <h2 className="pm-title">{screen === 'main' ? (es ? 'PAUSA' : 'PAUSED') : es ? 'OPCIONES' : 'OPTIONS'}</h2>
        {screen === 'main' && (
          <>
            <p className="pm-sub">Don&apos;t Black Out · {es ? 'Cuidate esta noche' : 'Stay safe tonight'}</p>
            <button className="pm-btn pm-primary" onClick={onResume}>
              {es ? 'CONTINUAR' : 'RESUME'}
            </button>
            <button className="pm-btn" onClick={() => setScreen('options')}>
              {es ? 'OPCIONES' : 'OPTIONS'}
            </button>
            <button className="pm-btn" onClick={() => navigate('/')}>
              {es ? 'SALIR AL MENÚ' : 'EXIT TO MENU'}
            </button>
          </>
        )}
        {screen === 'options' && (
          <>
            <div className="pm-tabs">
              <button className={tab === 'sound' ? 'is-on' : ''} onClick={() => setTab('sound')}>
                🔊 {es ? 'Sonido' : 'Sound'}
              </button>
              <button className={tab === 'gameplay' ? 'is-on' : ''} onClick={() => setTab('gameplay')}>
                🎮 {es ? 'Jugabilidad' : 'Gameplay'}
              </button>
            </div>
            {tab === 'sound' && (
              <>
                {slider(es ? 'Volumen general' : 'Master volume', 'masterVolume', 0, 1, 0.05, pct)}
                {check(es ? 'Voces de los personajes' : 'Character voices', 'voiceEnabled')}
                <div className="pm-row">
                  <span>{es ? 'Tu personaje (voz)' : 'Your character (voice)'}</span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className={`pm-mini ${s.playerGender === 'male' ? 'is-on' : ''}`}
                      onClick={() => updateSettings({ playerGender: 'male' })}
                    >
                      👨 {es ? 'Hombre' : 'Male'}
                    </button>
                    <button
                      type="button"
                      className={`pm-mini ${s.playerGender === 'female' ? 'is-on' : ''}`}
                      onClick={() => updateSettings({ playerGender: 'female' })}
                    >
                      👩 {es ? 'Mujer' : 'Female'}
                    </button>
                  </div>
                </div>
                {slider(es ? 'Volumen de voces' : 'Voice volume', 'voiceVolume', 0, 1, 0.05, pct)}
                <div className="pm-row">
                  <span>{es ? 'Probar voz' : 'Test voice'}</span>
                  <button className="pm-mini" onClick={testVoice} disabled={!speechSupported}>
                    ▶ {es ? 'Escuchar' : 'Play'}
                  </button>
                </div>
                <p className="pm-hint">
                  {status === 'unsupported'
                    ? es
                      ? '⚠ Tu navegador no soporta voces.'
                      : '⚠ Your browser has no speech support.'
                    : status === 'neural-ar'
                      ? '✓ IA Neural activa · Español Argentino (voces únicas por NPC)'
                      : status === 'neural-en'
                        ? '✓ Neural AI active · English (unique voice per NPC)'
                        : status === 'none'
                          ? es
                            ? '⚠ No hay voz en español instalada en este navegador.'
                            : '⚠ No English voice found in this browser.'
                          : `${es ? 'Voz detectada' : 'Detected voice'}: ${status}`}
                </p>
              </>
            )}
            {tab === 'gameplay' && (
              <>
                {slider(es ? 'Sensibilidad del mouse' : 'Mouse sensitivity', 'sensitivity', 0.3, 2.5, 0.1, (v) => `${v.toFixed(1)}×`)}
                {check(es ? 'Invertir mouse (arriba/abajo)' : 'Invert mouse (up/down)', 'invertY')}
                {check(es ? 'Ayuda de controles' : 'Controls hint', 'showControlsHint')}
              </>
            )}
            <div className="pm-actions">
              <button
                className="pm-btn"
                onClick={() =>
                  resetSettings(
                    tab === 'sound'
                      ? ['masterVolume', 'voiceVolume', 'voiceEnabled']
                      : ['sensitivity', 'invertY', 'showControlsHint'],
                  )
                }
              >
                {es ? 'RESTAURAR SECCIÓN' : 'RESET SECTION'}
              </button>
              <button className="pm-btn" onClick={() => setScreen('main')}>
                {es ? 'VOLVER' : 'BACK'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
