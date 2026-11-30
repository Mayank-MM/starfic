import React, { useEffect, useRef } from 'react';
import { Disc3, Music2 } from 'lucide-react';

export function LyricsView({
  syncedLines,
  plainLines,
  activeIndex,
  isLoading,
  instrumental,
  blurInactive,
  onSeekToLine,
}) {
  const containerRef = useRef(null);
  const activeLineRef = useRef(null);

  useEffect(() => {
    if (activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex]);

  if (isLoading) {
    return (
      <div className="lyrics-empty">
        <Disc3 size={34} className="spin" />
        <div>Searching synced lyrics...</div>
      </div>
    );
  }

  if (instrumental) {
    return (
      <div className="lyrics-empty">
        <Music2 size={36} />
        <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#fff' }}>Instrumental</div>
        <div style={{ fontSize: '0.85rem' }}>Enjoy the music — no lyrics for this track.</div>
      </div>
    );
  }

  if (syncedLines && syncedLines.length > 0) {
    return (
      <div className="lyrics-panel">
        <div className="lyrics-scroll" ref={containerRef}>
          <div className="lyrics-list">
            {syncedLines.map((line, idx) => {
              const isActive = idx === activeIndex;
              const isPassed = activeIndex >= 0 && idx < activeIndex;
              const classes = [
                'lyric-line',
                isActive ? 'active' : '',
                isPassed ? 'passed' : '',
                !isActive && blurInactive ? 'blur-inactive' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <div
                  key={`${line.timeMs}-${idx}`}
                  ref={isActive ? activeLineRef : null}
                  className={classes}
                  onClick={() => onSeekToLine(line.timeMs)}
                  title="Click to jump to this line"
                >
                  {line.text}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (plainLines && plainLines.length > 0) {
    return (
      <div className="lyrics-panel">
        <div className="lyrics-scroll">
          <div className="lyrics-list">
            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>
              Unsynced lyrics (LRCLIB)
            </div>
            {plainLines.map((line, idx) => (
              <div
                key={idx}
                className="lyric-line"
                style={{ color: 'rgba(255,255,255,0.82)', cursor: 'default' }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lyrics-empty">
      <Music2 size={36} />
      <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff' }}>No Lyrics Found</div>
      <div style={{ fontSize: '0.84rem', maxWidth: 320 }}>
        Could not find synced or plain lyrics for this track on LRCLIB.
      </div>
    </div>
  );
}
