import React from "react";
import message from "./score-message.cjs";

async function request(proof, score) {
  const response = await fetch("/api/scores", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...proof, score }), signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw Error("Sync unavailable");
  const { best } = await response.json();
  if (!Number.isInteger(best)) throw Error("Invalid score");
  return best;
}

export default function ScoreSync({ account }) {
  const [status, setStatus] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const session = React.useRef({ best: 0, saved: 0 });
  React.useEffect(() => {
    const state = session.current;
    state.active = true;
    function show() {
      if (!state.active || !state.proof) return;
      window.honuBest = state.best;
      for (const id of ["best", "final-best"])
        document.getElementById(id).textContent = state.best;
    }
    state.show = show;
    function onState({ detail }) {
      if (!detail.started && !detail.ended) state.round = !!state.proof;
      if (!detail.ended || !state.round) return;
      state.round = false;
      state.best = Math.max(state.best, detail.score);
      show();
      save(state);
    }
    window.addEventListener("happy-honu:state", onState);
    return () => {
      state.active = false;
      clearTimeout(state.timer);
      delete window.honuBest;
      window.removeEventListener("happy-honu:state", onState);
    };
  }, []);

  async function save(state) {
    if (state.best <= state.saved || state.saving) return;
    state.saving = true;
    setStatus("Saving…");
    try {
      while (state.active && state.best > state.saved) {
        const score = state.best;
        const best = await request(state.proof, score);
        if (best < score) throw Error("Save failed");
        state.saved = best;
        state.best = Math.max(best, state.best);
        state.show();
      }
      setStatus("Scores synced");
    } catch {
      setStatus("Score pending. Retry before leaving this page.");
    } finally { state.saving = false; }
  }

  async function sync() {
    const state = session.current;
    setBusy(true);
    try {
      const address = account.address.toLowerCase();
      const expires = Date.now() + 3600000;
      const signature = await account.signMessage({ message: message(location.host, address, expires) });
      if (!state.active) return;
      const proof = { address, expires, signature };
      const best = await request(proof);
      if (!state.active) return;
      state.proof = proof;
      clearTimeout(state.timer);
      state.timer = setTimeout(() => setStatus("Sync expired. Sign again to continue."), Math.max(0, expires - Date.now()));
      state.saved = best;
      state.best = Math.max(state.best, best);
      state.show();
      setStatus("Scores synced");
      await save(state);
    } catch { setStatus("Sync unavailable. You can still play."); }
    finally { setBusy(false); }
  }
  const synced = status === "Scores synced";
  return <div className="score-sync">
    {!synced && status !== "Saving…" && <button type="button" disabled={busy} onClick={sync}>
      {busy ? "Connecting…" : "Sync Scores"}
    </button>}
    <span role="status">{synced ? "✓ Scores Saved" : status}</span>
  </div>;
}
