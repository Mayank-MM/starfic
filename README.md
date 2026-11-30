# starfic — Kinetic Lyrics for Spotify

A desktop & web kinetic synced-lyrics player inspired by Verci, powered by **Spotify Web API (PKCE OAuth)** and **LRCLIB**.

## Features
- **3 View Modes**:
  - **Split**: Album art, playback controls, and kinetic synced lyrics side-by-side.
  - **Focus**: Centered large synced lyrics.
  - **Mini**: Compact Always-on-Top floating overlay (in Electron desktop mode).
- **Dynamic Ambient Background**: Extracts colors from the current album cover for a smooth animated mesh backdrop.
- **60fps Sync Engine**: Polls Spotify playback and interpolates progress smoothly; click any lyric line to seek.
- **LRCLIB Integration**: Automatically fetches synced `.lrc` lyrics (with plain-lyrics fallback and title normalization).
- **Demo Mode**: Works immediately on launch with built-in synced demo tracks.

## Quick Start

```bash
# Run as desktop app (Electron + Vite)
npm run dev

# Or run in browser only
npm run dev:web

# Run unit tests
npm test
```

## Connecting Spotify
1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and create an app.
2. Under **Redirect URIs**, add:
   - `http://127.0.0.1:8888/callback` (for the Electron desktop app)
   - `http://127.0.0.1:5173/callback` (if running in a browser via `npm run dev:web`)
3. If your app is in **Development Mode**, add your Spotify account email under **User Management**.
4. Open **Settings** in starfic, paste your **Client ID**, and click **Connect with Spotify**.
