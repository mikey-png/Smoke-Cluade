const { contextBridge, ipcRenderer } = require('electron');

// ── Overlay window bridge ──────────────────────────────────────────────────
contextBridge.exposeInMainWorld('bridge', {
  // renderer → main
  smokePuff:   () => ipcRenderer.send('smoke-puff'),
  hideOverlay: () => ipcRenderer.send('hide-overlay'),

  // main → renderer
  onSpawnSmoke:   (cb) => ipcRenderer.on('spawn-smoke',   (_evt, data) => cb(data)),
  onForceDismiss: (cb) => ipcRenderer.on('force-dismiss', (_evt)       => cb()),
  onMoveOrigin:   (cb) => ipcRenderer.on('move-origin',   (_evt, data) => cb(data)),
});

// ── Button window bridge ───────────────────────────────────────────────────
contextBridge.exposeInMainWorld('buttonBridge', {
  triggerSmoke:    ()     => ipcRenderer.send('button-clicked'),
  moveWindow:      (x, y) => ipcRenderer.send('move-window', { x, y }),
  getPos:          ()     => ipcRenderer.invoke('get-button-pos'),
  showContextMenu: ()     => ipcRenderer.send('show-context-menu'),
  onSmokeState:    (cb)   => ipcRenderer.on('smoke-state', (_evt, active) => cb(active)),
});
