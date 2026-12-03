import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DEMO_TRACKS } from './data/demoTracks';
import { FONT_OPTIONS, LYRIC_STYLES } from './data/stylesRegistry';
import { fetchFallbackCoverUrl, fetchLyricsForTrack } from './services/lyricsService';
import {
  getPlaybackState,
  handleSpotifyCallback,
  isSpotifyAuthenticated,
  logoutSpotify,
  nextTrack,
  previousTrack,
  seekTo,
  startSpotifyLogin,
  togglePlayPause,
} from './services/spotifyService';
import { extractPalette } from './utils/colorExtract';
import { getActiveLineIndex, getActiveWordIndex } from './utils/lrcParser';
import { TitleBar } from './components/TitleBar';
import { KineticStage } from './components/KineticStage';
import { SettingsModal } from './components/SettingsModal';
import { CustomLyricsModal } from './components/CustomLyricsModal';

function LumenOnlyOverlay() {
  const [colors, setColors] = useState(['#311b92', '#880e4f', '#c46f38']);

  useEffect(() => {
    document.documentElement.classList.add('lumen-only-bg');
    document.body.classList.add('lumen-only-bg');
    const unsub = window.electronAPI?.onLumenColors?.((palette) => {
      if (Array.isArray(palette) && palette.length >= 3) {
        setColors(palette);
      }
    });
    return () => {
      document.documentElement.classList.remove('lumen-only-bg');
      document.body.classList.remove('lumen-only-bg');
      unsub?.();
    };
  }, []);

  return (
    <div
      className="lumen-only-root"
      style={{
        '--c1': colors[0],
        '--c2': colors[1],
        '--c3': colors[2],
        '--lumen-c1': colors[0],
        '--lumen-c2': colors[1],
        '--lumen-c3': colors[2],
      }}
    >
      <div className="lumen-border-overlay" aria-hidden="true" />
    </div>
  );
}

export default function App() {
  const isLumenOverlay =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('lumenOverlay') === '1';

  if (isLumenOverlay) {
    return <LumenOnlyOverlay />;
  }

  return <StarficMainApp />;
}

function StarficMainApp() {
  const isElectron = Boolean(window.electronAPI?.isElectron);

  const [isSpotifyConnected, setIsSpotifyConnected] = useState(() => isSpotifyAuthenticated());
  const [smtcActive, setSmtcActive] = useState(false);
  const [authError, setAuthError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customLyricsOpen, setCustomLyricsOpen] = useState(false);

  // Starfic aesthetic & layout state
  const initialParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const [selectedStyleId, setSelectedStyleId] = useState(() => initialParams?.get('style') || 'fisheye-visual');
  const [screenMode, setScreenMode] = useState('studio'); // 'studio' | 'cinema' | 'compact'
  const [isLyricsFullscreen, setIsLyricsFullscreen] = useState(false);
  const [isLockScreenMode, setIsLockScreenMode] = useState(false);
  const [showCdObject, setShowCdObject] = useState(() => initialParams?.get('cd') === '1');
  const [alwaysOnTop, setAlwaysOnTop] = useState(false);
  const [lyricOffsetMs, setLyricOffsetMs] = useState(0);
  const [fontSize, setFontSize] = useState('2.15rem');
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].family);
  const [useAlbumColors, setUseAlbumColors] = useState(true);
  const [blurInactive, setBlurInactive] = useState(true);
  const [lumenBorder, setLumenBorder] = useState(() => initialParams?.get('lumen') === '1');
  const [lumenAllApps, setLumenAllApps] = useState(false);
  const [lumenColorMode, setLumenColorMode] = useState('auto'); // 'auto' | 'custom' | 'rainbow'
  const [lumenCustomColor, setLumenCustomColor] = useState('#38bdf8');

  // Playback state
  const [demoIndex, setDemoIndex] = useState(0);
  const [track, setTrack] = useState(() => DEMO_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progressMs, setProgressMs] = useState(0);
  const [albumPalette, setAlbumPalette] = useState(DEMO_TRACKS[0].palette);

  // Lyrics state
  const [syncedLines, setSyncedLines] = useState(DEMO_TRACKS[0].parsedLyrics);
  const [plainLines, setPlainLines] = useState([]);
  const [instrumental, setInstrumental] = useState(false);
  const [lyricsLoading, setLyricsLoading] = useState(false);

  const lastTickRef = useRef(performance.now());
  const lastTrackIdRef = useRef(DEMO_TRACKS[0].id);
  const progressRef = useRef(0);

  const activeStyleIndex = LYRIC_STYLES.findIndex((s) => s.id === selectedStyleId);
  const activeStyle = LYRIC_STYLES[activeStyleIndex >= 0 ? activeStyleIndex : 0];

  // Handle Spotify OAuth callback (Web URL + Electron IPC local server)
  useEffect(() => {
    const processAuthResult = (code, error) => {
      if (error) {
        setAuthError(`Spotify authorization denied: ${error}`);
        setSettingsOpen(true);
        return;
      }
      if (code) {
        handleSpotifyCallback(code)
          .then(() => {
            setIsSpotifyConnected(true);
            setAuthError('');
            setSettingsOpen(false);
          })
          .catch((err) => {
            setAuthError(err.message);
            setSettingsOpen(true);
          });
      }
    };

    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get('code');
    const urlError = params.get('error');
    if (urlCode || urlError) {
      window.history.replaceState({}, document.title, '/');
      processAuthResult(urlCode, urlError);
    }

    if (window.electronAPI?.onSpotifyAuthCallback) {
      return window.electronAPI.onSpotifyAuthCallback(({ code, error }) => {
        processAuthResult(code, error);
      });
    }
  }, []);

  const loadTrackExtras = useCallback(async (nextTrackObj, isDemo) => {
    if (!nextTrackObj) return;

    if (isDemo) {
      setSyncedLines(nextTrackObj.parsedLyrics || []);
      setPlainLines([]);
      setInstrumental(false);
      setLyricsLoading(false);
      setAlbumPalette(nextTrackObj.palette || ['#0d3b56', '#165b78', '#c46f38']);
      return;
    }

    setLyricsLoading(true);
    const [colors, lyricsData, fallbackCover] = await Promise.all([
      extractPalette(nextTrackObj.coverUrl),
      fetchLyricsForTrack(nextTrackObj),
      nextTrackObj.coverUrl ? Promise.resolve('') : fetchFallbackCoverUrl(nextTrackObj.title, nextTrackObj.artist),
    ]);

    if (!nextTrackObj.coverUrl && fallbackCover) {
      setTrack((prev) => (prev && prev.id === nextTrackObj.id ? { ...prev, coverUrl: fallbackCover } : prev));
      const fallbackColors = await extractPalette(fallbackCover);
      setAlbumPalette(fallbackColors);
    } else {
      setAlbumPalette(colors);
    }
    setSyncedLines(lyricsData.synced);
    setPlainLines(lyricsData.plain);
    setInstrumental(lyricsData.instrumental);
    setLyricsLoading(false);
  }, []);

  // Poll Spotify playback every 1.5s when connected
  useEffect(() => {
    if (!isSpotifyConnected) return;

    let cancelled = false;
    const poll = async () => {
      try {
        const state = await getPlaybackState();
        if (cancelled || !state) return;

        setIsPlaying(state.isPlaying);
        setProgressMs(state.progressMs);
        lastTickRef.current = performance.now();

        if (state.track.id !== lastTrackIdRef.current) {
          lastTrackIdRef.current = state.track.id;
          setTrack(state.track);
          loadTrackExtras(state.track, false);
        }
      } catch (err) {
        if (err.message.includes('expired') || err.message.includes('reconnect')) {
          setIsSpotifyConnected(false);
          setAuthError(err.message);
        }
      }
    };

    poll();
    const interval = setInterval(poll, 1500);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isSpotifyConnected, loadTrackExtras]);

  // Zero-config Windows SMTC auto-sync in Electron (detects Spotify Desktop automatically)
  useEffect(() => {
    if (!isElectron || isSpotifyConnected || !window.electronAPI?.smtcStatus) return;

    let cancelled = false;
    const pollSmtc = async () => {
      try {
        const res = await window.electronAPI.smtcStatus();
        if (cancelled) return;

        if (!res || !res.found || !res.title) {
          if (smtcActive) {
            setSmtcActive(false);
          }
          return;
        }

        const trackId = `smtc:${res.artist}::${res.title}`;
        const coverUrl = res.thumbnailBase64
          ? `data:image/jpeg;base64,${res.thumbnailBase64}`
          : '';

        // Compensate for PowerShell IPC latency when actively playing
        const reportedMs = (res.positionMs || 0) + (res.isPlaying ? 180 : 0);
        const isNewTrack = trackId !== lastTrackIdRef.current;

        setSmtcActive(true);
        setIsPlaying(Boolean(res.isPlaying));

        // Only resync clock on track change, pause, or drift > 650ms to prevent backwards stutter
        if (isNewTrack || !res.isPlaying || Math.abs(reportedMs - progressRef.current) > 650) {
          progressRef.current = reportedMs;
          setProgressMs(reportedMs);
          lastTickRef.current = performance.now();
        }

        if (isNewTrack) {
          lastTrackIdRef.current = trackId;
          const nextTrackObj = {
            id: trackId,
            title: res.title,
            artist: res.artist || 'Unknown Artist',
            album: res.album || '',
            durationMs: res.durationMs || 180000,
            coverUrl,
          };
          setTrack(nextTrackObj);
          loadTrackExtras(nextTrackObj, false);
        } else if (coverUrl) {
          setTrack((prev) => {
            if (prev && prev.id === trackId && !prev.coverUrl) {
              extractPalette(coverUrl).then((cols) => setAlbumPalette(cols));
              return { ...prev, coverUrl };
            }
            return prev;
          });
        }
      } catch {
        // Ignore transient SMTC errors
      }
    };

    pollSmtc();
    const interval = setInterval(pollSmtc, 800);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isElectron, isSpotifyConnected, smtcActive, loadTrackExtras]);

  // 60fps progress interpolation
  useEffect(() => {
    if (!isPlaying) return;

    lastTickRef.current = performance.now();
    let rafId;

    const tick = (now) => {
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setProgressMs((prev) => {
        const next = prev + delta;
        const maxMs = track?.durationMs || 1;
        if (next >= maxMs) {
          if (!isSpotifyConnected && !smtcActive) {
            const nextIdx = (demoIndex + 1) % DEMO_TRACKS.length;
            const nextDemo = DEMO_TRACKS[nextIdx];
            setDemoIndex(nextIdx);
            setTrack(nextDemo);
            lastTrackIdRef.current = nextDemo.id;
            loadTrackExtras(nextDemo, true);
            progressRef.current = 0;
            return 0;
          }
          progressRef.current = maxMs;
          return maxMs;
        }
        progressRef.current = next;
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, track?.durationMs, isSpotifyConnected, demoIndex, loadTrackExtras]);

  const handleSelectDemoTrack = (idx) => {
    const selected = DEMO_TRACKS[idx];
    setDemoIndex(idx);
    setTrack(selected);
    lastTrackIdRef.current = selected.id;
    setProgressMs(0);
    setIsPlaying(true);
    loadTrackExtras(selected, true);
  };

  const handleTogglePlay = async () => {
    if (isSpotifyConnected) {
      await togglePlayPause(isPlaying);
      setIsPlaying((p) => !p);
    } else if (smtcActive) {
      await window.electronAPI?.smtcPlayPause();
      setIsPlaying((p) => !p);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handlePrevTrack = async () => {
    if (isSpotifyConnected) {
      await previousTrack();
    } else if (smtcActive) {
      await window.electronAPI?.smtcPrev();
    } else {
      handleSelectDemoTrack((demoIndex - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length);
    }
  };

  const handleNextTrack = async () => {
    if (isSpotifyConnected) {
      await nextTrack();
    } else if (smtcActive) {
      await window.electronAPI?.smtcNext();
    } else {
      handleSelectDemoTrack((demoIndex + 1) % DEMO_TRACKS.length);
    }
  };

  const handleSeek = async (ms) => {
    progressRef.current = ms;
    setProgressMs(ms);
    if (isSpotifyConnected) {
      await seekTo(ms);
    } else if (smtcActive) {
      await window.electronAPI?.smtcSeek(ms);
    }
  };

  const handleChangeScreenMode = (mode) => {
    setScreenMode(mode);
    if (isElectron) {
      const isCompact = mode === 'compact';
      window.electronAPI?.setCompactMode(isCompact);
      setAlwaysOnTop(isCompact);
    }
  };

  const handleToggleAlwaysOnTop = async () => {
    if (!isElectron) return;
    const next = await window.electronAPI?.setAlwaysOnTop(!alwaysOnTop);
    setAlwaysOnTop(Boolean(next));
  };

  const enterLyricsFullscreen = async () => {
    setIsLyricsFullscreen(true);
    if (isElectron) {
      await window.electronAPI?.setFullScreen(true);
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  const exitLyricsFullscreen = useCallback(async () => {
    setIsLyricsFullscreen(false);
    setIsLockScreenMode(false);
    if (isElectron) {
      await window.electronAPI?.setFullScreen(false);
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }, [isElectron]);

  const toggleLockScreenMode = useCallback(async () => {
    if (isLockScreenMode) {
      await exitLyricsFullscreen();
    } else {
      setIsLockScreenMode(true);
      setIsLyricsFullscreen(true);
      if (isElectron) {
        await window.electronAPI?.setFullScreen(true);
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    }
  }, [isLockScreenMode, isElectron, exitLyricsFullscreen]);

  useEffect(() => {
    if (window.electronAPI?.onToggleLockScreenLyrics) {
      return window.electronAPI.onToggleLockScreenLyrics(() => {
        toggleLockScreenMode();
      });
    }
  }, [toggleLockScreenMode]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === 'Escape' && isLyricsFullscreen) {
        exitLyricsFullscreen();
      } else if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        toggleLockScreenMode();
      }
    };
    const onFsChange = () => {
      if (!isElectron && !document.fullscreenElement) {
        setIsLyricsFullscreen(false);
        setIsLockScreenMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [isLyricsFullscreen, isElectron, exitLyricsFullscreen, toggleLockScreenMode]);

  const handlePrevStyle = () => {
    const prevIdx = (activeStyleIndex - 1 + LYRIC_STYLES.length) % LYRIC_STYLES.length;
    setSelectedStyleId(LYRIC_STYLES[prevIdx].id);
  };

  const handleNextStyle = () => {
    const nextIdx = (activeStyleIndex + 1) % LYRIC_STYLES.length;
    setSelectedStyleId(LYRIC_STYLES[nextIdx].id);
  };

  const handleDisconnectSpotify = () => {
    logoutSpotify();
    setIsSpotifyConnected(false);
    handleSelectDemoTrack(0);
  };

  const activeIndex = getActiveLineIndex(syncedLines, progressMs, lyricOffsetMs);
  const activeWordIndex = getActiveWordIndex(
    syncedLines,
    activeIndex,
    progressMs,
    track?.durationMs,
    lyricOffsetMs
  );

  const palette = useAlbumColors ? albumPalette : activeStyle.gradient;

  const lumenPalette =
    lumenColorMode === 'rainbow'
      ? ['#ec4899', '#3b82f6', '#22c55e']
      : lumenColorMode === 'custom'
      ? [lumenCustomColor, lumenCustomColor, lumenCustomColor]
      : palette;

  useEffect(() => {
    if (isElectron && window.electronAPI?.updateLumenColors) {
      window.electronAPI.updateLumenColors(lumenPalette);
    }
  }, [isElectron, lumenPalette]);

  useEffect(() => {
    if (window.electronAPI?.onLumenAllAppsChanged) {
      return window.electronAPI.onLumenAllAppsChanged((enabled) => {
        setLumenAllApps(Boolean(enabled));
      });
    }
  }, []);

  const toggleLumenAllApps = async () => {
    if (!isElectron || !window.electronAPI?.toggleLumenAllApps) return;
    const next = await window.electronAPI.toggleLumenAllApps(!lumenAllApps);
    setLumenAllApps(Boolean(next));
  };

  return (
    <div
      className={`starfic-shell ${lumenBorder ? 'lumen-active' : ''}`}
      style={{
        '--c1': palette[0],
        '--c2': palette[1],
        '--c3': palette[2],
        '--lumen-c1': lumenPalette[0],
        '--lumen-c2': lumenPalette[1],
        '--lumen-c3': lumenPalette[2],
        '--lyric-size': fontSize,
        '--lyric-font': fontFamily,
      }}
    >
      {lumenBorder && <div className="lumen-border-overlay" aria-hidden="true" />}
      <div
        className={`stage-backdrop ${screenMode !== 'studio' || isLyricsFullscreen ? 'cinema-mode' : ''} ${
          activeStyle.categoryId === 'native' && !showCdObject ? 'native-black-bg' : ''
        }`}
      />
      {showCdObject && track?.coverUrl && (
        <div
          className="cd-bg-cover"
          style={{ backgroundImage: `url("${track.coverUrl}")` }}
          aria-hidden="true"
        />
      )}
      <div className="film-grain" />

      {!isLyricsFullscreen && (
        <TitleBar
          fontSize={fontSize}
          onChangeFontSize={setFontSize}
          fontFamily={fontFamily}
          onChangeFontFamily={setFontFamily}
          screenMode={screenMode}
          onChangeScreenMode={handleChangeScreenMode}
          onEnterLyricsFullscreen={enterLyricsFullscreen}
          showCdObject={showCdObject}
          onToggleCdObject={() => setShowCdObject((v) => !v)}
          useAlbumColors={useAlbumColors}
          onToggleAlbumColors={setUseAlbumColors}
          blurInactive={blurInactive}
          onToggleBlurInactive={setBlurInactive}
          lumenBorder={lumenBorder}
          onToggleLumenBorder={() => setLumenBorder((v) => !v)}
          lumenAllApps={lumenAllApps}
          onToggleLumenAllApps={toggleLumenAllApps}
          lumenColorMode={lumenColorMode}
          onChangeLumenColorMode={setLumenColorMode}
          lumenCustomColor={lumenCustomColor}
          onChangeLumenCustomColor={(color) => {
            setLumenCustomColor(color);
            setLumenColorMode('custom');
          }}
          alwaysOnTop={alwaysOnTop}
          onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
          isSpotifyConnected={isSpotifyConnected || smtcActive}
          onOpenSettings={() => setSettingsOpen(true)}
          isElectron={isElectron}
        />
      )}

      <main className="studio-body">
        <KineticStage
          activeStyle={activeStyle}
          allStyles={LYRIC_STYLES}
          onSelectStyle={setSelectedStyleId}
          onPrevStyle={handlePrevStyle}
          onNextStyle={handleNextStyle}
          syncedLines={syncedLines}
          plainLines={plainLines}
          activeIndex={activeIndex}
          activeWordIndex={activeWordIndex}
          isLoading={lyricsLoading}
          instrumental={instrumental}
          blurInactive={blurInactive}
          onSeekToLine={handleSeek}
          track={track}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onPrevTrack={handlePrevTrack}
          onNextTrack={handleNextTrack}
          alwaysOnTop={alwaysOnTop}
          onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
          screenMode={screenMode}
          showCdObject={showCdObject}
          isLyricsFullscreen={isLyricsFullscreen}
          isLockScreenMode={isLockScreenMode}
          onExitLyricsFullscreen={exitLyricsFullscreen}
          onOpenCustomLyrics={() => setCustomLyricsOpen(true)}
        />
      </main>

      <CustomLyricsModal
        key={track?.id || 'none'}
        isOpen={customLyricsOpen}
        onClose={() => setCustomLyricsOpen(false)}
        track={track}
        onLyricsApplied={(data) => {
          setSyncedLines(data.synced || []);
          setPlainLines(data.plain || []);
          setInstrumental(Boolean(data.instrumental));
        }}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        isElectron={isElectron}
        smtcActive={smtcActive}
        isSpotifyConnected={isSpotifyConnected}
        onConnectSpotify={async (id) => {
          try {
            setAuthError('');
            await startSpotifyLogin(id);
          } catch (err) {
            setAuthError(err.message);
          }
        }}
        onDisconnectSpotify={handleDisconnectSpotify}
        lyricOffsetMs={lyricOffsetMs}
        onChangeOffsetMs={setLyricOffsetMs}
        fontSize={fontSize}
        onChangeFontSize={setFontSize}
        blurInactive={blurInactive}
        onToggleBlurInactive={setBlurInactive}
        authError={authError}
      />
    </div>
  );
}
