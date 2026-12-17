// Exercise the real Unity bridge and browser controls without a WebGL build.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function read(file) {
  return fs.readFileSync(path.join(__dirname, file), "utf8");
}

function game(storage = new Map(), connected = false) {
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
    queueMicrotask,
    localStorage: {
      getItem: key => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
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
  context.window.honuConnected = connected;
  context.setupGuestAchievement();
  context.setupGameControls({ SendMessage: (...args) => messages.push(args) });
  return { elements, menu, messages, ...library };
}

test("guest reaches ten, keeps swimming, defers and saves from Home after reload", async () => {
  const storage = new Map();
  const { elements, HappyHonuUpdate: update } = game(storage);
  update(0, 15, 0, 0);
  update(9, 15, 1, 0);
  assert.equal(elements["guest-honu"].hidden, true);
  update(10, 15, 1, 0);
  assert.equal(game(storage).elements["guest-honu"].hidden, false);
  await Promise.resolve();
  assert.ok(!elements["honu-award"].open);
  update(12, 15, 1, 1);
  await Promise.resolve();
  assert.ok(elements["honu-award"].open);
  elements["later-honu"].onclick();
  assert.equal(elements["honu-award"].open, false);
  assert.equal(elements["final-score"].textContent, 12);
  const home = game(storage).elements;
  home["guest-honu"].onclick();
  assert.ok(home["honu-award"].open);
  home["save-honu"].onclick();
  const next = game(storage);
  assert.equal(next.elements["guest-honu-label"].textContent, "Your Honu");
  assert.ok(next.elements["save-honu"].hidden);
  next.HappyHonuUpdate(0, 15, 0, 0);
  next.HappyHonuUpdate(11, 15, 1, 1);
  await Promise.resolve();
  assert.ok(!next.elements["honu-award"].open);
});

test("a device best, a short round or a connected wallet cannot unlock the guest award", async () => {
  for (const connected of [false, true]) {
    const { elements, HappyHonuUpdate: update } = game(new Map(), connected);
    update(0, 20, 0, 0);
    update(connected ? 10 : 9, 20, 1, 1);
    await Promise.resolve();
    assert.ok(!elements["honu-award"].open);
    assert.ok(elements["guest-honu"].hidden);
  }
});

test("blocked storage never reports a successful save", async () => {
  const deny = () => { throw Error("blocked"); };
  const { elements, HappyHonuUpdate: update } = game({ get: deny, set: deny });
  update(0, 0, 0, 0);
  update(10, 10, 1, 1);
  await Promise.resolve();
  elements["save-honu"].onclick();
  assert.match(elements["award-note"].textContent, /couldn’t save/);
  assert.equal(elements["save-honu"].hidden, false);
});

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
