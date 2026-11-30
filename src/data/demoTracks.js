import { parseLrc } from '../utils/lrcParser';

function makeCoverSvg(color1, color2, accent, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="55%" stop-color="${color2}"/>
        <stop offset="100%" stop-color="#0b0c10"/>
      </linearGradient>
      <radialGradient id="r" cx="70%" cy="30%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="600" fill="url(#g)"/>
    <rect width="600" height="600" fill="url(#r)"/>
    <circle cx="300" cy="270" r="130" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <circle cx="300" cy="270" r="65" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
    <text x="300" y="510" text-anchor="middle" fill="rgba(255,255,255,0.86)" font-family="Inter, sans-serif" font-size="28" font-weight="700" letter-spacing="4">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_TRACKS = [
  {
    id: 'demo-midnight-pulse',
    title: 'Midnight Pulse',
    artist: 'Starfiction',
    album: 'Neon Horizons',
    durationMs: 42000,
    coverUrl: makeCoverSvg('#1e1b4b', '#7c3aed', '#ec4899', 'NEON HORIZONS'),
    palette: ['#4c1d95', '#be185d', '#1e1b4b'],
    lrc: `
[00:00.50]City lights flicker through the rain-stained glass
[00:04.20]Counting every shadow as the night trains pass
[00:08.10]Static on the radio, a frequency we know
[00:12.00]Turn the volume higher till the speakers glow
[00:16.00]We're weightless in the midnight pulse
[00:19.80]Chasing echoes where the skyline melts
[00:23.90]Every heartbeat synced in stereo
[00:27.80]Hold this moment, never let it go
[00:32.00]Fade into the violet haze
[00:36.20]Dancing till the morning breaks
    `.trim(),
  },
  {
    id: 'demo-velvet-orbit',
    title: 'Velvet Orbit',
    artist: 'Luna & The Echoes',
    album: 'Gravity Free',
    durationMs: 40000,
    coverUrl: makeCoverSvg('#064e3b', '#0284c7', '#34d399', 'GRAVITY FREE'),
    palette: ['#065f46', '#0369a1', '#0f172a'],
    lrc: `
[00:00.50]Floating past the satellites in quiet blue
[00:04.50]Nothing left between the stars and you
[00:08.60]Signals drifting softly through the atmosphere
[00:12.80]Every distant melody is crystal clear
[00:17.00]Spinning in a velvet orbit round the sun
[00:21.20]Two silhouettes becoming one
[00:25.40]Leave the noise of earth behind tonight
[00:29.80]We're painted in aurora light
[00:34.20]Drifting till the dawn arrives
    `.trim(),
  },
  {
    id: 'demo-amber-tape',
    title: 'Amber Cassette',
    artist: 'Kaito Vance',
    album: 'Late Night Drive',
    durationMs: 38000,
    coverUrl: makeCoverSvg('#7c2d12', '#d97706', '#f43f5e', 'LATE NIGHT DRIVE'),
    palette: ['#9a3412', '#b45309', '#1c1917'],
    lrc: `
[00:00.50]Rewind the tape to nineteen ninety-nine
[00:04.30]Headlights cutting through the cedar pines
[00:08.40]Warm analog hum beneath the dashboard glow
[00:12.50]Singing every word we used to know
[00:16.70]Amber cassette spinning in the dark
[00:20.60]Every memory leaves a golden spark
[00:24.80]Miles of open highway, windows rolled down low
[00:29.00]Nowhere we have to be, nowhere to go
[00:33.50]Let the final chord play slow
    `.trim(),
  },
].map((t) => ({
  ...t,
  parsedLyrics: parseLrc(t.lrc).lines,
}));
