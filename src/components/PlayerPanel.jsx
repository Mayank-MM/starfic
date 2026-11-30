import React from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { formatTime } from '../utils/lrcParser';

export function PlayerPanel({
  track,
  isPlaying,
  progressMs,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  isDemoMode,
  demoTracks,
  demoIndex,
  onSelectDemoTrack,
}) {
  const durationMs = track?.durationMs || 1;
  const pct = Math.min(100, Math.max(0, (progressMs / durationMs) * 100));

  const handleBarClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    onSeek(Math.round(ratio * durationMs));
  };

  return (
    <aside className="player-panel">
      <div className={`cover-wrapper ${isPlaying ? 'playing' : ''}`}>
        {track?.coverUrl && (
          <img className="cover-img" src={track.coverUrl} alt={track.title || 'Album art'} />
        )}
      </div>

      <div className="track-meta">
        <div className="track-title" title={track?.title}>
          {track?.title || 'Nothing Playing'}
        </div>
        <div className="track-artist" title={track?.artist}>
          {track?.artist || 'Open Spotify and play any song'}
        </div>
        {track?.album && (
          <div className="track-album" title={track.album}>
            {track.album}
          </div>
        )}
      </div>

      <div className="progress-container">
        <div className="progress-bar-wrap" onClick={handleBarClick} title="Click to seek">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="progress-times">
          <span>{formatTime(progressMs)}</span>
          <span>{formatTime(durationMs)}</span>
        </div>
      </div>

      <div className="controls-row">
        <button type="button" className="ctrl-btn" onClick={onPrev} title="Previous">
          <SkipBack size={18} />
        </button>
        <button
          type="button"
          className="ctrl-btn primary"
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        </button>
        <button type="button" className="ctrl-btn" onClick={onNext} title="Next">
          <SkipForward size={18} />
        </button>
      </div>

      {isDemoMode && demoTracks && (
        <div className="demo-switcher">
          {demoTracks.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              className={`demo-chip ${idx === demoIndex ? 'active' : ''}`}
              onClick={() => onSelectDemoTrack(idx)}
            >
              {t.title}
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
