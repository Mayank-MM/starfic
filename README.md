# starfic

A kinetic synced-lyrics desktop player and **Lumen** ambient border overlay for Spotify on Windows.

> **No Spotify login or API setup required.** Just play any song in Spotify Desktop, open **starfic**, and lyrics sync automatically.

---

## Showcase

### Kinetic Lyrics + Lumen Border (`Fisheye Visual`)
![starfic Fisheye Visual with Lumen Border](assets/showcase-main.png)

### Clear Acrylic CD Jewel Case + Rotating Album Disc
![starfic CD Jewel Case Mode](assets/showcase-cd.png)

| Spotify Lyrics Style | Native Design (iMessage + Maps) |
| :---: | :---: |
| ![Spotify Lyrics Style](assets/showcase-spotify.png) | ![Native Design Style](assets/showcase-native.png) |

---

## Features

- **Zero-Config Automatic Spotify Sync (Windows SMTC)**
  - Automatically detects what's playing in **Spotify Desktop** via Windows System Media Transport Controls (`GlobalSystemMediaTransportControlsSessionManager`) — no Spotify Developer account, Client ID, or OAuth login needed.
  - Fetches synced `.lrc` lyrics from [LRCLIB](https://lrclib.net/) with smooth 60fps word-by-word interpolation and click-to-seek.
  - *(Optional)* Includes Spotify PKCE OAuth in Settings if you want to run **starfic** in browser-only mode (`npm run dev:web`).

- **Lumen Moving Border Light (In-App & All Apps)**
  - **In-App Lumen Border**: Toggle a smooth orbiting neon perimeter glow around the **starfic** window.
  - **Lumen Light Only — Apply to All Apps (`Ctrl+Shift+B`)**: Launches a transparent, click-through, always-on-top overlay around your entire screen so the moving Lumen border floats over **all apps** (games, browser, VS Code, Spotify, desktop) without blocking mouse clicks.
  - **Customizable Colors**: Under **Aesthetics → Lumen Color**, choose **Auto** (matches the playing song's album art), **Rainbow**, preset color swatches, or any custom color via the color picker.

- **10 Live Lyric Styles**
  - **Kinetic type**: `Ship` (3D drifting word wall), `Fisheye` (3-word bulging lens), `Visual` (centered stack with word icons), `Fisheye Visual` (3-word bulging stack with inline icons), `Spotify` (classic left-aligned scrolling lyrics).
  - **Motion scenes**: `Codestyle` (typed code with blinking red cursor), `Branches` (SVG line & glowing nodes), `Web` (radial strands), `Constellation` (star-by-star traced SVG).
  - **Native Design**: `Native Design` (iMessage-style bubbles with word-by-word reveal and animated Maps route cards).

- **Music-Adaptive Background & Modes**
  - Extracts dominant colors from the playing song's album art to drive the ambient gradient background.
  - **Screen Modes**: `Studio`, `Cinema`, `Mini Overlay` (compact Always-on-Top window), and **Lyrics-Only Fullscreen** (`Esc` to exit).
  - **Lock Screen Lyrics Mode (`Ctrl+Shift+L` or `L`)**: Fullscreen lock-screen style clock, date, and synced lyrics overlay.
  - **Windows System Tray ("Show hidden icons")**: Show/Hide **starfic**, toggle **Lumen Light (All Apps)**, launch **Lock Screen Lyrics**, or **Quit starfic** cleanly from the tray.

---

## Installation & Setup

### Option 1: Windows Installer (Recommended)
1. Download **`starfic Setup 1.0.0.exe`** from the [v1.0.0 Release Page](https://github.com/Mayank-MM/starfic/releases/tag/v1.0.0).
2. Run the installer and launch **starfic**.
3. Play any song in **Spotify Desktop** — **starfic** will sync automatically.

### Option 2: Run from Source
```bash
git clone https://github.com/Mayank-MM/starfic.git
cd starfic
npm install

# Run desktop app (Electron + Vite)
npm run dev

# Build Windows installer (.exe) into release/
npm run dist:win

# Run unit tests
npm test
```

### Keyboard Shortcuts
| Shortcut | Scope | Action |
| :--- | :--- | :--- |
| `Ctrl + Shift + B` | Global (All Apps) | Toggle **Lumen Light Only** screen-wide border |
| `Ctrl + Shift + L` | Global (All Apps) | Toggle **Lock Screen Lyrics** mode |
| `L` | In-App | Toggle **Lock Screen Lyrics** mode |
| `Esc` | In-App | Exit Fullscreen / Lock Screen Lyrics mode |

---

## License

This project is licensed under the **ISC License** — see the [LICENSE](LICENSE) file for details.
