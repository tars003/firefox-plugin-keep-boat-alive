# 🔊 Keep Speaker Alive

A tiny Firefox extension that prevents your Bluetooth speaker from auto-shutting off when you pause audio.

---

## The Problem

Bluetooth speakers like the **Boat Nirvana 590** auto-power-off after ~5 minutes of silence. If you're watching a tutorial, pausing YouTube to take notes, or switching tasks — your speaker shuts down mid-workflow.

## The Fix

This extension runs silently in the background and plays a near-inaudible audio ping every **4 minutes**, just enough to keep the speaker's idle timer from triggering. No extra tabs, no manual steps.

---

## Features

- 🔇 **Near-silent ping** — 440Hz sine wave at 0.001 gain (you won't hear it)
- ⏱ **Live countdown** in the toolbar popup showing time until next ping
- 🟢 **On/Off toggle** — pause it anytime from the popup
- 💾 **Remembers your preference** across browser sessions
- 🚀 **Auto-starts** when Firefox opens — zero friction

---

## Install (Developer Mode)

1. Clone or download this repo
2. Open Firefox → navigate to `about:debugging`
3. Click **This Firefox** → **Load Temporary Add-on…**
4. Select the `manifest.json` file from this folder

> The extension loads instantly and starts working right away.

**For a permanent install** (survives restarts), use Firefox Developer Edition and set `xpinstall.signatures.required` to `false` in `about:config`.

---

## Project Structure

```
keep-speaker-alive/
├── manifest.json     # Extension manifest (MV2)
├── background.js     # Audio ping logic + state management
├── popup.html        # Toolbar popup UI
├── popup.js          # Popup ↔ background messaging
└── icons/            # Extension icons
```

---

## How It Works

The background script uses the **Web Audio API** to generate a short sine wave tone every 4 minutes. The gain is set to `0.001` — effectively silent to human ears, but enough to signal audio activity to the OS, keeping the Bluetooth connection alive.

---

## Built With

Plain HTML, CSS, and JavaScript. No dependencies, no build step.

---

*Made for my Boat Nirvana 590, works with any auto-shutoff Bluetooth speaker.*
