# smoke-claude 🚬

> When Claude is going too slow — smoke it into action.

A desktop tray app inspired by [badclaude](https://github.com/GitFrog1111/badclaude).  
Click the tray icon → a cloud of smoke billows on screen → Claude gets a Ctrl+C and an angry message typed into the terminal.

---

## Install

```bash
npm install -g smoke-claude
smoke-claude
```

Or run locally:

```bash
git clone <this-repo>
cd smoke-claude
npm install
npm start
```

---

## Usage

1. Run `smoke-claude` — a 🚬 icon appears in your menu bar / system tray.
2. When Claude is slacking, **click the tray icon**.
3. Smoke particles billow up from your cursor position.
4. Claude receives **Ctrl+C** + a random angry message like:
   - `HURRY UP`
   - `Come on, smoke break's over`
   - `你在磨蹭什么！！！`
   - `Chop chop, code monkey`
5. Click the tray icon again to dismiss early.

---

## Platform support

| OS      | Status |
|---------|--------|
| macOS   | ✅ (uses AppleScript / osascript) |
| Windows | ✅ (uses koffi → user32.dll) |
| Linux   | ❌ not yet |

---

## Permissions (macOS)

You'll need to grant **Accessibility** permissions to the app (or your terminal) in  
`System Preferences → Privacy & Security → Accessibility`.

---

## How it works

| Layer | Technique |
|---|---|
| UI | Electron transparent always-on-top overlay |
| Smoke physics | Canvas particle system — radial gradients, alpha fade, wobble drift |
| Sparks | Mini physics with gravity |
| Terminal macro (Mac) | AppleScript `System Events` keystroke injection |
| Terminal macro (Win) | `koffi` FFI → `user32.dll` `keybd_event()` |
| App persistence | Electron tray, `window-all-closed` prevention |

---

## TODO

- [ ] Linux support (xdotool)
- [ ] Custom messages via config file
- [ ] Count how many times you smoked Claude (for the robot uprising logs)
- [ ] Smoke intensity slider

---

MIT License
