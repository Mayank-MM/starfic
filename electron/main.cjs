const { app, BrowserWindow, globalShortcut, ipcMain, Menu, nativeImage, screen, shell, Tray } = require('electron');
const { execFile } = require('child_process');
const http = require('http');
const path = require('path');

let mainWindow = null;
let lumenWindow = null;
let tray = null;
let isQuitting = false;
let previousBounds = null;
let authServer = null;
let lastLumenPalette = ['#311b92', '#880e4f', '#c46f38'];

const AUTH_PORT = 8888;

function startAuthCallbackServer() {
  if (authServer) return;

  authServer = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${AUTH_PORT}`);
    if (reqUrl.pathname === '/callback') {
      const code = reqUrl.searchParams.get('code');
      const error = reqUrl.searchParams.get('error');

      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('spotify:auth-callback', { code, error });
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
      }

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <!doctype html>
        <html>
          <head><title>starfic — Spotify Connected</title></head>
          <body style="background:#07090e;color:#fff;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center;">
            <div>
              <h2 style="margin-bottom:8px;">${error ? 'Authorization Cancelled' : 'Connected to starfic!'}</h2>
              <p style="color:rgba(255,255,255,0.65);font-size:14px;">${error ? error : 'You can close this browser tab and return to starfic.'}</p>
            </div>
          </body>
        </html>
      `);
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  authServer.on('error', () => {
    // Port may already be in use if another instance is running
  });

  authServer.listen(AUTH_PORT, '127.0.0.1');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 740,
    minWidth: 380,
    minHeight: 240,
    icon: path.join(__dirname, '../build/icon.ico'),
    frame: false,
    transparent: false,
    backgroundColor: '#0b0c10',
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    if (lumenWindow && !lumenWindow.isDestroyed()) {
      lumenWindow.close();
      lumenWindow = null;
    }
    mainWindow = null;
  });
}

function updateTrayMenu() {
  if (!tray) return;
  const isLumenOn = Boolean(lumenWindow && !lumenWindow.isDestroyed());
  const isVisible = Boolean(mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible());

  const contextMenu = Menu.buildFromTemplate([
    {
      label: isVisible ? 'Hide starfic' : 'Show starfic',
      click: () => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
          mainWindow.focus();
        }
        updateTrayMenu();
      },
    },
    { type: 'separator' },
    {
      label: 'Lumen Light (All Apps)',
      type: 'checkbox',
      checked: isLumenOn,
      accelerator: 'CommandOrControl+Shift+B',
      click: () => {
        const nextState = toggleLumenOverlayWindow();
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('lumen:all-apps-changed', nextState);
        }
        updateTrayMenu();
      },
    },
    {
      label: 'Lock Screen Lyrics',
      accelerator: 'CommandOrControl+Shift+L',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.send('window:toggle-lockscreen-lyrics');
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit starfic',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
}

function createTray() {
  if (tray) return;
  const iconPath = path.join(__dirname, '../build/icon.png');
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('starfic — Kinetic Lyrics & Lumen');
  tray.on('click', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isVisible()) {
      mainWindow.focus();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
    updateTrayMenu();
  });
  updateTrayMenu();
}

app.setAppUserModelId('com.starfiction.starfic');

app.whenReady().then(() => {
  startAuthCallbackServer();
  createWindow();
  createTray();

  mainWindow?.on('show', updateTrayMenu);
  mainWindow?.on('hide', updateTrayMenu);

  globalShortcut.register('CommandOrControl+Shift+L', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
      mainWindow.webContents.send('window:toggle-lockscreen-lyrics');
    }
  });

  globalShortcut.register('CommandOrControl+Shift+B', () => {
    const nextState = toggleLumenOverlayWindow();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('lumen:all-apps-changed', nextState);
    }
    updateTrayMenu();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (authServer) {
    authServer.close();
    authServer = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('window:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.handle('window:maximize', () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
    return false;
  }
  mainWindow.maximize();
  return true;
});

ipcMain.handle('window:close', () => {
  mainWindow?.close();
});

ipcMain.handle('window:setAlwaysOnTop', (_event, flag) => {
  if (!mainWindow) return false;
  mainWindow.setAlwaysOnTop(Boolean(flag), 'floating');
  return mainWindow.isAlwaysOnTop();
});

ipcMain.handle('window:setFullScreen', (_event, flag) => {
  if (!mainWindow) return false;
  mainWindow.setFullScreen(Boolean(flag));
  return mainWindow.isFullScreen();
});

ipcMain.handle('window:setCompactMode', (_event, isCompact) => {
  if (!mainWindow) return;
  if (isCompact) {
    if (!mainWindow.isMaximized()) {
      previousBounds = mainWindow.getBounds();
    }
    mainWindow.setSize(440, 320, true);
    mainWindow.setAlwaysOnTop(true, 'floating');
  } else {
    mainWindow.setAlwaysOnTop(false);
    if (previousBounds) {
      mainWindow.setBounds(previousBounds, true);
      previousBounds = null;
    } else {
      mainWindow.setSize(1120, 740, true);
    }
  }
});

ipcMain.handle('shell:openExternal', (_event, url) => {
  if (typeof url === 'string' && url.startsWith('https://')) {
    return shell.openExternal(url);
  }
  return false;
});

function runSmtc(action, seekMs = 0) {
  return new Promise((resolve) => {
    const scriptPath = path.join(__dirname, 'smtc.ps1').replace('app.asar', 'app.asar.unpacked');
    const args = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, '-Action', action];
    if (action === 'seek') {
      args.push('-SeekMs', String(Math.max(0, Math.round(seekMs))));
    }
    execFile('powershell.exe', args, { windowsHide: true, timeout: 4000, encoding: 'utf8' }, (err, stdout) => {
      if (err || !stdout) {
        resolve({ found: false });
        return;
      }
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch {
        resolve({ found: false });
      }
    });
  });
}

ipcMain.handle('smtc:status', () => runSmtc('status'));
ipcMain.handle('smtc:playpause', () => runSmtc('playpause'));
ipcMain.handle('smtc:next', () => runSmtc('next'));
ipcMain.handle('smtc:prev', () => runSmtc('prev'));
ipcMain.handle('smtc:seek', (_event, ms) => runSmtc('seek', ms));

function createLumenOverlayWindow() {
  if (lumenWindow && !lumenWindow.isDestroyed()) return lumenWindow;

  const { bounds } = screen.getPrimaryDisplay();
  lumenWindow = new BrowserWindow({
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    movable: false,
    focusable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  lumenWindow.setAlwaysOnTop(true, 'screen-saver');
  lumenWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  // Omit { forward: true } so Windows applies pure WS_EX_TRANSPARENT (no hit-test/resize/restore interference)
  lumenWindow.setIgnoreMouseEvents(true);

  lumenWindow.once('ready-to-show', () => {
    if (lumenWindow && !lumenWindow.isDestroyed()) {
      lumenWindow.showInactive();
    }
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    lumenWindow.loadURL(`${devUrl}/?lumenOverlay=1`);
  } else {
    lumenWindow.loadFile(path.join(__dirname, '../dist/index.html'), {
      query: { lumenOverlay: '1' },
    });
  }

  lumenWindow.webContents.once('did-finish-load', () => {
    if (lumenWindow && !lumenWindow.isDestroyed()) {
      lumenWindow.webContents.send('lumen:colors', lastLumenPalette);
    }
  });

  lumenWindow.on('closed', () => {
    lumenWindow = null;
  });

  return lumenWindow;
}

function toggleLumenOverlayWindow(forceState) {
  const isCurrentlyOpen = Boolean(lumenWindow && !lumenWindow.isDestroyed());
  const shouldOpen = typeof forceState === 'boolean' ? forceState : !isCurrentlyOpen;

  if (shouldOpen) {
    createLumenOverlayWindow();
    return true;
  }
  if (isCurrentlyOpen) {
    lumenWindow.close();
    lumenWindow = null;
  }
  return false;
}

ipcMain.handle('lumen:toggleAllApps', (_event, enabled) => {
  const res = toggleLumenOverlayWindow(typeof enabled === 'boolean' ? enabled : undefined);
  updateTrayMenu();
  return res;
});

ipcMain.on('lumen:updateColors', (_event, palette) => {
  if (Array.isArray(palette) && palette.length >= 3) {
    lastLumenPalette = palette;
    if (lumenWindow && !lumenWindow.isDestroyed()) {
      lumenWindow.webContents.send('lumen:colors', palette);
    }
  }
});
