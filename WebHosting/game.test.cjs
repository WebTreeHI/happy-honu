// Exercise the real Unity bridge and browser controls without a WebGL build.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function read(file) {
  return fs.readFileSync(path.join(__dirname, file), "utf8");
}

function game() {
  const elements = {};
  for (const [tag, id] of read("index.html").matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)) {
    elements[id] = {
      hidden: /\bhidden\b/.test(tag),
      classList: { toggle() {}, contains: () => false },
      focus() {}, setAttribute() {},
      showModal() { this.open = true; },
      close() { this.open = false; },
    };
  }
  const menu = {};
  const messages = [];
  const library = {};
  const context = vm.createContext({
    LibraryManager: { library },
    mergeInto: Object.assign,
    window: new EventTarget(),
    Event,
    CustomEvent: class extends Event {
      constructor(type, { detail } = {}) {
        super(type);
        this.detail = detail;
      }
    },
    document: {
      getElementById: id => elements[id],
      querySelector: () => menu,
      querySelectorAll: () => [menu],
      addEventListener() {},
    },
    requestAnimationFrame: fn => queueMicrotask(fn),
  });
  vm.runInContext(read("../Assets/Plugin/HappyHonuMenu.jslib"), context);
  vm.runInContext(read("game.js"), context);
  context.setupGameControls({ SendMessage: (...args) => messages.push(args) });
  return { elements, menu, messages, ...library };
}

test("WebGL results show the final scores and reset for replay", () => {
  const { elements, messages, HappyHonuUpdate } = game();
  assert.equal(HappyHonuUpdate(0, 5, 0, 0), 1);
  assert.equal(elements["swim-tip"].hidden, false);
  HappyHonuUpdate(3, 5, 1, 1);
  assert.equal(elements.results.hidden, false);
  assert.equal(elements["swim-tip"].hidden, true);
  assert.equal(elements.pause.disabled, true);
  for (const prefix of ["", "final-"]) {
    assert.equal(elements[prefix + "score"].textContent, 3);
    assert.equal(elements[prefix + "best"].textContent, 5);
  }
  elements.again.onclick();
  assert.deepEqual(messages.pop(), ["GameLogic", "restartGame"]);
  HappyHonuUpdate(0, 5, 0, 0);
  assert.equal(elements.results.hidden, true);
  assert.equal(elements.score.textContent, 0);
  assert.equal(elements.best.textContent, 5);
});

test("initial mute, pause, resume and main menu send the Unity callbacks", async () => {
  const { elements, menu, messages, HappyHonuUpdate, HappyHonuShowOpeningScreen } = game();
  HappyHonuUpdate(0, 0, 1, 0);
  await Promise.resolve();
  elements.pause.onclick();
  elements.resume.onclick();
  menu.onclick();
  assert.deepEqual(messages, [
    ["GameLogic", "SetMuted", 1],
    ["GameLogic", "SetPaused", 1],
    ["GameLogic", "SetPaused", 0],
    ["GameLogic", "returnToMainMenu"],
  ]);
  HappyHonuShowOpeningScreen();
  assert.equal(elements["game-hud"].hidden, true);
});
