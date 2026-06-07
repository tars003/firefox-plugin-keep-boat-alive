const toggleInput  = document.getElementById("toggleInput");
const dot          = document.getElementById("dot");
const statusLabel  = document.getElementById("statusLabel");
const statusCard   = document.getElementById("statusCard");
const countdown    = document.getElementById("countdown");
const lastPingText = document.getElementById("lastPingText");

let nextPingTime = null;
let countdownInterval = null;

// ── Render state ──────────────────────────────────────────────────────────────
function renderState({ isEnabled, lastPingTime, nextPingTime: npt }) {
  nextPingTime = npt;

  toggleInput.checked = isEnabled;

  dot.classList.toggle("active", isEnabled);
  statusCard.classList.toggle("active", isEnabled);
  statusLabel.textContent = isEnabled ? "Active" : "Paused";

  if (lastPingTime) {
    const d = new Date(lastPingTime);
    lastPingText.textContent = `Last ping at ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
  }

  if (!isEnabled) {
    countdown.textContent = "--:--";
    countdown.classList.add("inactive");
    clearInterval(countdownInterval);
    countdownInterval = null;
  } else {
    countdown.classList.remove("inactive");
    startCountdown();
  }
}

// ── Countdown timer ───────────────────────────────────────────────────────────
function startCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);

  countdownInterval = setInterval(() => {
    if (!nextPingTime) return;

    const remaining = Math.max(0, nextPingTime - Date.now());
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    countdown.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, 500);
}

// ── Toggle ────────────────────────────────────────────────────────────────────
toggleInput.addEventListener("change", () => {
  browser.runtime.sendMessage({ type: "SET_ENABLED", value: toggleInput.checked })
    .then(renderState);
});

// ── Background state updates ──────────────────────────────────────────────────
browser.runtime.onMessage.addListener((msg) => {
  if (msg.type === "STATE_UPDATE") renderState(msg);
});

// ── Init ──────────────────────────────────────────────────────────────────────
browser.runtime.sendMessage({ type: "GET_STATE" }).then(renderState);
