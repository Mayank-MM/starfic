import React, { useState } from 'react';
import { X } from 'lucide-react';
import { getRedirectUri, getSavedClientId } from '../services/spotifyService';

export function SettingsModal({
  isOpen,
  onClose,
  isElectron,
  smtcActive,
  isSpotifyConnected,
  onConnectSpotify,
  onDisconnectSpotify,
  lyricOffsetMs,
  onChangeOffsetMs,
  fontSize,
  onChangeFontSize,
  blurInactive,
  onToggleBlurInactive,
  authError,
}) {
  const [clientId, setClientId] = useState(() => getSavedClientId());
  const [showManualSpotify, setShowManualSpotify] = useState(false);
  const redirectUri = getRedirectUri();

  if (!isOpen) return null;

  const handleConnect = (e) => {
    e.preventDefault();
    if (clientId.trim()) {
      onConnectSpotify(clientId.trim());
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">starfic Settings</div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={17} />
          </button>
        </div>

        {isElectron && (
          <div className="setting-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="setting-label">Automatic Spotify Sync</span>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: smtcActive ? '#6ee7a0' : 'rgba(255,255,255,0.6)',
                }}
              >
                {smtcActive ? 'Syncing Now' : 'Waiting for Spotify'}
              </span>
            </div>
            <div className="setting-help">
              No setup or login needed! Simply play any song in Spotify Desktop and{' '}
              <strong>starfic</strong> automatically detects the track, progress, and synced lyrics.
            </div>
          </div>
        )}

        <div className="setting-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="setting-label">
              {isElectron ? 'Spotify Web API (Optional)' : 'Spotify Connection (PKCE OAuth)'}
            </div>
            {isElectron && !isSpotifyConnected && (
              <button
                type="button"
                className="demo-track-chip"
                onClick={() => setShowManualSpotify((v) => !v)}
              >
                {showManualSpotify ? 'Hide' : 'Configure'}
              </button>
            )}
          </div>

          {(!isElectron || showManualSpotify || isSpotifyConnected) && (
            <>
              <div className="setting-help">
                1. Create an app at <strong>developer.spotify.com/dashboard</strong>.
                <br />
                2. Add this exact Redirect URI in your Spotify App settings:
              </div>
              <div className="code-pill">{redirectUri}</div>
              <div className="setting-help">
                3. If your app is in <strong>Development Mode</strong>, add your Spotify account email under{' '}
                <strong>User Management</strong> in the Spotify Dashboard.
              </div>

              {!isSpotifyConnected ? (
                <form onSubmit={handleConnect} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input
                    type="text"
                    className="text-input"
                    placeholder="Paste your Spotify Client ID..."
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                  />
                  {authError && (
                    <div style={{ fontSize: '0.76rem', color: '#fca5a5' }}>{authError}</div>
                  )}
                  <button type="submit" className="btn-primary">
                    Connect with Spotify
                  </button>
                </form>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.82rem', color: '#6ee7a0', fontWeight: 600 }}>
                    Connected to Spotify
                  </span>
                  <button type="button" className="btn-secondary" onClick={onDisconnectSpotify}>
                    Disconnect
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="setting-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="setting-label">Lyrics Sync Offset</span>
            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>
              {lyricOffsetMs > 0 ? `+${lyricOffsetMs}` : lyricOffsetMs} ms
            </span>
          </div>
          <input
            type="range"
            min={-2500}
            max={2500}
            step={100}
            value={lyricOffsetMs}
            onChange={(e) => onChangeOffsetMs(Number(e.target.value))}
          />
          <div className="setting-help">
            Positive values make lyrics appear earlier; negative values delay them.
          </div>
        </div>

        <div className="setting-group">
          <div className="setting-label">Appearance</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { label: 'S', value: '1.5rem' },
              { label: 'M', value: '2rem' },
              { label: 'L', value: '2.45rem' },
              { label: 'XL', value: '2.9rem' },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                className={`demo-chip ${fontSize === opt.value ? 'active' : ''}`}
                onClick={() => onChangeFontSize(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 6,
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={blurInactive}
              onChange={(e) => onToggleBlurInactive(e.target.checked)}
            />
            Blur inactive lyric lines
          </label>
        </div>
      </div>
    </div>
  );
}
