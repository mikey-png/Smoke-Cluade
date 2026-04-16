const { app, BrowserWindow, Menu, ipcMain, screen } = require('electron');
const path = require('path');
const { exec } = require('child_process');

let overlayWindow = null;
let buttonWindow  = null;

// ── Smoke messages ─────────────────────────────────────────────────────────
const SMOKE_MESSAGES = [
  "休息一下~",
  "Take a break",
  "慢慢来，不急",
  "Chill for a moment",
  "享受片刻放松",
  "You've earned this",
  "Take it easy",
  "放松放松~",
  "Break time!",
  "好好歇一歇",
];

function getRandomMessage() {
  return SMOKE_MESSAGES[Math.floor(Math.random() * SMOKE_MESSAGES.length)];
}

// ── Keyboard macro ─────────────────────────────────────────────────────────
async function sendMacro() {
  const msg = getRandomMessage();
  console.log(`[smoke-claude] Sending: "${msg}"`);

  if (process.platform === 'darwin') {
    const escaped = msg.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const script = [
      'tell application "System Events"',
      '  key code 8 using {control down}',
      '  delay 0.15',
      `  keystroke "${escaped}"`,
      '  delay 0.05',
      '  key code 36',
      'end tell',
    ].join('\n');
    exec(`osascript << 'APPLESCRIPT'\n${script}\nAPPLESCRIPT`, (err) => {
      if (err) console.error('[smoke-claude] osascript error:', err.message);
    });

  } else if (process.platform === 'win32') {
    try {
      const koffi = require('koffi');
      const user32 = koffi.load('user32.dll');
      const VkKeyScanA = user32.func('short __stdcall VkKeyScanA(char ch)');
      const keybd_event = user32.func('void __stdcall keybd_event(uint8 bVk, uint8 bScan, uint32 dwFlags, uintptr_t dwExtraInfo)');
      const KEYEVENTF_KEYUP = 0x0002;

      const press = (vk) => {
        keybd_event(vk, 0, 0, 0);
        keybd_event(vk, 0, KEYEVENTF_KEYUP, 0);
      };

      keybd_event(0x11, 0, 0, 0);
      press(0x43);
      keybd_event(0x11, 0, KEYEVENTF_KEYUP, 0);

      await new Promise(r => setTimeout(r, 150));

      for (const ch of msg) {
        const code = ch.charCodeAt(0);
        if (code > 127) continue;
        const vkFull = VkKeyScanA(code);
        const vk = vkFull & 0xff;
        const shift = (vkFull >> 8) & 1;
        if (shift) keybd_event(0x10, 0, 0, 0);
        press(vk);
        if (shift) keybd_event(0x10, 0, KEYEVENTF_KEYUP, 0);
      }
      press(0x0D);
    } catch (e) {
      console.error('[smoke-claude] koffi error:', e.message);
    }
  }
}

// ── Floating button window ─────────────────────────────────────────────────
function createButtonWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const winSize = 72;
  const margin  = 24;

  buttonWindow = new BrowserWindow({
    width:  winSize,
    height: winSize,
    x: width  - winSize - margin,
    y: height - winSize - margin,
    transparent: true,
    frame:       false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable:   false,
    hasShadow:   false,
    focusable:   true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  });

  buttonWindow.loadFile(path.join(__dirname, 'button.html'));

  if (process.platform === 'darwin') {
    buttonWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    buttonWindow.setAlwaysOnTop(true, 'floating');
  }
}

// ── Overlay window ─────────────────────────────────────────────────────────
function createOverlay() {
  const { width, height } = screen.getPrimaryDisplay().bounds;

  overlayWindow = new BrowserWindow({
    width, height, x: 0, y: 0,
    transparent: true,
    frame:       false,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable:   false,
    hasShadow:   false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  });

  overlayWindow.loadFile(path.join(__dirname, 'overlay.html'));
  overlayWindow.hide();

  if (process.platform === 'darwin') {
    overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  }
}

// ── IPC handlers ───────────────────────────────────────────────────────────
ipcMain.on('smoke-puff', () => sendMacro());

ipcMain.handle('get-button-pos', () => {
  const b = buttonWindow.getBounds();
  return { x: b.x, y: b.y };
});

ipcMain.on('move-window', (_evt, { x, y }) => {
  if (!buttonWindow) return;
  buttonWindow.setPosition(Math.round(x), Math.round(y));
  const b  = buttonWindow.getBounds();
  const cx = b.x + b.width  / 2;
  const cy = b.y + b.height / 2;
  overlayWindow && overlayWindow.webContents.send('move-origin', { x: cx, y: cy });
});

ipcMain.on('button-clicked', () => {
  const b  = buttonWindow.getBounds();
  const cx = b.x + b.width  / 2;
  const cy = b.y + b.height / 2;
  overlayWindow.show();
  overlayWindow.webContents.send('spawn-smoke', { x: cx, y: cy });
  buttonWindow.webContents.send('smoke-state', true);
});

ipcMain.on('hide-overlay', () => {
  overlayWindow && overlayWindow.hide();
  buttonWindow  && buttonWindow.webContents.send('smoke-state', false);
});

// ── Right-click context menu (quit) ────────────────────────────────────────
ipcMain.on('show-context-menu', () => {
  const menu = Menu.buildFromTemplate([
    { label: 'smoke-claude 🚬', enabled: false },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]);
  menu.popup({ window: buttonWindow });
});

// ── Boot ───────────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  if (process.platform === 'darwin' && app.dock) app.dock.hide();
  createOverlay();
  createButtonWindow(); // created last → highest z-order
});

app.on('window-all-closed', (e) => e && e.preventDefault && e.preventDefault());
