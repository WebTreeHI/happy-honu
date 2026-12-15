mergeInto(LibraryManager.library, {
  HappyHonuUpdate: function (score, best, started, ended) {
    if (!document.getElementById("game-hud")) return 0;
    window.dispatchEvent(new CustomEvent("happy-honu:state", {
      detail: { score: score, best: best, started: !!started, ended: !!ended }
    }));
    return 1;
  },
  HappyHonuShowOpeningScreen: function () {
    window.dispatchEvent(new Event("happy-honu:main-menu"));
  }
});
