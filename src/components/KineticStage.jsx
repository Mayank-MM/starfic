import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Music2,
  Pause,
  Pin,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { getIconForWord } from '../utils/wordIcons';

export function KineticStage({
  activeStyle,
  allStyles,
  onSelectStyle,
  onPrevStyle,
  onNextStyle,
  syncedLines,
  plainLines,
  activeIndex,
  activeWordIndex,
  isLoading,
  instrumental,
  onSeekToLine,
  track,
  isPlaying,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  alwaysOnTop,
  onToggleAlwaysOnTop,
  screenMode,
  showCdObject,
  isLyricsFullscreen,
  isLockScreenMode,
  onExitLyricsFullscreen,
  onOpenCustomLyrics,
}) {
  const [showExitHint, setShowExitHint] = useState(false);
  const [clockNow, setClockNow] = useState(() => new Date());
  const spotifyScrollRef = useRef(null);
  const spotifyActiveRef = useRef(null);
  const cdCoverScrollRef = useRef(null);
  const cdCoverActiveRef = useRef(null);

  useEffect(() => {
    if (activeStyle.layout === 'spotify-lyrics' && spotifyActiveRef.current && spotifyScrollRef.current) {
      spotifyActiveRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex, activeStyle.layout]);

  useEffect(() => {
    if (showCdObject && cdCoverActiveRef.current && cdCoverScrollRef.current) {
      cdCoverActiveRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex, showCdObject]);

  useEffect(() => {
    if (!isLockScreenMode) return;
    setClockNow(new Date());
    const id = setInterval(() => setClockNow(new Date()), 10000);
    return () => clearInterval(id);
  }, [isLockScreenMode]);

  useEffect(() => {
    if (!isLyricsFullscreen) {
      setShowExitHint(false);
      return;
    }
    setShowExitHint(true);
    const timer = setTimeout(() => setShowExitHint(false), 1000);
    return () => clearTimeout(timer);
  }, [isLyricsFullscreen]);

  const currentLine =
    activeIndex >= 0 && syncedLines[activeIndex]
      ? syncedLines[activeIndex]
      : syncedLines[0] || null;
  const words = (currentLine?.text || '').split(/\s+/).filter(Boolean);
  const safeWordIdx = Math.max(0, Math.min(words.length - 1, activeWordIndex));

  const renderLyrics = () => {
    if (showCdObject) {
      return (
        <div className="cd-inline-wrap">
          <div className="cd-assembly large">
            {/* Rotating CD Disc attached on the right */}
            <div
              className={`cd-disc ${isPlaying ? 'spinning' : 'paused'}`}
              onClick={onTogglePlay}
              title={isPlaying ? 'Click CD to pause' : 'Click CD to play'}
            >
              {track?.coverUrl && (
                <img className="cd-disc-art" src={track.coverUrl} alt={track?.title || 'CD Art'} />
              )}
              <div className="cd-disc-grooves" />
              <div className="cd-disc-sheen" />
              <div className="cd-disc-ring" />
              <div className="cd-disc-hub" />
              <div className="cd-disc-hole" />
            </div>

            {/* Concept 2: Clear Acrylic Jewel Case with Ribbed Spine & Corner Hinge Pins */}
            <div className="cd-jewel-case ref-case concept-2">
              <div className="cd-spine ribbed">
                <span className="cd-hinge-pin top" />
                <span className="cd-hinge-pin bottom" />
              </div>
              <div className="cd-corner-notch top-right" />
              <div className="cd-corner-notch bottom-right" />
              <div className="cd-cover-frame translucent">
                <div className="cd-cover-lyrics-scrim" />
                <div className="cd-cover-lyrics-scroll" ref={cdCoverScrollRef}>
                  {isLoading ? (
                    <div className="cd-cover-status">Loading lyrics...</div>
                  ) : instrumental ? (
                    <div className="cd-cover-status">Instrumental</div>
                  ) : syncedLines && syncedLines.length > 0 ? (
                    <div className="cd-cover-lyrics-list">
                      {syncedLines.map((line, idx) => {
                        const isActive = idx === activeIndex;
                        const isPassed = activeIndex >= 0 && idx < activeIndex;
                        return (
                          <div
                            key={`${line.timeMs}-${idx}`}
                            ref={isActive ? cdCoverActiveRef : null}
                            className={`cd-cover-lyric-line ${
                              isActive ? 'active' : isPassed ? 'passed' : 'upcoming'
                            }`}
                            onClick={() => onSeekToLine(line.timeMs)}
                            title="Click to jump to this line"
                          >
                            {line.text}
                          </div>
                        );
                      })}
                    </div>
                  ) : plainLines && plainLines.length > 0 ? (
                    <div className="cd-cover-lyrics-list">
                      {plainLines.map((line, i) => (
                        <div key={i} className="cd-cover-lyric-line passed">
                          {line}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="cd-cover-status">
                      <div>No lyrics found</div>
                      {onOpenCustomLyrics && (
                        <button
                          type="button"
                          className="popover-chip"
                          style={{ marginTop: 8 }}
                          onClick={onOpenCustomLyrics}
                        >
                          Add / Search Lyrics
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <div className="cd-plastic-glare" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (isLoading) {
      return <div className="stage-placeholder">Loading synced lyrics...</div>;
    }

    if (instrumental) {
      return (
        <div className="stage-placeholder">
          <Music2 size={32} style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>Instrumental</div>
        </div>
      );
    }

    if (!syncedLines || syncedLines.length === 0) {
      if (plainLines && plainLines.length > 0) {
        return (
          <div className="neon-scroll">
            {plainLines.map((line, i) => (
              <div key={i} className="neon-line active" style={{ fontSize: '1.3rem', opacity: 0.85 }}>
                {line}
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="stage-placeholder">
          {track?.coverUrl && (
            <img className="no-lyrics-cover" src={track.coverUrl} alt={track.title || 'Album art'} />
          )}
          <div>No synced lyrics found for this track.</div>
          {onOpenCustomLyrics && !isLyricsFullscreen && (
            <button
              type="button"
              className="selected-pill"
              style={{ marginTop: 12 }}
              onClick={onOpenCustomLyrics}
            >
              Search or Add .lrc Lyrics
            </button>
          )}
        </div>
      );
    }

    const layout = activeStyle.layout;

    // 1. SHIP (3D drifting word wall)
    if (layout === 'ship') {
      return (
        <div className="ship-wall">
          {words.map((word, idx) => {
            const state = idx === safeWordIdx ? 'active' : idx < safeWordIdx ? 'passed' : 'upcoming';
            const offsetX = ((idx % 3) - 1) * 14;
            return (
              <span
                key={`${activeIndex}-${idx}-${word}`}
                className={`ship-word ${state}`}
                style={{ marginLeft: `${offsetX}px` }}
                onClick={() => currentLine && onSeekToLine(currentLine.timeMs)}
              >
                {word}
              </span>
            );
          })}
        </div>
      );
    }

    // 2. FISHEYE & FISHEYE VISUAL (3-word bulging lens stack + optional icons, matching screenshot 2)
    if (layout === 'fisheye' || layout === 'fisheye-visual') {
      const showIcons = layout === 'fisheye-visual';
      // Keep a 3-word window centered around the active word (or start at 0)
      let start = Math.max(0, safeWordIdx - 1);
      if (start + 3 > words.length) {
        start = Math.max(0, words.length - 3);
      }
      const visibleWords = words.slice(start, start + 3);

      return (
        <div className="fisheye-stack" onClick={() => currentLine && onSeekToLine(currentLine.timeMs)}>
          {visibleWords.map((word, i) => {
            const actualIdx = start + i;
            const isMiddle = i === 1 || (visibleWords.length < 3 && actualIdx === safeWordIdx);
            const isActive = actualIdx === safeWordIdx;
            const Icon = showIcons ? getIconForWord(word) : null;
            const tilt = i === 0 ? '-1.5deg' : i === 2 ? '-1deg' : '0deg';

            return (
              <div
                key={`${activeIndex}-${actualIdx}-${word}`}
                className={`fisheye-row ${isMiddle ? 'lens-center' : 'lens-edge'} ${
                  isActive ? 'word-active' : ''
                }`}
                style={{ '--tilt': tilt }}
              >
                <span className={`fisheye-word ${isActive ? 'highlighted-box' : ''}`}>
                  {word}
                </span>
                {Icon && (
                  <span className="fisheye-icon">
                    <Icon size={isMiddle ? 38 : 28} strokeWidth={2.2} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    // 3. VISUAL (Centered word stack with icons)
    if (layout === 'visual') {
      return (
        <div className="visual-stack" onClick={() => currentLine && onSeekToLine(currentLine.timeMs)}>
          {words.map((word, idx) => {
            const isActive = idx === safeWordIdx;
            const Icon = getIconForWord(word);
            return (
              <div
                key={`${activeIndex}-${idx}-${word}`}
                className={`visual-row ${isActive ? 'active' : idx < safeWordIdx ? 'passed' : 'upcoming'}`}
              >
                <span>{word}</span>
                {Icon && <Icon size={24} className="visual-inline-icon" />}
              </div>
            );
          })}
        </div>
      );
    }

    // 4. CODESTYLE
    if (layout === 'codestyle') {
      const typedWords = words.slice(0, safeWordIdx + 1);
      return (
        <div className="codestyle-box" onClick={() => currentLine && onSeekToLine(currentLine.timeMs)}>
          <div className="code-header">
            <span className="code-dot red" />
            <span className="code-dot yellow" />
            <span className="code-dot green" />
            <span className="code-filename">lyrics.ts</span>
          </div>
          <div className="code-line">
            <span className="code-kw">const</span>{' '}
            <span className="code-var">line</span> ={' '}
            <span className="code-str">"</span>
            {typedWords.map((w, idx) => (
              <span key={idx} className="code-token">
                {w}
                {idx < typedWords.length - 1 ? ' ' : ''}
              </span>
            ))}
            <span className="code-cursor" />
            <span className="code-str">"</span>;
          </div>
        </div>
      );
    }

    // 5. BRANCHES (SVG line drawing with glowing word nodes)
    if (layout === 'branches') {
      const count = Math.max(1, words.length);
      return (
        <div className="branches-scene" onClick={() => currentLine && onSeekToLine(currentLine.timeMs)}>
          <svg className="branches-svg" viewBox="0 0 800 120" preserveAspectRatio="none">
            <line x1="40" y1="60" x2="760" y2="60" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
            <line
              x1="40"
              y1="60"
              x2={40 + (720 * (safeWordIdx + 1)) / count}
              y2="60"
              stroke="#34d399"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
          <div className="branches-nodes">
            {words.map((w, idx) => (
              <div key={idx} className={`branch-node ${idx <= safeWordIdx ? 'lit' : ''} ${idx === safeWordIdx ? 'current' : ''}`}>
                <span className="node-dot" />
                <span className="node-label">{w}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 6. WEB (Radial spider-web strands per word)
    if (layout === 'web') {
      const count = Math.max(1, words.length);
      return (
        <div className="web-scene" onClick={() => currentLine && onSeekToLine(currentLine.timeMs)}>
          <svg className="web-svg" viewBox="0 0 420 260">
            <circle cx="210" cy="130" r="45" fill="none" stroke="rgba(255,255,255,0.12)" />
            <circle cx="210" cy="130" r="95" fill="none" stroke="rgba(255,255,255,0.12)" />
            {words.map((_, idx) => {
              const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
              const x2 = 210 + Math.cos(angle) * 115;
              const y2 = 130 + Math.sin(angle) * 115;
              return (
                <line
                  key={idx}
                  x1="210"
                  y1="130"
                  x2={x2}
                  y2={y2}
                  stroke={idx <= safeWordIdx ? '#fb923c' : 'rgba(255,255,255,0.16)'}
                  strokeWidth={idx === safeWordIdx ? 2.5 : 1.2}
                />
              );
            })}
          </svg>
          <div className="web-words">
            {words.map((w, idx) => (
              <span key={idx} className={`web-word ${idx === safeWordIdx ? 'active' : idx < safeWordIdx ? 'lit' : ''}`}>
                {w}
              </span>
            ))}
          </div>
        </div>
      );
    }

    // 7. CONSTELLATION (Star-by-star traced line)
    if (layout === 'constellation') {
      const count = Math.max(1, words.length);
      const pts = words.map((_, idx) => ({
        x: 60 + (idx * 680) / Math.max(1, count - 1),
        y: 65 + ((idx % 2 === 0 ? -1 : 1) * (25 + (idx * 17) % 35)),
      }));
      const polylinePoints = pts.slice(0, safeWordIdx + 1).map((p) => `${p.x},${p.y}`).join(' ');

      return (
        <div className="constellation-scene" onClick={() => currentLine && onSeekToLine(currentLine.timeMs)}>
          <svg className="constellation-svg" viewBox="0 0 800 170">
            {polylinePoints && (
              <polyline
                fill="none"
                stroke="#818cf8"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                points={polylinePoints}
              />
            )}
            {pts.map((p, idx) => (
              <g key={idx}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={idx === safeWordIdx ? 7 : 4}
                  fill={idx <= safeWordIdx ? '#fff' : 'rgba(255,255,255,0.25)'}
                />
                <text
                  x={p.x}
                  y={p.y + (idx % 2 === 0 ? -16 : 24)}
                  textAnchor="middle"
                  fill={idx === safeWordIdx ? '#fff' : 'rgba(255,255,255,0.55)'}
                  fontSize="16"
                  fontWeight={idx === safeWordIdx ? '700' : '500'}
                >
                  {words[idx]}
                </text>
              </g>
            ))}
          </svg>
        </div>
      );
    }

    // 8. SPOTIFY LYRICS (Classic left-aligned scrolling lines)
    if (layout === 'spotify-lyrics') {
      return (
        <div className="spotify-lyrics-scroll" ref={spotifyScrollRef}>
          <div className="spotify-lyrics-list">
            {syncedLines.map((line, idx) => {
              const isActive = idx === activeIndex;
              const isPassed = activeIndex >= 0 && idx < activeIndex;
              return (
                <div
                  key={`${line.timeMs}-${idx}`}
                  ref={isActive ? spotifyActiveRef : null}
                  className={`spotify-lyric-line ${isActive ? 'active' : isPassed ? 'passed' : 'upcoming'}`}
                  onClick={() => onSeekToLine(line.timeMs)}
                  title="Click to jump to this line"
                >
                  {line.text}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 9. NATIVE DESIGN (iMessage + Rich Maps Card)
    const startIdx = Math.max(0, activeIndex - 2);
    const windowLines = syncedLines.slice(startIdx, startIdx + 4);

    if (layout === 'native-messages') {
      const mapLocations = [
        'Statue of Liberty, New York',
        'Shibuya Crossing, Tokyo',
        'Golden Gate Bridge, San Francisco',
        'Tower Bridge, London',
        'Champs-Élysées, Paris',
      ];

      return (
        <div className="imessage-viewport">
          <div className="imessage-thread">
            <div className="imessage-timestamp">Today 3:47 PM</div>
            {windowLines.map((line, i) => {
              const realIdx = startIdx + i;
              const isActive = realIdx === activeIndex;
              const isPassed = realIdx < activeIndex;
              const isMapCard = realIdx % 4 === 1;
              const isOutgoing = realIdx % 4 >= 2;
              const lineWords = line.text.split(/\s+/).filter(Boolean);
              const visibleCount = isActive ? Math.max(1, safeWordIdx + 1) : lineWords.length;

              if (isMapCard) {
                const loc = mapLocations[realIdx % mapLocations.length];
                return (
                  <div
                    key={`${line.timeMs}-${realIdx}`}
                    className={`imessage-map-card imessage-enter ${isActive ? 'active' : isPassed ? 'passed' : ''}`}
                    onClick={() => onSeekToLine(line.timeMs)}
                  >
                    <div className="imap-preview">
                      <svg className="imap-svg" viewBox="0 0 360 110" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="mapSea" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#0f1f38" />
                            <stop offset="100%" stopColor="#162844" />
                          </linearGradient>
                        </defs>
                        <rect width="360" height="110" fill="url(#mapSea)" />
                        <path d="M0 24 L360 48 M0 76 L360 64 M75 0 L95 110 M170 0 L160 110 M265 0 L240 110" stroke="rgba(148,163,184,0.14)" strokeWidth="1.5" />
                        <path className="imap-route-glow" d="M35 80 Q 130 34, 205 60 T 305 38" fill="none" stroke="rgba(59,130,246,0.35)" strokeWidth="10" strokeLinecap="round" />
                        <path className="imap-route-line" d="M35 80 Q 130 34, 205 60 T 305 38" fill="none" stroke="#3b82f6" strokeWidth="4.5" strokeLinecap="round" />
                        <circle className="imap-pulse" cx="238" cy="52" r="11" fill="rgba(59,130,246,0.35)" />
                        <circle cx="238" cy="52" r="6.5" fill="#ffffff" stroke="#2563eb" strokeWidth="3.5" />
                        <circle cx="305" cy="36" r="8" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
                      </svg>
                      <span className="imap-badge">Maps</span>
                    </div>
                    <div className="imap-body">
                      <div className="imap-lyric">
                        {lineWords.slice(0, visibleCount).map((w, wi) => (
                          <span
                            key={`${realIdx}-${wi}`}
                            className={`imessage-word ${wi === safeWordIdx && isActive ? 'word-pop' : 'word-lit'}`}
                          >
                            {w}{' '}
                          </span>
                        ))}
                      </div>
                      <div className="imap-loc">
                        <MapPin size={11} />
                        <span>{loc}</span>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={`${line.timeMs}-${realIdx}`}
                  className={`imessage-bubble imessage-enter ${isOutgoing ? 'out' : 'in'} ${
                    isActive ? 'active' : isPassed ? 'passed' : ''
                  }`}
                  onClick={() => onSeekToLine(line.timeMs)}
                >
                  {lineWords.slice(0, visibleCount).map((w, wi) => (
                    <span
                      key={`${realIdx}-${wi}`}
                      className={`imessage-word ${wi === safeWordIdx && isActive ? 'word-pop' : 'word-lit'}`}
                    >
                      {w}{' '}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <section className={`hero-stage ${isLyricsFullscreen ? 'lyrics-only-fullscreen' : ''}`}>
      {isLyricsFullscreen && showExitHint && (
        <button
          type="button"
          className="fullscreen-exit-hint"
          onClick={onExitLyricsFullscreen}
          title="Exit Lyrics Fullscreen (Esc)"
        >
          {isLockScreenMode ? 'Press Esc or Ctrl+Shift+L to exit' : 'Press Esc to exit'}
        </button>
      )}

      {isLockScreenMode && (
        <div className="lockscreen-clock">
          <div className="lockscreen-date">
            {clockNow.toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </div>
          <div className="lockscreen-time">
            {clockNow.toLocaleTimeString(undefined, {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            })}
          </div>
        </div>
      )}

      {!isLyricsFullscreen && screenMode !== 'compact' && (
        <>
          <button type="button" className="stage-arrow left" onClick={onPrevStyle} title="Previous style">
            <ChevronLeft size={26} />
          </button>
          <button type="button" className="stage-arrow right" onClick={onNextStyle} title="Next style">
            <ChevronRight size={26} />
          </button>
        </>
      )}

      <div className="kinetic-canvas" dir="auto">{renderLyrics()}</div>

      {!isLyricsFullscreen && (
        <div className="hero-footer-row">
          {screenMode === 'studio' ? (
            <div className="style-info-block">
              <div className="style-category">{activeStyle.category}</div>
              <div className="style-title">{activeStyle.name}</div>
              <div className="style-desc">{activeStyle.description}</div>
              <div className="style-actions">
                <button type="button" className="selected-pill">
                  <Check size={13} />
                  <span>Selected</span>
                </button>
                <button
                  type="button"
                  className={`circle-action-btn ${alwaysOnTop ? 'active' : ''}`}
                  onClick={onToggleAlwaysOnTop}
                  title="Pin Always on Top"
                >
                  <Pin size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div />
          )}

          <div className="center-bottom-stack">
            {screenMode === 'studio' && (
              <div className="pagination-dots">
                {allStyles.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`page-dot ${s.id === activeStyle.id ? 'active' : ''}`}
                    onClick={() => onSelectStyle(s.id)}
                    title={s.name}
                  />
                ))}
              </div>
            )}

            <div className="now-playing-pill">
              {track?.coverUrl ? (
                <img className="now-playing-cover" src={track.coverUrl} alt={track.title} />
              ) : (
                <div className="now-playing-cover placeholder">
                  <Music2 size={15} />
                </div>
              )}
              <div className="now-playing-meta">
                <div className="now-playing-title">{track?.title || 'Nothing Playing'}</div>
                <div className="now-playing-artist">{track?.artist || 'Spotify'}</div>
              </div>
              <button type="button" className="np-ctrl-btn" onClick={onPrevTrack} title="Previous">
                <SkipBack size={12} />
              </button>
              <button type="button" className="np-ctrl-btn" onClick={onTogglePlay} title="Play/Pause">
                {isPlaying ? <Pause size={12} /> : <Play size={12} />}
              </button>
              <button type="button" className="np-ctrl-btn" onClick={onNextTrack} title="Next">
                <SkipForward size={12} />
              </button>
            </div>
          </div>

          <div />
        </div>
      )}
    </section>
  );
}
