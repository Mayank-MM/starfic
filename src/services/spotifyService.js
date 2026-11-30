const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

const SCOPES = [
  'user-read-currently-playing',
  'user-read-playback-state',
  'user-modify-playback-state',
].join(' ');

const STORAGE_KEYS = {
  CLIENT_ID: 'verci_spotify_client_id',
  ACCESS_TOKEN: 'verci_spotify_access_token',
  REFRESH_TOKEN: 'verci_spotify_refresh_token',
  EXPIRES_AT: 'verci_spotify_expires_at',
  VERIFIER: 'verci_spotify_pkce_verifier',
};

export function getRedirectUri() {
  if (typeof window !== 'undefined' && window.electronAPI?.isElectron) {
    return 'http://127.0.0.1:8888/callback';
  }
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    // Spotify requires 127.0.0.1 instead of localhost
    const origin = window.location.origin.replace('://localhost', '://127.0.0.1');
    return `${origin}/callback`;
  }
  return 'http://127.0.0.1:5173/callback';
}

export function getSavedClientId() {
  return localStorage.getItem(STORAGE_KEYS.CLIENT_ID) || '';
}

export function saveClientId(clientId) {
  localStorage.setItem(STORAGE_KEYS.CLIENT_ID, clientId.trim());
}

export function isSpotifyAuthenticated() {
  return Boolean(localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN));
}

export function logoutSpotify() {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.EXPIRES_AT);
  localStorage.removeItem(STORAGE_KEYS.VERIFIER);
}

function generateRandomString(length) {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(values, (x) => possible[x % possible.length]).join('');
}

async function sha256(plain) {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return crypto.subtle.digest('SHA-256', data);
}

function base64urlencode(buffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export async function startSpotifyLogin(clientId) {
  const cleanId = clientId.trim();
  if (!cleanId) throw new Error('Spotify Client ID is required.');
  if (!/^[a-f0-9]{32}$/i.test(cleanId)) {
    throw new Error('Invalid Spotify Client ID format (expected 32 hex characters).');
  }
  saveClientId(cleanId);

  const verifier = generateRandomString(64);
  localStorage.setItem(STORAGE_KEYS.VERIFIER, verifier);

  const hashed = await sha256(verifier);
  const challenge = base64urlencode(hashed);

  const params = new URLSearchParams({
    client_id: cleanId,
    response_type: 'code',
    redirect_uri: getRedirectUri(),
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: challenge,
  });

  const authUrl = `${SPOTIFY_AUTH_URL}?${params.toString()}`;
  if (window.electronAPI?.openExternal) {
    await window.electronAPI.openExternal(authUrl);
  } else {
    window.location.href = authUrl;
  }
}

export async function handleSpotifyCallback(code) {
  const clientId = getSavedClientId();
  const verifier = localStorage.getItem(STORAGE_KEYS.VERIFIER);

  if (!clientId || !verifier) {
    throw new Error('Missing PKCE session data. Please try connecting again.');
  }

  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'authorization_code',
    code,
    redirect_uri: getRedirectUri(),
    code_verifier: verifier,
  });

  const res = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Spotify token exchange failed: ${errText}`);
  }

  const data = await res.json();
  saveTokens(data);
  localStorage.removeItem(STORAGE_KEYS.VERIFIER);
  return data;
}

function saveTokens(data) {
  if (data.access_token) {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access_token);
  }
  if (data.refresh_token) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token);
  }
  if (data.expires_in) {
    const expiresAt = Date.now() + (data.expires_in - 60) * 1000;
    localStorage.setItem(STORAGE_KEYS.EXPIRES_AT, String(expiresAt));
  }
}

async function getValidAccessToken() {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  const expiresAt = parseInt(localStorage.getItem(STORAGE_KEYS.EXPIRES_AT) || '0', 10);

  if (token && Date.now() < expiresAt) {
    return token;
  }

  const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  const clientId = getSavedClientId();

  if (!refreshToken || !clientId) {
    logoutSpotify();
    throw new Error('Spotify session expired. Please reconnect.');
  }

  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const res = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    logoutSpotify();
    throw new Error('Failed to refresh Spotify token. Please reconnect.');
  }

  const data = await res.json();
  saveTokens(data);
  return data.access_token;
}

async function spotifyFetch(path, options = {}) {
  const token = await getValidAccessToken();
  const res = await fetch(`${SPOTIFY_API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (res.status === 204) return null;
  if (res.status === 401) {
    logoutSpotify();
    throw new Error('Spotify authorization expired.');
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Spotify API error (${res.status}): ${text}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return null;
}

export async function getPlaybackState() {
  const data = await spotifyFetch('/me/player');
  if (!data || !data.item) return null;

  const item = data.item;
  const images = item.album?.images || [];
  const coverUrl = images[0]?.url || images[1]?.url || '';

  return {
    isPlaying: Boolean(data.is_playing),
    progressMs: data.progress_ms || 0,
    track: {
      id: item.id,
      title: item.name,
      artist: (item.artists || []).map((a) => a.name).join(', '),
      album: item.album?.name || '',
      durationMs: item.duration_ms || 0,
      coverUrl,
      externalUrl: item.external_urls?.spotify || '',
    },
  };
}

export async function togglePlayPause(currentlyPlaying) {
  const endpoint = currentlyPlaying ? '/me/player/pause' : '/me/player/play';
  await spotifyFetch(endpoint, { method: 'PUT' });
}

export async function nextTrack() {
  await spotifyFetch('/me/player/next', { method: 'POST' });
}

export async function previousTrack() {
  await spotifyFetch('/me/player/previous', { method: 'POST' });
}

export async function seekTo(positionMs) {
  const clamped = Math.max(0, Math.round(positionMs));
  await spotifyFetch(`/me/player/seek?position_ms=${clamped}`, { method: 'PUT' });
}
