/* ============================================================
   CONFIG
   ============================================================ */
const PASSWORD      = "2006";
const TOTAL_SECONDS = 20 * 60 + 6; // 20:06

/* ============================================================
   DOM ELEMENTS
   ============================================================ */
const timerEl      = document.getElementById("timer");
const form         = document.getElementById("passForm");
const input        = document.getElementById("password");
const statusEl     = document.getElementById("status");
const inputRow     = document.getElementById("inputRow");
const overlay      = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText  = document.getElementById("overlayText");
const terminalEl   = document.getElementById("terminal");

/* ============================================================
   STATE
   ============================================================ */
let remaining  = TOTAL_SECONDS;
let intervalId = null;
let finished   = false;

/* ============================================================
   TIMER
   ============================================================ */
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(seconds).padStart(2, "0")
  );
}

function updateTimer() {
  timerEl.textContent = formatTime(remaining);

  timerEl.classList.remove("warn", "danger");
  if (remaining <= 60) {
    timerEl.classList.add("danger");
  } else if (remaining <= 300) {
    timerEl.classList.add("warn");
  }
}

function startTimer() {
  updateTimer();

  intervalId = setInterval(() => {
    if (finished) return;

    remaining--;

    if (remaining <= 0) {
      remaining = 0;
      updateTimer();
      clearInterval(intervalId);
      onTimeUp();
      return;
    }

    updateTimer();
  }, 1000);
}

/* ============================================================
   TIME UP HANDLER
   ============================================================ */
function onTimeUp() {
  if (finished) return;
  finished = true;

  showOverlay("TIME'S UP", "// session terminated //", true);

  input.disabled = true;
  form.querySelector("button").disabled = true;

  terminalEl.classList.remove("shake");
  void terminalEl.offsetWidth;
  terminalEl.classList.add("shake");
}

/* ============================================================
   OVERLAY
   ============================================================ */
function showOverlay(title, text, fail = false) {
  overlayTitle.textContent = title;
  overlayText.textContent  = text;
  overlay.classList.toggle("fail", fail);
  overlay.classList.add("show");
}

/* ============================================================
   STATUS MESSAGE
   ============================================================ */
function showStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = "status show " + type;
}

/* ============================================================
   FORM SUBMIT
   ============================================================ */
form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (finished) return;

  const value = input.value.trim();

  if (value === PASSWORD) {
    // CORRECT
    finished = true;
    clearInterval(intervalId);

    showStatus("> ACCESS GRANTED", "ok");

    input.disabled = true;
    form.querySelector("button").disabled = true;

    setTimeout(() => {
      showOverlay("ACCESS GRANTED", "// channel unlocked //", false);
    }, 400);

  } else {
    // WRONG
    showStatus("> INCORRECT. TRY AGAIN.", "err");

    inputRow.classList.remove("shake");
    void inputRow.offsetWidth;   // reflow to restart animation
    inputRow.classList.add("shake");

    input.value = "";
    input.focus();
  }
});

/* ============================================================
   ANTI-PASTE (keep the "terminal" feel)
   ============================================================ */
input.addEventListener("paste", (event) => {
  event.preventDefault();
});

/* ============================================================
   BOOT
   ============================================================ */
startTimer();