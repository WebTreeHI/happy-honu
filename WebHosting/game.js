function setupGameControls(unity) {
  const byId = id => document.getElementById(id);
  const hud = byId("game-hud"), dialog = byId("break-menu");
  const pause = byId("pause"), sound = byId("sound");
  const menu = document.querySelector(".game-controls .menu-link");
  const results = byId("results"), again = byId("again");
  function showResults(ended) {
    results.hidden = !ended;
    byId("unity-canvas").inert = ended;
    byId("unity-container").classList.toggle("round-ended", ended);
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
    byId("unity-canvas").focus();
  };
  window.addEventListener("happy-honu:state", ({detail}) => {
    if (hud.hidden) requestAnimationFrame(updateSound);
    hud.hidden = menu.disabled = false;
    pause.disabled = !!detail.ended;
    byId("score").textContent = detail.score;
    byId("best").textContent = detail.best;
    byId("final-score").textContent = detail.score;
    byId("final-best").textContent = detail.best;
    const replaying = !results.hidden && !detail.ended;
    showResults(detail.ended);
    if (replaying) byId("unity-canvas").focus();
    byId("swim-tip").hidden = detail.started || detail.ended;
    byId("swim-action").textContent = document.querySelector(".unity-mobile") ? "Tap" : "Press Space, click, or tap";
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
      byId("unity-canvas").focus();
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
    else await byId("unity-container").requestFullscreen();
    byId("unity-canvas").focus();
  };
}
