// ─── Config ───────────────────────────────────────────────────────────────────
const PING_INTERVAL_MS = 4 * 60 * 1000; // 4 minutes
const PING_DURATION_S  = 0.5;           // half-second silent tone
const PING_VOLUME      = 0.001;         // nearly inaudible

// ─── State ────────────────────────────────────────────────────────────────────
let audioCtx     = null;
let intervalId   = null;
let isEnabled    = true;
let nextPingTime = null;
let lastPingTime = null;

// ─── Audio ────────────────────────────────────────────────────────────────────
function playPing() {
  try {
    if (!audioCtx || audioCtx.state === "closed") {
      audioCtx = new AudioContext();
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    const gainNode   = audioCtx.createGain();

    oscillator.type      = "sine";
    oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(PING_VOLUME, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + PING_DURATION_S);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + PING_DURATION_S);

    lastPingTime = Date.now();
    nextPingTime = lastPingTime + PING_INTERVAL_MS;

    broadcastState();
    console.log("[KSA] Ping sent at", new Date(lastPingTime).toLocaleTimeString());
  } catch (e) {
    console.error("[KSA] Ping failed:", e);
  }
}

// ─── Scheduler ────────────────────────────────────────────────────────────────
function startPinging() {
  if (intervalId) return;
  playPing(); // immediate first ping
  intervalId = setInterval(playPing, PING_INTERVAL_MS);
}

function stopPinging() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  nextPingTime = null;
  broadcastState();
}

// ─── Popup messaging ──────────────────────────────────────────────────────────
function broadcastState() {
  browser.runtime.sendMessage({
    type: "STATE_UPDATE",
    isEnabled,
    lastPingTime,
    nextPingTime,
  }).catch(() => {}); // popup may not be open — that's fine
}

browser.runtime.onMessage.addListener((msg) => {
  if (msg.type === "GET_STATE") {
    return Promise.resolve({ isEnabled, lastPingTime, nextPingTime });
  }

  if (msg.type === "SET_ENABLED") {
    isEnabled = msg.value;
    browser.storage.local.set({ isEnabled });

    if (isEnabled) {
      startPinging();
    } else {
      stopPinging();
    }

    return Promise.resolve({ isEnabled, lastPingTime, nextPingTime });
  }
});

// ─── Init ─────────────────────────────────────────────────────────────────────
browser.storage.local.get("isEnabled").then(({ isEnabled: saved }) => {
  isEnabled = saved !== undefined ? saved : true;
  if (isEnabled) startPinging();
});
