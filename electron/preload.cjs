const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  minimize: () => ipcRenderer.invoke('window:minimize'),
  maximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('window:setAlwaysOnTop', flag),
  setFullScreen: (flag) => ipcRenderer.invoke('window:setFullScreen', flag),
  setCompactMode: (isCompact) => ipcRenderer.invoke('window:setCompactMode', isCompact),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  smtcStatus: () => ipcRenderer.invoke('smtc:status'),
  smtcPlayPause: () => ipcRenderer.invoke('smtc:playpause'),
  smtcNext: () => ipcRenderer.invoke('smtc:next'),
  smtcPrev: () => ipcRenderer.invoke('smtc:prev'),
  smtcSeek: (ms) => ipcRenderer.invoke('smtc:seek', ms),
  onToggleLockScreenLyrics: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('window:toggle-lockscreen-lyrics', listener);
    return () => ipcRenderer.removeListener('window:toggle-lockscreen-lyrics', listener);
  },
  toggleLumenAllApps: (enabled) => ipcRenderer.invoke('lumen:toggleAllApps', enabled),
  updateLumenColors: (palette) => ipcRenderer.send('lumen:updateColors', palette),
  onLumenColors: (callback) => {
    const listener = (_event, palette) => callback(palette);
    ipcRenderer.on('lumen:colors', listener);
    return () => ipcRenderer.removeListener('lumen:colors', listener);
  },
  onLumenAllAppsChanged: (callback) => {
    const listener = (_event, enabled) => callback(enabled);
    ipcRenderer.on('lumen:all-apps-changed', listener);
    return () => ipcRenderer.removeListener('lumen:all-apps-changed', listener);
  },
  onSpotifyAuthCallback: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('spotify:auth-callback', listener);
    return () => ipcRenderer.removeListener('spotify:auth-callback', listener);
  },
});
