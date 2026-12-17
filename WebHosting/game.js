// Browser keepsake only. Never use local storage as evidence for an NFT claim.
function setupGuestAchievement() {
  const key = "happy-honu:guest-ten:v1";
  const get = id => document.getElementById(id);
  const award = get("honu-award"), home = get("guest-honu");
  const save = get("save-honu"), later = get("later-honu");
  let state, celebrate = false, guestRound = false;
  try { state = localStorage.getItem(key); } catch {}

  function render() {
    const saved = state === "saved";
    home.hidden = !saved && state !== "pending";
    get("guest-honu-label").textContent = saved ? "Your Honu" : "Save Your Honu";
    get("award-title").textContent = saved ? "Your Honu" : "You Did It!";
    get("award-note").textContent = saved
      ? "You reached 10 points! Your honu is saved in this browser."
      : "You reached 10 points! Save your honu in this browser or come back from Home later.";
    save.hidden = saved;
    later.textContent = saved ? "Done" : "Maybe Later";
  }
  render();
  home.onclick = () => award.showModal();
  later.onclick = () => award.close();
  save.onclick = () => {
    try {
      localStorage.setItem(key, "saved");
    } catch {
      get("award-note").textContent = "This browser couldn’t save your honu. Allow site storage and try again before closing this page.";
      return;
    }
    state = "saved";
    render();
    later.focus();
  };

  window.addEventListener("happy-honu:main-menu", () => {
    celebrate = guestRound = false;
    if (award.open) award.close();
  });
  window.addEventListener("happy-honu:state", ({ detail }) => {
    if (!detail.started && !detail.ended) guestRound = !window.honuConnected;
    if (window.honuConnected) guestRound = false;
    if (guestRound && home.hidden && detail.score >= 10) {
      state = "pending";
      celebrate = true;
      render();
      try { localStorage.setItem(key, state); } catch {
        get("award-note").textContent = "You reached 10 points! Storage is blocked. Your honu is available until you leave this page.";
      }
    }
    if (detail.ended && celebrate) {
      celebrate = false;
      // Let Game Over take focus first so closing returns to Play Again.
      queueMicrotask(() => {
        if (!get("results").hidden && !award.open) award.showModal();
      });
    }
  });
}

function setupGameControls(unity) {
  const byId = id => document.getElementById(id);
  const gameCanvas = byId("unity-canvas"), gameContainer = byId("unity-container");
  const hud = byId("game-hud"), dialog = byId("break-menu");
  const pause = byId("pause"), sound = byId("sound");
  const menu = document.querySelector(".game-controls .menu-link");
  const results = byId("results"), again = byId("again");
  function showResults(ended) {
    results.hidden = !ended;
    gameCanvas.inert = ended;
    gameContainer.classList.toggle("round-ended", ended);
    if (ended) {
      if (dialog.open) dialog.close();
      again.disabled = false;
      again.focus({ preventScroll: true });
    }
  }
  again.onclick = () => {
    again.disabled = true;
    send("restartGame");
  };
  const send = (method, ...args) => unity.SendMessage("GameLogic", method, ...args);
  let muted = true;
  try { muted = localStorage.getItem("honu-muted") !== "false"; } catch {}
  function updateSound() {
    sound.title = muted ? "Unmute" : "Mute";
    sound.setAttribute("aria-label", sound.title);
    byId("sound-symbol").setAttribute("d", muted ? "M16 9l6 6m0-6-6 6" : "M16 8q4 4 0 8M19 5q7 7 0 14");
    if (!hud.hidden) send("SetMuted", Number(muted));
  }
  updateSound();
  sound.onclick = () => {
    muted = !muted;
    updateSound();
    try { localStorage.setItem("honu-muted", String(muted)); } catch {}
    gameCanvas.focus();
  };
  window.addEventListener("happy-honu:state", ({detail}) => {
    if (hud.hidden) requestAnimationFrame(updateSound);
    hud.hidden = menu.disabled = false;
    pause.disabled = !!detail.ended;
    for (const prefix of ["", "final-"]) {
      byId(prefix + "score").textContent = detail.score;
      byId(prefix + "best").textContent = window.honuBest ?? detail.best;
    }
    const replaying = !results.hidden && !detail.ended;
    showResults(detail.ended);
    if (replaying) gameCanvas.focus();
    byId("swim-tip").hidden = detail.started || detail.ended;
    byId("swim-action").textContent = gameContainer.classList.contains("unity-mobile") ? "Tap" : "Press Space, click, or tap";
  });
  window.addEventListener("happy-honu:main-menu", () => {
    showResults(false);
    hud.hidden = menu.disabled = pause.disabled = true;
    if (document.fullscreenElement) document.exitFullscreen();
  });
  function togglePause() {
    if (pause.disabled) return;
    if (dialog.open) {
      dialog.close();
      send("SetPaused", 0);
      gameCanvas.focus();
    } else {
      send("SetPaused", 1);
      dialog.showModal();
    }
  }
  pause.onclick = byId("resume").onclick = togglePause;
  dialog.oncancel = e => { e.preventDefault(); togglePause(); };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !dialog.open) togglePause();
  });
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" && !e.repeat && !pause.disabled && !document.fullscreenElement) {
      e.preventDefault();
      togglePause();
    }
  }, true);
  document.querySelectorAll(".menu-link").forEach(button => {
    button.onclick = () => {
      dialog.close();
      pause.disabled = menu.disabled = true;
      send("returnToMainMenu");
    };
  });
  const full = byId("unity-fullscreen-button");
  full.hidden = !document.fullscreenEnabled;
  full.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await gameContainer.requestFullscreen();
    gameCanvas.focus();
  };
}
