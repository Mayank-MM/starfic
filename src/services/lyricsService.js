import { parseLrc } from '../utils/lrcParser';

const LRCLIB_BASE = 'https://lrclib.net/api';
const lyricsCache = new Map();
const CUSTOM_LYRICS_PREFIX = 'starfic_custom_lyrics_';

function getTrackStorageKey(track) {
  if (!track?.title) return '';
  return `${CUSTOM_LYRICS_PREFIX}${(track.artist || '').toLowerCase()}::${track.title.toLowerCase()}`;
}

export function saveCustomLyrics(track, rawText) {
  const key = getTrackStorageKey(track);
  if (!key || !rawText?.trim()) return null;

  const { lines: synced } = parseLrc(rawText);
  const data =
    synced.length > 0
      ? { synced, plain: [], instrumental: false, source: 'custom' }
      : {
          synced: [],
          plain: rawText
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean),
          instrumental: false,
          source: 'custom',
        };

  localStorage.setItem(key, JSON.stringify(data));
  const cacheKey = `${(track.artist || '').toLowerCase()}::${track.title.toLowerCase()}`;
  lyricsCache.set(cacheKey, data);
  return data;
}

export function getCustomLyrics(track) {
  try {
    const key = getTrackStorageKey(track);
    if (!key) return null;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function searchLrclibManual(query) {
  if (!query?.trim()) return [];
  try {
    const params = new URLSearchParams({ q: query.trim() });
    const res = await fetch(`${LRCLIB_BASE}/search?${params.toString()}`, {
      headers: { 'Lrclib-Client': 'starfic/1.0.0 (https://github.com/starfiction/starfic)' },
    });
    if (!res.ok) return [];
    const results = await res.json();
    return Array.isArray(results) ? results.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function applyLrclibMatch(track, match) {
  const normalized = normalizeLrclibResponse(match);
  const key = getTrackStorageKey(track);
  if (key) {
    localStorage.setItem(key, JSON.stringify(normalized));
  }
  const cacheKey = `${(track.artist || '').toLowerCase()}::${track.title.toLowerCase()}`;
  lyricsCache.set(cacheKey, normalized);
  return normalized;
}

/**
 * Cleans common Spotify track suffixes (e.g. "- Remastered 2011", "(feat. X)")
 * to improve fallback lyrics matching.
 */
export function cleanTrackTitle(title) {
  if (!title) return '';
  return title
    .replace(/\s*[-–—]\s*(from\s+["'“].*?|coke studio.*|remaster(ed)?|radio edit|live|acoustic|unplugged|slowed.*|reverb.*|lofi|lo-fi|mono|stereo|deluxe|single version).*$/i, '')
    .replace(/\s*\((from\s+["'“].*?|feat\.|ft\.|with|remaster(ed)?|radio edit|deluxe|unplugged|slowed.*|reverb.*).*?\)/gi, '')
    .replace(/\s*\[.*?\]/g, '')
    .trim();
}

/**
 * Fetches synced (or plain fallback) lyrics for a track from LRCLIB.
 *
 * @param {{ id?: string, title: string, artist: string, album?: string, durationMs?: number }} track
 * @returns {Promise<{ synced: Array<{ timeMs: number, text: string }>, plain: string[], instrumental: boolean, source: string }>}
 */
export async function fetchLyricsForTrack(track) {
  if (!track || !track.title || !track.artist) {
    return { synced: [], plain: [], instrumental: false, source: 'none' };
  }

  const cacheKey = `${track.artist.toLowerCase()}::${track.title.toLowerCase()}`;
  const custom = getCustomLyrics(track);
  if (custom) {
    lyricsCache.set(cacheKey, custom);
    return custom;
  }
  if (lyricsCache.has(cacheKey)) {
    return lyricsCache.get(cacheKey);
  }

  const durationSec = track.durationMs ? Math.round(track.durationMs / 1000) : undefined;

  // 1. Try exact match endpoint
  try {
    const params = new URLSearchParams({
      track_name: track.title,
      artist_name: track.artist,
    });
    if (track.album) params.set('album_name', track.album);
    if (durationSec) params.set('duration', String(durationSec));

    const res = await fetch(`${LRCLIB_BASE}/get?${params.toString()}`, {
      headers: { 'Lrclib-Client': 'starfic/1.0.0 (https://github.com/starfiction/starfic)' },
    });

    if (res.ok) {
      const data = await res.json();
      const normalized = normalizeLrclibResponse(data);
      if (normalized.synced.length > 0 || normalized.plain.length > 0 || normalized.instrumental) {
        lyricsCache.set(cacheKey, normalized);
        return normalized;
      }
    }
  } catch {
    // Fall through to search endpoint
  }

  // 2. Fallback to search endpoint with cleaned title & primary artist
  const cleanedTitle = cleanTrackTitle(track.title);
  const primaryArtist = track.artist.split(/[,&]/)[0].trim();

  const searchAttempts = [
    new URLSearchParams({ track_name: cleanedTitle, artist_name: track.artist }),
    new URLSearchParams({ q: `${cleanedTitle} ${primaryArtist}`.trim() }),
  ];

  for (const params of searchAttempts) {
    try {
      const res = await fetch(`${LRCLIB_BASE}/search?${params.toString()}`, {
        headers: { 'Lrclib-Client': 'starfic/1.0.0 (https://github.com/starfiction/starfic)' },
      });

      if (res.ok) {
        const results = await res.json();
        if (Array.isArray(results) && results.length > 0) {
          const sorted = [...results].sort((a, b) => {
            const aSynced = a.syncedLyrics ? 1 : 0;
            const bSynced = b.syncedLyrics ? 1 : 0;
            if (aSynced !== bSynced) return bSynced - aSynced;
            if (durationSec && a.duration && b.duration) {
              return Math.abs(a.duration - durationSec) - Math.abs(b.duration - durationSec);
            }
            return 0;
          });

          const normalized = normalizeLrclibResponse(sorted[0]);
          if (normalized.synced.length > 0 || normalized.plain.length > 0 || normalized.instrumental) {
            lyricsCache.set(cacheKey, normalized);
            return normalized;
          }
        }
      }
    } catch {
      // Ignore network errors and try next fallback
    }
  }

  const empty = { synced: [], plain: [], instrumental: false, source: 'not_found' };
  lyricsCache.set(cacheKey, empty);
  return empty;
}

const coverCache = new Map();

/**
 * Fallback album art lookup via iTunes Search API when SMTC thumbnail is unavailable.
 */
export async function fetchFallbackCoverUrl(title, artist) {
  if (!title) return '';
  const key = `${(artist || '').toLowerCase()}::${title.toLowerCase()}`;
  if (coverCache.has(key)) return coverCache.get(key);

  try {
    const query = encodeURIComponent(`${cleanTrackTitle(title)} ${artist || ''}`.trim());
    const res = await fetch(`https://itunes.apple.com/search?term=${query}&entity=song&limit=1`);
    if (res.ok) {
      const data = await res.json();
      const art = data?.results?.[0]?.artworkUrl100;
      if (art) {
        const hiRes = art.replace('100x100bb', '300x300bb');
        coverCache.set(key, hiRes);
        return hiRes;
      }
    }
  } catch {
    // Ignore network errors
  }

  coverCache.set(key, '');
  return '';
}

function normalizeLrclibResponse(data) {
  if (!data) {
    return { synced: [], plain: [], instrumental: false, source: 'not_found' };
  }

  if (data.instrumental) {
    return { synced: [], plain: [], instrumental: true, source: 'lrclib' };
  }

  const { lines: synced } = data.syncedLyrics ? parseLrc(data.syncedLyrics) : { lines: [] };
  const plain = data.plainLyrics
    ? data.plainLyrics
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
    : [];

  return {
    synced,
    plain,
    instrumental: false,
    source: 'lrclib',
  };
}
