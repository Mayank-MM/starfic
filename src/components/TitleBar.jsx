import React, { useState } from 'react';
import { Disc3, Expand, Lightbulb, Maximize2, Minus, Monitor, Music2, Pin, RotateCw, X } from 'lucide-react';
import { FONT_OPTIONS, SIZE_OPTIONS } from '../data/stylesRegistry';

export function TitleBar({
  fontSize,
  onChangeFontSize,
  fontFamily,
  onChangeFontFamily,
  screenMode,
  onChangeScreenMode,
  onEnterLyricsFullscreen,
  showCdObject,
  onToggleCdObject,
  useAlbumColors,
  onToggleAlbumColors,
  blurInactive,
  onToggleBlurInactive,
  lumenBorder,
  onToggleLumenBorder,
  lumenAllApps,
  onToggleLumenAllApps,
  lumenColorMode,
  onChangeLumenColorMode,
  lumenCustomColor,
  onChangeLumenCustomColor,
  alwaysOnTop,
  onToggleAlwaysOnTop,
  isSpotifyConnected,
  onOpenSettings,
  isElectron,
}) {
  const [openMenu, setOpenMenu] = useState(null); // 'size' | 'font' | 'screen' | 'aesthetics' | null

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  return (
    <header className="topbar">
      <div className="brand-name">
        <span className="brand-star">✦</span>
        <span className="brand-word">star</span>
        <span className="brand-word-accent">fic</span>
      </div>

      <div className="topbar-center no-drag">
        <div className="pill-nav">
          <button
            type="button"
            className={`pill-nav-btn ${openMenu === 'size' ? 'active' : ''}`}
            onClick={() => toggleMenu('size')}
          >
            Size
          </button>
          <button
            type="button"
            className={`pill-nav-btn ${openMenu === 'font' ? 'active' : ''}`}
            onClick={() => toggleMenu('font')}
          >
            Font
          </button>
          <button
            type="button"
            className={`pill-nav-btn ${openMenu === 'screen' ? 'active' : ''}`}
            onClick={() => toggleMenu('screen')}
          >
            Screen
          </button>
          <button
            type="button"
            className={`pill-nav-btn ${openMenu === 'aesthetics' ? 'active' : ''}`}
            onClick={() => toggleMenu('aesthetics')}
          >
            Aesthetics
          </button>
        </div>

        {openMenu === 'size' && (
          <div className="popover-menu" onMouseLeave={() => setOpenMenu(null)}>
            <div className="popover-title">Lyric Size</div>
            <div className="popover-grid">
              {SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`popover-chip ${fontSize === opt.value ? 'active' : ''}`}
                  onClick={() => {
                    onChangeFontSize(opt.value);
                    setOpenMenu(null);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {openMenu === 'font' && (
          <div className="popover-menu" onMouseLeave={() => setOpenMenu(null)}>
            <div className="popover-title">Typography</div>
            <div className="popover-grid">
              {FONT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`popover-chip ${fontFamily === opt.family ? 'active' : ''}`}
                  onClick={() => {
                    onChangeFontFamily(opt.family);
                    setOpenMenu(null);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {openMenu === 'screen' && (
          <div className="popover-menu" onMouseLeave={() => setOpenMenu(null)}>
            <div className="popover-title">Screen Layout</div>
            <div className="popover-grid">
              {[
                { id: 'studio', label: 'Studio' },
                { id: 'cinema', label: 'Cinema' },
                { id: 'compact', label: 'Mini Overlay' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`popover-chip ${screenMode === m.id ? 'active' : ''}`}
                  onClick={() => {
                    onChangeScreenMode(m.id);
                    setOpenMenu(null);
                  }}
                >
                  {m.label}
                </button>
              ))}
              <button
                type="button"
                className="popover-chip"
                onClick={() => {
                  setOpenMenu(null);
                  onEnterLyricsFullscreen();
                }}
              >
                Lyrics Only (Fullscreen)
              </button>
            </div>
          </div>
        )}

        {openMenu === 'aesthetics' && (
          <div className="popover-menu">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="popover-title">Aesthetics</div>
              <button
                type="button"
                className="win-btn"
                onClick={() => setOpenMenu(null)}
                title="Close"
                style={{ width: 22, height: 22 }}
              >
                <X size={12} />
              </button>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={useAlbumColors}
                onChange={(e) => onToggleAlbumColors(e.target.checked)}
              />
              Dynamic album-art colors
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={blurInactive}
                onChange={(e) => onToggleBlurInactive(e.target.checked)}
              />
              Blur inactive lines
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={lumenBorder}
                onChange={onToggleLumenBorder}
              />
              Lumen moving border light
            </label>
            {isElectron && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={lumenAllApps}
                  onChange={onToggleLumenAllApps}
                />
                Lumen light only (All apps • Ctrl+Shift+B)
              </label>
            )}
            <div className="popover-title" style={{ marginTop: 4 }}>Lumen Color</div>
            <div className="lumen-swatches">
              <button
                type="button"
                className={`popover-chip ${lumenColorMode === 'auto' ? 'active' : ''}`}
                onClick={() => onChangeLumenColorMode('auto')}
                title="Match playing song"
              >
                Auto
              </button>
              <button
                type="button"
                className={`popover-chip ${lumenColorMode === 'rainbow' ? 'active' : ''}`}
                onClick={() => onChangeLumenColorMode('rainbow')}
                title="Rainbow"
              >
                Rainbow
              </button>
              {['#ffffff', '#38bdf8', '#f43f5e', '#a855f7', '#22c55e', '#f59e0b'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  className={`lumen-swatch ${
                    lumenColorMode === 'custom' && lumenCustomColor === hex ? 'active' : ''
                  }`}
                  style={{ background: hex }}
                  onClick={() => onChangeLumenCustomColor(hex)}
                  title={hex}
                />
              ))}
              <input
                type="color"
                className="lumen-color-picker"
                value={lumenCustomColor}
                onChange={(e) => onChangeLumenCustomColor(e.target.value)}
                title="Pick custom Lumen color"
              />
            </div>
          </div>
        )}
      </div>

      <div className="topbar-right no-drag">
        <div className="source-pill">
          <button
            type="button"
            className={`source-dot-btn ${isSpotifyConnected ? 'spotify-active' : ''}`}
            onClick={onOpenSettings}
            title={isSpotifyConnected ? 'Spotify Connected' : 'Connect Spotify'}
          >
            <Disc3 size={14} />
          </button>
          <button
            type="button"
            className={`source-dot-btn ${!isSpotifyConnected ? 'demo-active' : ''}`}
            onClick={onOpenSettings}
            title="Demo / Local Player"
          >
            <Music2 size={14} />
          </button>
        </div>

        <div className="source-pill">
          <button
            type="button"
            className={`source-dot-btn ${showCdObject ? 'demo-active' : ''}`}
            onClick={onToggleCdObject}
            title="Switch between Lyrics & CD Album Cover"
          >
            <Disc3 size={13} />
          </button>
          <button
            type="button"
            className={`source-dot-btn ${lumenBorder ? 'demo-active' : ''}`}
            onClick={onToggleLumenBorder}
            title="Toggle Lumen Moving Border Light"
          >
            <Lightbulb size={13} />
          </button>
          {isElectron && (
            <button
              type="button"
              className={`source-dot-btn ${lumenAllApps ? 'spotify-active' : ''}`}
              onClick={onToggleLumenAllApps}
              title="Lumen Light Only — Apply to All Apps (Ctrl+Shift+B)"
            >
              <Monitor size={13} />
            </button>
          )}
          <button
            type="button"
            className="source-dot-btn"
            onClick={onEnterLyricsFullscreen}
            title="Lyrics Only Fullscreen (Esc to exit)"
          >
            <Expand size={13} />
          </button>
          <button
            type="button"
            className={`source-dot-btn ${alwaysOnTop ? 'spotify-active' : ''}`}
            onClick={onToggleAlwaysOnTop}
            title="Pin Always on Top"
          >
            <Pin size={13} />
          </button>
          <button
            type="button"
            className="source-dot-btn"
            onClick={onOpenSettings}
            title="Settings & Sync"
          >
            <RotateCw size={13} />
          </button>
        </div>

        {isElectron && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginLeft: 4 }}>
            <button
              type="button"
              className="win-btn"
              onClick={() => window.electronAPI?.minimize()}
              title="Minimize"
            >
              <Minus size={14} />
            </button>
            <button
              type="button"
              className="win-btn"
              onClick={() => window.electronAPI?.maximize()}
              title="Maximize"
            >
              <Maximize2 size={13} />
            </button>
            <button
              type="button"
              className="win-btn close"
              onClick={() => window.electronAPI?.close()}
              title="Close"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
