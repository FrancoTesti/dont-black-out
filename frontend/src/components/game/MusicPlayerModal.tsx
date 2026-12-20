import { useRef } from 'react';
import { MUSIC_TRACKS, type MusicTrackId } from '@/audio/gameAudio';
import { useLanguage } from '@/context/LanguageContext';

interface MusicPlayerModalProps {
  isPlaying: boolean;
  trackId: MusicTrackId;
  usingCustom: boolean;
  customName: string | null;
  onTogglePlay: () => void;
  onSelectTrack: (trackId: MusicTrackId) => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onUploadFile: (file: File) => void;
  onPlayCustom: () => void;
  onClose: () => void;
}

export function MusicPlayerModal({
  isPlaying,
  trackId,
  usingCustom,
  customName,
  onTogglePlay,
  onSelectTrack,
  onNextTrack,
  onPrevTrack,
  onUploadFile,
  onPlayCustom,
  onClose,
}: MusicPlayerModalProps) {
  const { locale } = useLanguage();
  const isEs = locale === 'es';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTrack = MUSIC_TRACKS.find((t) => t.id === trackId) ?? MUSIC_TRACKS[0];
  const nowPlayingTitle = usingCustom && customName
    ? customName
    : isEs
      ? activeTrack.nameEs
      : activeTrack.nameEn;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="music-modal">
        <div className="music-head">
          <div>
            <h3>🎵 {isEs ? 'Equipo de música' : 'Music System'}</h3>
            <span className="music-copyright-pill">
              ✓ {isEs ? 'Música 100% sin copyright' : '100% Copyright-Free Audio'}
            </span>
          </div>
          <button type="button" className="phone-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className={`music-now-playing ${isPlaying ? 'is-playing' : ''}`}>
          <div className="music-eq" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="music-track-meta">
            <small>
              {isPlaying
                ? isEs
                  ? 'SONANDO AHORA'
                  : 'NOW PLAYING'
                : isEs
                  ? 'APAGADO'
                  : 'OFF'}
            </small>
            <strong>{nowPlayingTitle}</strong>
            {!usingCustom && <small>{activeTrack.bpm} BPM</small>}
          </div>
        </div>

        <div className="music-controls">
          <button type="button" className="btn btn-secondary" onClick={onPrevTrack}>
            ⏮ {isEs ? 'Anterior' : 'Prev'}
          </button>
          <button
            type="button"
            className={`btn ${isPlaying ? 'btn-danger' : 'btn-primary'}`}
            onClick={onTogglePlay}
          >
            {isPlaying
              ? isEs
                ? '⏹ Apagar'
                : '⏹ Turn Off'
              : isEs
                ? '▶ Prender'
                : '▶ Turn On'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onNextTrack}>
            {isEs ? 'Siguiente' : 'Next'} ⏭
          </button>
        </div>

        <div className="music-list">
          {MUSIC_TRACKS.map((track) => {
            const selected = !usingCustom && track.id === trackId;
            return (
              <button
                key={track.id}
                type="button"
                className={`music-list-item ${selected ? 'is-selected' : ''}`}
                onClick={() => onSelectTrack(track.id)}
              >
                <span>
                  {selected && isPlaying ? '🔊' : '🎶'} {isEs ? track.nameEs : track.nameEn}
                </span>
                <small>{track.bpm} BPM</small>
              </button>
            );
          })}

          {customName && (
            <button
              type="button"
              className={`music-list-item ${usingCustom ? 'is-selected' : ''}`}
              onClick={onPlayCustom}
            >
              <span>
                {usingCustom && isPlaying ? '🔊' : '🎧'} {customName}
              </span>
              <small>{isEs ? 'Local' : 'Local'}</small>
            </button>
          )}
        </div>

        <div className="music-upload-row">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            📁 {isEs ? 'Agregar tu propia música (MP3/WAV)' : 'Add your own audio file (MP3/WAV)'}
          </button>
        </div>
      </div>
    </div>
  );
}
