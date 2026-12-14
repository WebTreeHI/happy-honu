mergeInto(LibraryManager.library, {
  HappyHonuShowOpeningScreen: function () {
    window.dispatchEvent(new Event("happy-honu:main-menu"));
  }
});
