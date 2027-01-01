"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

function makeUniversalMock() {
  const fn = function () {
    return makeUniversalMock();
  };
  return new Proxy(fn, {
    get(_target, prop) {
      if (prop === Symbol.toPrimitive) return () => 0;
      if (prop === "addColorStop") return (offset, color) => {
        assert(offset >= 0 && offset <= 1);
        if (color.startsWith("#")) {
          assert(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color), "Invalid gradient " + color);
        }
      };
      return makeUniversalMock();
    },
    set() {
      return true;
    },
    apply() {
      return makeUniversalMock();
    }
  });
}

const storage = new Map();
const localStorageMock = {
  getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key)
};

const sandbox = {
  console,
  Math,
  Date,
  Number,
  Object,
  Array,
  JSON,
  Infinity,
  localStorage: localStorageMock,
  performance: { now: () => Date.now() }
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

const jsDir = path.join(__dirname, "..", "js");
for (const file of [
  "i18n.js",
  "config.js",
  "collision.js",
  "audio.js",
  "projectile.js",
  "loadout.js",
  "ship-art.js",
  "ordnance.js",
  "player.js",
  "enemy.js",
  "special-enemy.js",
  "boss-art.js",
  "boss-effects.js",
  "boss.js",
  "stage.js",
  "save.js",
  "chronicle.js",
  "memory.js",
  "battle-art.js",
  "battle-view.js",
  "echo.js",
  "endings.js",
  "training.js",
  "boss-rush.js",
  "game.js"
]) {
  const code = fs.readFileSync(path.join(jsDir, file), "utf8");
  vm.runInContext(code, sandbox, { filename: file });
}

const G = vm.runInContext(
  "({ I18n, Game, ENDINGS, unlockedEnding, endingClip, BossRush, TrainingSession, formatRunTime, Ordnance, SHIP_TYPES, BIT_CONFIG, SUPPORT_CONFIG, ENERGY_CONFIG, armoryLevel, Enemy, Boss, BOSS_TYPES, SpecialEnemy, SPECIAL_ENEMIES, beamHits, GameState, Weapon, CORE_CONFIG, ENEMY_CONFIG, EMP_CONFIG, PLAYER_CONFIG, UPGRADE_POOL, CORE_HP_BONUS_RATE, buildWave, loadVolume, saveVolume, loadBgmVolume, saveBgmVolume, STORY_STAGES, WAVES_PER_STAGE, buildStoryWave, StorySave, PILOT_IDS, CAT_IDS, FAMILY, CHRONICLE, PROLOGUE_CALL, MemoryLog, chapterEntry, fragmentEntry, speakerName })",
  sandbox
);

const fakeCanvas = { getContext: () => makeUniversalMock() };
const languages = ["ja", "en", "fr", "es"];
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log("  [OK] " + name);
  } catch (error) {
    failed += 1;
    console.log("  [NG] " + name + " - " + error.message);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || "assertion failed");
}

function assertClose(actual, expected, epsilon = 0.001, message = "") {
  if (Math.abs(actual - expected) > epsilon) {
    throw new Error(`${message} expected=${expected} actual=${actual}`);
  }
}

require("./loadout-test.js")({ G, test, assert, newGame, assertClose, storage });

require("./chronicle-test.js")({ G, test, assert, newGame, startStory, finishWave, storage, languages });

test("UI language defaults to Japanese and restores all four choices on reload", () => {
  storage.clear();
  const source = fs.readFileSync(path.join(jsDir, "i18n.js"), "utf8");
  const reload = () => vm.runInNewContext(source + "\nI18n", { localStorage: localStorageMock });
  assert(reload().language === "ja", "Japanese by default");
  try {
    for (const [index, lang] of languages.entries()) {
      assert(G.I18n.setLanguage(lang), lang + " is supported");
      const saved = reload();
      assert(saved.language === lang && saved.languageIndex === index, lang + " restored");
      assert(G.I18n.language === lang && G.I18n.languageIndex === index, lang + " active");
      const title = G.I18n.t("page.title");
      assert(title === saved.t("page.title"), lang + " title restored");
      if (lang === "ja") assert(title === "星のきろく2 ― ぼくたちだけの地球防衛 ―", "Japanese title");
      if (lang === "en") assert(title === "Hoshi no Kiroku 2 — Earth’s Young Defenders", "English title");
      const combo = G.I18n.t("status.combo", { count: 4, multiplier: "1.3" });
      assert(combo.includes("4") && combo.includes("1.3") && !combo.includes("{"), lang + " combo");
      if (lang === "en") assert(combo === "4 HITS ×1.3", "English combo");
    }
  } finally {
    G.I18n.setLanguage("ja");
  }
});

test("unsupported UI language is rejected", () => {
  G.I18n.setLanguage("ja");
  assert(!G.I18n.setLanguage("de"), "unsupported language rejected");
  assert(G.I18n.language === "ja", "language is unchanged");
});

test("difficulty defaults to Easy and preserves saved choices", () => {
  const key = "hoshiNoKiroku2Difficulty";
  storage.delete(key);
  const game = newGame();
  assert(game.difficulty === "easy", "first launch");
  for (const difficulty of ["normal", "hard", "easy"]) {
    game.setDifficulty(difficulty);
    assert(newGame().difficulty === difficulty, "reload " + difficulty);
  }
  storage.set(key, "invalid");
  assert(newGame().difficulty === "easy", "invalid saved difficulty");
  storage.delete(key);
});

test("battle volume defaults, saves, and stays within range", () => {
  storage.delete("hoshiNoKiroku2VolumeV3");
  assertClose(G.loadVolume(), 0, 0.001, "default volume is muted");
  G.saveVolume(0.73);
  assertClose(G.loadVolume(), 0.73, 0.001, "saved volume");
  storage.set("hoshiNoKiroku2VolumeV3", "2");
  assertClose(G.loadVolume(), 1, 0.001, "volume upper bound");
  storage.set("hoshiNoKiroku2VolumeV3", "invalid");
  assertClose(G.loadVolume(), 0, 0.001, "invalid volume falls back to muted");
});

test("BGM starts quietly and remembers an explicit mute", () => {
  storage.delete("hoshiNoKiroku2BgmVolume");
  assertClose(G.loadBgmVolume(), 0.2, 0.001, "default BGM volume");
  G.saveBgmVolume(0);
  assert(G.loadBgmVolume() === 0, "saved mute");
  G.saveBgmVolume(0.42);
  assertClose(G.loadBgmVolume(), 0.42, 0.001, "saved BGM volume");
  storage.set("hoshiNoKiroku2BgmVolume", "2");
  assertClose(G.loadBgmVolume(), 1, 0.001, "BGM volume upper bound");
});

test("pilot themes loop, follow the pilot and keep their position at launch", () => {
  const tracks = [];
  class MockAudio {
    constructor() { tracks.push(this); this.paused = true; }
    set src(url) { this.url = url; this.currentTime = 0; }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const source = fs.readFileSync(path.join(jsDir, "audio.js"), "utf8");
  const music = vm.runInNewContext(source + "\nBackgroundMusic", {
    Audio: MockAudio, PILOT_IDS: G.PILOT_IDS, clamp: (v, lo, hi) => Math.min(hi, Math.max(lo, v)),
  });
  music.play("kakeru");
  assert(!tracks.length, "do not download music while muted");
  music.setVolume(0.2);
  assert(music.isMuted() && !tracks.length, "default BGM must stay muted even at 20%");
  music.setMuted(false);
  const [track] = tracks;
  assertClose(track.volume, 0.04);
  music.setDucked(true);
  assertClose(track.volume, 0.014);
  assertClose(music.getVolume(), 0.2);
  music.setDucked(false);
  assertClose(track.volume, 0.04);
  for (const pilot of G.PILOT_IDS) {
    music.play(pilot);
    assert(G.FAMILY[pilot].theme.length === languages.length && G.FAMILY[pilot].theme.every(Boolean));
    assert(track.url === "assets/music/" + pilot + ".mp3" && track.loop && !track.paused, pilot);
    assert(fs.statSync(path.join(jsDir, "..", track.url)).size > 0, track.url);
    track.currentTime = 12;
    music.play(pilot);
    assert(track.currentTime === 12, "launch must not restart the preview");
  }
  music.setVolume(0);
  music.play("sou");
  assert(track.paused, "pilot change must respect mute");
  music.setVolume(0.1);
  assert(!track.paused && track.url.endsWith("/sou.mp3"), "unmute the current pilot");
  music.pause();
  music.setVolume(0.3);
  assert(track.paused, "stay paused on volume change");
  music.play("sou");
  music.stop();
  music.setVolume(0.5);
  assert(track.paused && track.currentTime === 0 && tracks.length === 1, "silent title");
});

test("BGM mute preserves the slider and preview and never overrides a pause", () => {
  const tracks = [];
  class MockAudio {
    constructor() { this.paused = true; tracks.push(this); }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const document = { hidden: false, addEventListener(type, fn) { this[type] = fn; } };
  const source = fs.readFileSync(path.join(jsDir, "audio.js"), "utf8");
  const music = vm.runInNewContext(source + "\nBackgroundMusic", {
    Audio: MockAudio, PILOT_IDS: G.PILOT_IDS, document, clamp: (v, lo, hi) => Math.min(hi, Math.max(lo, v)),
  });
  music.setVolume(0.37);
  music.play("kakeru");
  music.play("sou");
  assert(!tracks.length && music.isMuted());
  music.setMuted(false);
  const [track] = tracks;
  assert(!track.paused && track.src.endsWith("/sou.mp3"));
  track.currentTime = 8;
  music.setMuted(true);
  assert(track.paused && music.getVolume() === 0.37);
  track.paused = false;
  track.onplay();
  assert(track.paused, "ignore a delayed play event while muted");
  music.setVolume(0.5);
  music.setDucked(true);
  assert(track.paused, "moving a muted slider must not play music");
  music.setMuted(false);
  assert(!track.paused && track.currentTime === 8 && tracks.length === 1);
  assertClose(track.volume, 0.25 * 0.35);
  document.hidden = true;
  document.visibilitychange();
  music.setMuted(true);
  music.play("minaho");
  music.setMuted(false);
  assert(track.paused);
  document.hidden = false;
  document.visibilitychange();
  assert(!track.paused && track.src.endsWith("/minaho.mp3"));
  music.setMuted(true);
  music.pause();
  music.setMuted(false);
  assert(track.paused, "unmuting after Escape must not resume music");
});

function newGame() {
  const game = new G.Game(fakeCanvas);
  game.startNewGame();
  return game;
}

console.log("Hoshi no Kiroku logic tests\n");

test("combat and archive use hollow outlines for ships, drones, bosses and ECHO", () => {
  const game = newGame();
  const art = vm.runInContext("BattleArt", sandbox);
  let strokes = 0;
  const ctx = new Proxy({}, {
    get(_, key) {
      if (key === "stroke") return () => { strokes++; };
      if (key === "fill" || key === "fillRect" || key === "drawImage") {
        return () => { throw Error("opaque hull: " + key); };
      }
      return () => {};
    },
  });
  function outlined(id, draw) {
    strokes = 0;
    draw();
    assert(strokes > 0, id + " needs a visible outline");
  }
  for (const ship of Object.keys(G.SHIP_TYPES)) {
    game.player.reset(ship);
    outlined(ship, () => game.player.draw(ctx));
    outlined("ECHO " + ship, () => art.ship(ctx, game.player, false, true));
  }
  for (const id of Object.keys(G.ENEMY_CONFIG)) {
    const Drone = G.SPECIAL_ENEMIES[id] ? G.SpecialEnemy : G.Enemy;
    const enemy = new Drone(id, 100, 100, 1, game.getScaling());
    outlined(id, () => enemy.draw(ctx));
  }
  for (const bossId of Object.keys(G.BOSS_TYPES)) {
    const boss = new G.Boss({ bossId, x: 200, y: 80 }, game.getScaling());
    outlined(bossId, () => boss.draw(ctx));
  }
  outlined("bits", () => art.bit(ctx, "#da9eff", false));

  const catalogArt = vm.runInNewContext(fs.readFileSync(path.join(jsDir, "catalog.js"), "utf8") + "\ncatalogArt", {
    ...G, BattleArt: art, CANVAS_HEIGHT: vm.runInContext("CANVAS_HEIGHT", sandbox),
    document: {
      getElementById: () => ({ checked: false }),
      createElement: () => ({ setAttribute() {}, getContext: () => ctx }),
    },
  });
  for (const id of [...Object.keys(G.ENEMY_CONFIG), ...Object.keys(G.BOSS_TYPES)]) {
    outlined("thumbnail " + id, () => catalogArt(id));
    outlined("portrait " + id, () => catalogArt(id, true));
  }
});

test("the touch pad moves diagonally at the ship's speed and never fires by itself", () => {
  const game = newGame();
  const p = game.player;
  const x = p.x, y = p.y;
  game.input.stick = { x: 1, y: -1 };
  game.update(1 / 30);
  assertClose(Math.hypot(p.x - x, p.y - y), p.speed / 30);
  assert(p.x > x && p.y < y);
  game.input.stick = null;
  game.update(1 / 30);
  assertClose(p.x, p.prevX);
  assertClose(p.y, p.prevY);
  assert(!game.echo.attacks.length);
});

test("a field tap fires once and routes around the core to the opposite side", () => {
  const game = newGame();
  const p = game.player, core = G.CORE_CONFIG;
  const target = p.destination(core.x, core.y - 120);
  game.input.target = target;
  game.input.tapFire = true;
  for (let i = 0; i < 150; i++) {
    game.update(1 / 60);
    assert(Math.hypot(p.x - core.x, p.y - core.y) >= p.radius + core.radius - .001);
  }
  assert(!game.input.target);
  assertClose(p.x, target.x);
  assertClose(p.y, target.y);
  assert(game.echo.attacks.length === 1);
});

test("touch targets stay reachable and the pad takes over from a field tap", () => {
  const game = newGame();
  const p = game.player, core = G.CORE_CONFIG;
  const center = p.destination(core.x, core.y);
  assertClose(center.y, core.y + core.radius + p.radius);
  game.input.target = p.destination(-5, -5);
  assertClose(game.input.target.x, p.radius);
  assertClose(game.input.target.y, p.radius);
  game.input.stick = { x: 1, y: 0 };
  game.update(1 / 30);
  assert(!game.input.target && p.x > p.prevX);
});

test("the dedicated missile button respects unlocks, cost and the equipped weapon", () => {
  const game = newGame();
  const p = game.player;
  game.setWeapon(G.Weapon.SPREAD);
  game.armory = 1;
  game.input.tapMissile = true;
  game.update(1 / 60);
  assert(!game.echo.attacks.length && !game.input.tapMissile);
  game.armory = 2;
  game.input.tapMissile = true;
  game.update(1 / 60);
  assert(game.projectiles.playerShots.length === 3);
  assert(game.echo.attacks[0].weapon === G.Weapon.MISSILE);
  assert(p.weapon === G.Weapon.SPREAD);
  assertClose(p.energy, p.energyMax - G.ENERGY_CONFIG.costs[G.Weapon.MISSILE]);
});

test("a missile tap during sustained fire uses the next shot and normal fire resumes", () => {
  const game = newGame();
  game.input.touchFire = true;
  game.update(1 / 60);
  game.input.tapMissile = true;
  game.update(1 / 60);
  assert(game.echo.attacks.length === 1 && game.input.tapMissile);
  for (let i = 0; i < 120; i++) game.update(1 / 60);
  const attacks = game.echo.attacks;
  assert(attacks[0].weapon === G.Weapon.NORMAL && attacks[1].weapon === G.Weapon.MISSILE);
  assert(attacks[2].weapon === G.Weapon.NORMAL && !game.input.tapMissile);
  assert(attacks[2].time - attacks[1].time >= 4 * game.player.fireInterval / 1000 - 1 / 60);
});

test("60 seconds of updates do not throw", () => {
  const game = newGame();
  game.input.fire = true;
  game.input.left = true;
  for (let i = 0; i < 3750; i += 1) {
    game.update(0.016, i * 16);
    if (i % 300 === 0) game.tryDash();
    if (i % 500 === 0) game.deployGravityField();
    if (game.state === G.GameState.WAVE_CLEAR) game.chooseUpgrade(0);
    if (game.state === G.GameState.GAME_OVER) break;
  }
  assert(true);
});

test("normal shot consumes 2 energy and creates one shot", () => {
  const game = newGame();
  const before = game.player.energy;
  game.tryFire(100000);
  assertClose(before - game.player.energy, 2);
  assert(game.projectiles.playerShots.length === 1, "shot was created");
});

test("player shots start at the triangular ship nose", () => {
  const game = newGame();
  game.player.facing = { x: 0.6, y: -0.8 };
  game.enemyManager.enemies = [];

  const expected = game.player.getNosePosition();
  game.tryFire(100000);

  const shot = game.projectiles.playerShots[0];
  assertClose(shot.x, expected.x, 0.001, "shot x starts at nose");
  assertClose(shot.y, expected.y, 0.001, "shot y starts at nose");
});

test("spread shot consumes 8 energy and creates three shots", () => {
  const game = newGame();
  game.setWeapon(G.Weapon.SPREAD);
  const before = game.player.energy;
  game.tryFire(100000);
  assertClose(before - game.player.energy, 8);
  assert(game.projectiles.playerShots.length === 3, "spread shots were created");
  const expected = game.player.getNosePosition();
  for (const shot of game.projectiles.playerShots) {
    assertClose(shot.x, expected.x, 0.001, "spread shot x starts at nose");
    assertClose(shot.y, expected.y, 0.001, "spread shot y starts at nose");
  }
});

test("EMP consumes 30 energy", () => {
  const game = newGame();
  game.setWeapon(G.Weapon.EMP);
  const before = game.player.energy;
  game.tryFire(100000);
  assertClose(before - game.player.energy, 30);
});

test("dash consumes 15 energy", () => {
  const game = newGame();
  const before = game.player.energy;
  game.tryDash();
  assertClose(before - game.player.energy, 15);
  assert(game.player.isDashing, "player is dashing");
});

test("insufficient energy prevents firing", () => {
  const game = newGame();
  game.player.energy = 1;
  game.tryFire(100000);
  assert(game.projectiles.playerShots.length === 0, "no shot created");
  assertClose(game.player.energy, 1);
});

test("energy recovers over time", () => {
  const game = newGame();
  game.player.energy = 10;
  game.update(1, 0);
  assert(game.player.energy > 10, "energy recovered");
});

test("combo multipliers match thresholds", () => {
  const game = newGame();
  game.combo = 0;
  assertClose(game.getComboMultiplier(), 1);
  game.combo = 2;
  assertClose(game.getComboMultiplier(), 1);
  game.combo = 3;
  assertClose(game.getComboMultiplier(), 1.2);
  game.combo = 5;
  assertClose(game.getComboMultiplier(), 1.5);
  game.combo = 10;
  assertClose(game.getComboMultiplier(), 2);
});

test("destroy score uses combo multiplier", () => {
  const game = newGame();
  game.combo = 4;
  const enemy = new G.Enemy("scout", 100, 100, 1, game.getScaling());
  game.enemyManager.addEnemy(enemy);
  const before = game.score;
  game.destroyEnemy(enemy);
  assert(game.combo === 5, "combo advanced");
  assertClose(game.score - before, 150);
});

test("splitter creates two mini enemies when destroyed", () => {
  const game = newGame();
  const splitter = new G.Enemy("splitter", 200, 200, 1, game.getScaling());
  game.enemyManager.addEnemy(splitter);
  const before = game.enemyManager.aliveEnemies.filter((enemy) => enemy.type === "mini").length;
  game.destroyEnemy(splitter);
  const after = game.enemyManager.aliveEnemies.filter((enemy) => enemy.type === "mini").length;
  assert(after - before === 2, "two minis created");
});

test("gravity field changes enemy shot trajectory", () => {
  const game = newGame();
  game.gravityField = { x: 480, y: 270, timer: 5 };
  game.projectiles.fireEnemyShot(480, 200, 480, 400, 170);
  const shot = game.projectiles.enemyShots[0];
  const vxBefore = shot.vx;
  shot.x = 470;
  shot.update(0.016, [game.gravityField]);
  assert(shot.vx !== vxBefore, "horizontal velocity changed");
  assert(shot.vx < vxBefore, "shot was pushed outward");
});

test("colliding player and enemy shots cancel each other", () => {
  const game = newGame();
  game.enemyManager.spawnEvents = [];
  game.enemyManager.enemies = [];
  game.projectiles.firePlayerShot(300, 200, 0, 0);
  game.projectiles.fireEnemyShot(300, 200, 300, 200, 0);

  game.handleCollisions();

  assert(game.projectiles.playerShots.length === 0, "player shot was removed");
  assert(game.projectiles.enemyShots.length === 0, "enemy shot was removed");
});

test("enemy shot hitting the core reduces core HP", () => {
  const game = newGame();
  const before = game.coreHp;
  game.projectiles.fireEnemyShot(
    G.CORE_CONFIG.x,
    G.CORE_CONFIG.y,
    G.CORE_CONFIG.x,
    G.CORE_CONFIG.y,
    0
  );

  game.handleCollisions();

  assert(before - game.coreHp === 1, "enemy shot dealt its configured damage");
  assert(game.projectiles.enemyShots.length === 0, "enemy shot was removed");
});

test("gravity field enters cooldown after deployment", () => {
  const game = newGame();
  game.deployGravityField();
  assert(game.gravityField !== null, "field deployed");
  assert(game.gravityCooldown === game.gravityCooldownMax, "cooldown started");
  const previous = game.gravityField;
  game.deployGravityField();
  assert(game.gravityField === previous, "field was not redeployed during cooldown");
});

test("enemy reaching core reduces core HP", () => {
  const game = newGame();
  const before = game.coreHp;
  const driller = new G.Enemy("driller", G.CORE_CONFIG.x - 100, G.CORE_CONFIG.y, 1, game.getScaling());
  game.enemyManager.addEnemy(driller);
  for (let i = 0; i < 200 && !driller.dead; i += 1) {
    driller.update(0.016, game);
  }
  assert(driller.dead, "driller reached core");
  assert(before - game.coreHp === G.ENEMY_CONFIG.driller.coreDamage, "damage amount matches config");
});

test("zero core HP ends the game", () => {
  const game = newGame();
  game.coreHp = 5;
  const driller = new G.Enemy("driller", G.CORE_CONFIG.x - 40, G.CORE_CONFIG.y, 1, game.getScaling());
  game.onEnemyReachedCore(driller);
  assert(game.coreHp === 0, "core stopped at zero");
  assert(game.state === G.GameState.GAME_OVER, "game over state");
});

test("clearing all enemies opens upgrade choices", () => {
  const game = newGame();
  game.enemyManager.spawnEvents = [];
  game.enemyManager.spawnIndex = 0;
  game.enemyManager.enemies = [];
  game.update(0.016, 0);
  assert(game.state === G.GameState.WAVE_CLEAR, "wave clear state");
  assert(game.upgradeChoices.length === 3, "three choices");
  assert(new Set(game.upgradeChoices.map((choice) => choice.id)).size === 3, "choices are unique");
});

test("wave clear adds core HP bonus", () => {
  const game = newGame();
  game.coreHp = 80;
  const before = game.score;
  game.enemyManager.spawnEvents = [];
  game.enemyManager.enemies = [];
  game.update(0.016, 0);
  assert(game.score - before === 80 * G.CORE_HP_BONUS_RATE, "bonus applied");
});

test("upgrade applies and starts next wave", () => {
  const game = newGame();
  game.enemyManager.spawnEvents = [];
  game.enemyManager.enemies = [];
  game.update(0.016, 0);
  game.upgradeChoices = [G.UPGRADE_POOL.find((upgrade) => upgrade.id === "energyMax")];
  const beforeMax = game.player.energyMax;
  game.chooseUpgrade(0);
  assert(game.player.energyMax === beforeMax + 25, "energy max increased");
  assert(game.wave === 2, "next wave");
  assert(game.state === G.GameState.PLAYING, "playing state");
  assert(game.enemyManager.remainingCount > 0, "next wave enemies scheduled");
});

test("EMP damages nearby enemies and stuns survivors", () => {
  const game = newGame();
  game.enemyManager.spawnEvents = [];
  game.enemyManager.enemies = [];
  const near = new G.Enemy("shielder", game.player.x + 50, game.player.y, 1, game.getScaling());
  const far = new G.Enemy("shielder", game.player.x + 500, game.player.y, 1, game.getScaling());
  game.enemyManager.addEnemy(near);
  game.enemyManager.addEnemy(far);
  const nearHp = near.hp;
  game.setWeapon(G.Weapon.EMP);
  game.tryFire(100000);
  assert(near.hp === nearHp - G.EMP_CONFIG.damage, "near enemy damaged");
  assert(near.isStunned, "near enemy stunned");
  assert(!far.isStunned && far.hp === far.maxHp, "far enemy unaffected");
});

test("waves 1 through 10 generate valid spawn events", () => {
  for (let wave = 1; wave <= 10; wave += 1) {
    const events = G.buildWave(wave);
    assert(events.length > 0, `wave ${wave} has events`);
    for (const event of events) {
      assert(G.ENEMY_CONFIG[event.type], "known enemy type");
      assert(Number.isFinite(event.x) && Number.isFinite(event.y), "valid coordinates");
      assert(event.delay >= 0, "valid delay");
    }
  }
});

test("wave composition expands after wave 1", () => {
  const wave1Types = new Set(G.buildWave(1).map((event) => event.type));
  assert(wave1Types.size === 1 && wave1Types.has("scout"), "wave 1 only has scouts");
  const wave3Types = new Set(G.buildWave(3).map((event) => event.type));
  assert(wave3Types.has("shielder"), "wave 3 has shielders");
  assert(wave3Types.has("splitter"), "wave 3 has splitters");
  assert(wave3Types.has("driller"), "wave 3 has drillers");
});

test("new scores are independent from the original game", () => {
  storage.clear();
  storage.set("hoshiNoKirokuHighScore", "8000");
  const game = newGame();
  game.addScore(1234);
  assert(storage.get("hoshiNoKiroku2HighScore") === "1234", "new key saved");
  assert(storage.get("hoshiNoKirokuHighScore") === "8000", "original score untouched");
});

test("player hit resets combo and grants invincibility", () => {
  const game = newGame();
  game.combo = 7;
  game.comboTimer = 2;
  game.hitPlayer();
  assert(game.player.lives === G.PLAYER_CONFIG.initialLives - 1, "life decreased");
  assert(game.combo === 0, "combo reset");
  assert(game.player.isInvincible, "invincibility granted");
});

function startStory() {
  const game = new G.Game(fakeCanvas);
  game.startNewGame({ story: true, name: "テスト" });
  return game;
}

function finishWave(game) {
  game.enemyManager.spawnEvents = [];
  game.enemyManager.spawnIndex = 0;
  game.enemyManager.enemies = [];
  game.update(0.016, 0);
}

test("story has six distinct routes of five waves with valid enemy events", () => {
  assert(G.WAVES_PER_STAGE === 5 && new Set(G.STORY_STAGES.map(s => s.id)).size === 6);
  for (let wave = 1; wave <= 30; wave++) {
    const events = G.buildStoryWave(wave);
    assert(events.length > 0 && events.every(e => (e.type === "boss" ? G.BOSS_TYPES[e.bossId] : G.ENEMY_CONFIG[e.type]) &&
      Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.delay) && e.delay >= 0));
  }
  for (const lang of languages) {
    G.I18n.setLanguage(lang);
    for (const { id } of G.STORY_STAGES) {
      for (const field of ["place", "name", "brief"]) {
        const key = "stage." + id + "." + field;
        assert(G.I18n.t(key) !== key, key);
      }
    }
  }
  G.I18n.setLanguage("ja");
});

test("all 30 waves save, restore, repair at each stage, and terminate once", () => {
  storage.clear();
  let game = startStory();
  let score = 0;
  for (let wave = 1; wave <= 30; wave++) {
    const record = G.StorySave.load().data;
    assert(record.wave === wave && !record.complete && record.score === score);
    const loaded = new G.Game(fakeCanvas);
    loaded.loadStory(record);
    assert(loaded.waveInStage === (wave - 1) % 5 + 1);
    assert(loaded.stageNumber === Math.ceil(wave / 5));
    assert(loaded.player.energyMax === game.player.energyMax);
    assert(loaded.enemyManager.remainingCount > 0);
    game = loaded;
    game.coreHp = 80;
    game.player.lives = 2;
    finishWave(game);
    score += 80 * G.CORE_HP_BONUS_RATE;
    if (wave === 30) {
      assert(game.state === G.GameState.STORY_CLEAR);
      game.startNextStage();
      game.completeWave();
      const last = G.StorySave.load().data;
      assert(last.complete && last.wave === 30 && last.score === score && game.score === score);
      assert(last.upgrades.length === 24 && last.lives === 2 && last.coreHp === 80);
    } else if (wave % 5 === 0) {
      assert(game.state === G.GameState.STAGE_CLEAR);
      const next = G.StorySave.load().data;
      assert(next.wave === wave + 1 && next.lives === 3 && next.coreHp === 100);
      game.startNextStage();
      assert(game.state === G.GameState.PLAYING && game.waveInStage === 1);
    } else {
      assert(game.state === G.GameState.WAVE_CLEAR);
      game.chooseUpgrade(0);
      assert(game.player.lives === 2 && game.coreHp === 80);
    }
  }
});

test("load and retry restore the starting score and exactly one copy of each upgrade", () => {
  const game = startStory();
  game.setDifficulty("hard");
  game.startNewGame({story: true, name: "NOVA"});
  game.setWeapon(G.Weapon.SPREAD);
  for (const id of ["energyMax", "energyMax", "fireRate", "gravityCooldown"]) {
    finishWave(game);
    game.upgradeChoices = [G.UPGRADE_POOL.find(upgrade => upgrade.id === id)];
    game.chooseUpgrade(0);
  }
  const record = G.StorySave.load().data;
  assert(record.difficulty === "hard" && record.name === "NOVA");
  const resumed = new G.Game(fakeCanvas);
  resumed.loadStory(record);
  resumed.addScore(789);
  resumed.gameOver();
  resumed.restart();
  assert(resumed.score === record.score && resumed.wave === 5);
  assert(resumed.player.weapon === G.Weapon.SPREAD && resumed.player.energyMax === 150);
  assert(resumed.player.energy === 150 && resumed.gravityCooldownMax === 8);
  assertClose(resumed.player.fireInterval, G.PLAYER_CONFIG.fireInterval * 0.85);
  assert(resumed.gravityCooldown === 0 && resumed.combo === 0);
});

test("endless never reads a story into the game or overwrites it", () => {
  startStory();
  const saved = JSON.stringify(G.StorySave.load().data);
  const game = newGame();
  for (let wave = 1; wave <= 31; wave++) {
    assert(!game.story && game.waveInStage === wave);
    finishWave(game);
    assert(game.state === G.GameState.WAVE_CLEAR);
    game.chooseUpgrade(0);
  }
  assert(JSON.stringify(G.StorySave.load().data) === saved);
});

test("story saves keep only the ECHO cooldown through upgrades, stage transitions and retries", () => {
  for (const wave of [1, 5]) {
    const game = startStory();
    game.loadStory({ ...game.checkpoint, wave, upgrades: Array(wave - 1).fill("energyMax") });
    game.enemyManager.spawnEvents = [{ delay: 60, type: "scout", x: 0, y: 0 }];
    for (let i = 1; i <= 160; i++) game.update(0.05, i * 50);
    assert(game.activateEcho());
    finishWave(game);
    const remaining = game.echo.cooldown;
    assert(remaining > 29 && remaining < 30);
    if (wave === 5) game.startNextStage();
    else game.chooseUpgrade(0);
    const raw = JSON.parse(storage.get("hoshiNoKiroku2Story"));
    assert(raw.wave === wave + 1 && raw.echoCooldown === remaining);
    assert(!("echo" in raw) && !("frames" in raw) && !("playback" in raw));
    const loaded = new G.Game(fakeCanvas);
    loaded.loadStory(G.StorySave.load().data);
    for (const run of [game, loaded]) {
      assert(run.echo.cooldown === remaining && run.echo.ghost === null && run.echo.recorded === 0);
      run.update(0.05, 50);
      assert(run.echo.cooldown < remaining);
      run.restart();
      assert(run.echo.cooldown === remaining && run.echo.recorded === 0);
    }
  }
});

test("legacy saves start ECHO with a fresh recording and no cooldown", () => {
  const record = { ...startStory().checkpoint };
  delete record.echoCooldown;
  storage.set("hoshiNoKiroku2Story", JSON.stringify(record));
  const game = new G.Game(fakeCanvas);
  game.loadStory(G.StorySave.load().data);
  assert(game.echo.cooldown === 0 && game.echo.recorded === 0 && !game.echo.ready);
});

test("invalid records and unknown versions are rejected without deleting data", () => {
  const key = "hoshiNoKiroku2Story";
  const record = startStory().checkpoint;
  for (const values of [{wave: 0}, {wave: 31}, {name: ""}, {difficulty:"extreme"},
    {echoCooldown: -0.1}, {echoCooldown: 31}, {echoCooldown: null}, {echoCooldown: "7"},
    {wave: 2, upgrades:["oops"]}, {lives:0}, {coreHp:101}, {score:-1}, {complete:true}]) {
    const broken = { ...record, ...values };
    assert(!G.StorySave.write(broken));
    storage.set(key, JSON.stringify(broken));
    assert(G.StorySave.load().status === "invalid");
  }
  storage.set(key, "{broken");
  assert(G.StorySave.load().status === "invalid" && storage.get(key) === "{broken");
  storage.set(key, '{"version":2}');
  assert(G.StorySave.load().status === "incompatible");
  storage.clear();
  assert(G.StorySave.load().status === "empty");
});

test("storage denied or full does not stop gameplay or erase a valid save", () => {
  const previous = startStory().checkpoint;
  const denied = () => { throw new Error("denied"); };
  try {
    sandbox.localStorage = { ...localStorageMock, setItem: denied };
    const game = startStory();
    game.addScore(1000);
    finishWave(game);
    game.chooseUpgrade(0);
    assert(!game.saved && game.wave === 2);
    assert(G.StorySave.load().data.wave === previous.wave);
    sandbox.localStorage = { setItem: denied, getItem: denied };
    assert(G.StorySave.load().status === "unavailable");
    assert(startStory().state === G.GameState.PLAYING);
  } finally {
    sandbox.localStorage = localStorageMock;
  }
});

test("each story stage has artwork and endless cycles at five-wave intervals", () => {
  const game = newGame();
  for (let i = 0; i <= 30; i++) {
    const stage = G.STORY_STAGES[Math.floor(i / 5) % G.STORY_STAGES.length];
    assert(game.view.location === stage.id);
    assert(fs.existsSync(path.join(jsDir, "../assets/images/orbits", stage.id + ".png")));
    game.startNextWave();
  }
  const story = startStory();
  for (const [index, stage] of G.STORY_STAGES.entries()) {
    story.loadStory({
      ...story.checkpoint, wave: index * 5 + 1,
      upgrades: Array(index * 4).fill("bulletSpeed"),
    });
    assert(story.view.location === stage.id);
    story.draw(); // Image がない環境での代替背景
  }
});

test("the dash wake follows the craft, expires and resets without extending invincibility", () => {
  const game = newGame();
  const player = game.player;
  game.tryDash();
  game.update(0.04, 40);
  assert(player.wake.length === 2 && player.wake[1].y === player.y);
  assert(player.isInvincible);
  for (let i = 2; i <= 10; i++) game.update(0.04, i * 40);
  assert(!player.isInvincible && !player.isDashing && player.wake.length === 0);
  game.tryFire(500);
  assert(player.shotGlow > 0);
  game.restart();
  assert(player.shotGlow === 0 && player.thrust === 0 && player.wake.length === 0);
});

test("pause freezes EMP, gravity, hits and dash, and effects expire on resume", () => {
  const game = newGame();
  game.deployGravityField();
  game.fireEmp();
  game.hitPlayer();
  game.tryDash();
  game.update(0.02, 20);
  game.togglePause();
  const before = JSON.stringify(game);
  game.update(1, 1020);
  game.draw();
  assert(JSON.stringify(game) === before);
  assert(game.view.pulses.length === 1 && game.view.pilotHit > 0);
  game.togglePause();
  game.update(0.6, 1620);
  assert(game.view.pulses.length === 0 && game.view.bursts.length === 0);
  assert(game.view.pilotHit === 0 && game.gravityField.timer > 0);
});

test("reduced effects and repeated drawing never change combat state", () => {
  const game = newGame();
  game.coreHp = 24;
  game.deployGravityField();
  game.fireEmp();
  for (const type of Object.keys(G.ENEMY_CONFIG)) {
    const enemy = new G.Enemy(type, 100, 150, 2, game.getScaling());
    enemy.stun(1);
    game.enemyManager.addEnemy(enemy);
  }
  game.tryFire(500);
  game.projectiles.fireEnemyShot(125, 250, 500, 400, 160);
  game.update(0.016, 516);
  for (const reduced of [true, false]) {
    game.view.reduced = reduced;
    const before = JSON.stringify(game);
    game.draw();
    game.draw();
    assert(JSON.stringify(game) === before);
  }
});

test("effects stay bounded and clear on the next wave", () => {
  const game = newGame();
  for (let i = 0; i < 100; i++) {
    game.view.burst(100, 100, "#ffbbcc", "core");
    game.view.emp(100, 100);
  }
  assert(game.view.bursts.length <= 32 && game.view.pulses.length <= 4);
  assert(game.view.coreHit > 0);
  game.startNextWave();
  assert(!game.view.coreHit && !game.view.bursts.length && !game.view.pulses.length);
});

// 敵の出現を遅らせ、記録と再生でフレーム間隔を変えられるようにする。
function echoFlight() {
  const game = newGame();
  game.enemyManager.spawnEvents = [{ delay: 120, type: "scout", x: 0, y: 0 }];
  let now = 0;
  function advance(ms, frameMs = 20) {
    for (let elapsed = 0; elapsed < ms; elapsed += frameMs) {
      const step = Math.min(frameMs, ms - elapsed);
      now += step;
      game.update(step / 1000, now);
    }
  }
  return { game, advance };
}

test("ECHO requires eight seconds, freezes on pause and recharges 30 seconds from activation", () => {
  const { game, advance } = echoFlight();
  advance(7980);
  assert(!game.echo.ready && !game.activateEcho());
  advance(20);
  assert(game.echo.ready && game.echo.recorded === 8);
  game.togglePause();
  assert(!game.activateEcho(), "cannot activate while paused");
  game.togglePause();
  assert(game.activateEcho() && !game.activateEcho(), "no overlapping replays");
  advance(2000);
  game.togglePause();
  advance(12000);
  assertClose(game.echo.remaining, 6);
  assertClose(game.echo.cooldown, 28);
  for (const reduced of [true, false]) {
    game.view.reduced = reduced;
    const before = JSON.stringify(game.echo);
    game.draw();
    assert(JSON.stringify(game.echo) === before, "rendering cannot advance playback");
  }
  game.togglePause();
  advance(6000);
  assert(game.echo.ghost === null && game.echo.remaining === 0);
  advance(21980);
  assert(!game.activateEcho(), "one frame left");
  advance(20);
  assert(game.echo.cooldown === 0 && game.activateEcho());
});

test("ECHO replays only the latest eight seconds, including a dash, independently of live input", () => {
  const { game, advance } = echoFlight();
  game.input.fire = true;
  advance(20);
  game.input.fire = false;
  advance(980);
  game.input.left = true;
  advance(200);
  game.tryDash();
  advance(100);
  const x = game.player.x;
  game.input.left = false;
  advance(7700);
  assert(game.activateEcho());
  game.input.right = true;
  advance(300, 50);
  const ghost = game.echo.ghost;
  assertClose(ghost.x, x, 0.01, "recorded dash position at a lower frame rate");
  assert(ghost.dashing && ghost.facing.x < 0 && game.player.facing.x > 0);
  assert(game.player.x > ghost.x && !game.player.isDashing);
  assert(game.projectiles.playerShots.length === 0, "old shot fell outside the recording");
  game.projectiles.fireEnemyShot(ghost.x, ghost.y, ghost.x + 1, ghost.y, 0);
  game.handleCollisions();
  assert(game.projectiles.enemyShots.length === 1, "the hologram does not block incoming fire");
});

test("ECHO preserves original aim, speed and spread, skipping failed shots without spending energy", () => {
  const { game, advance } = echoFlight();
  const target = new G.Enemy("shielder", 900, 80, 1, game.getScaling());
  target.stun(2);
  game.enemyManager.addEnemy(target);
  game.player.bulletSpeedMult = 1.2;
  game.input.fire = true;
  advance(40); // 連射間隔内の2フレーム目は発射できない
  game.input.fire = false;
  advance(260);
  game.setWeapon(G.Weapon.SPREAD);
  game.input.fire = true;
  advance(20);
  game.input.fire = false;
  advance(80);
  const shots = game.projectiles.playerShots.map(({ x, y, vx, vy }) => ({ x, y, vx, vy }));
  assert(shots.length === 4);
  game.enemyManager.enemies = [];
  game.player.energyRegen = 0;
  game.player.energy = 0;
  game.input.fire = true;
  advance(200);
  game.input.fire = false;
  advance(7400);
  game.player.bulletSpeedMult = 1;
  game.setWeapon(G.Weapon.EMP);
  assert(game.activateEcho());
  advance(400);
  const replay = game.projectiles.playerShots;
  assert(replay.length === 4 && replay.every(shot => shot.echo));
  shots.forEach((expected, i) => {
    for (const key of ["x", "y", "vx", "vy"]) assertClose(replay[i][key], expected[key], 0.01, key);
  });
  advance(200);
  assert(game.projectiles.playerShots.length === 4, "failed shots are not replayed");
  assert(game.player.energy === 0 && game.player.weapon === G.Weapon.EMP);
});

test("ECHO shots score real kills while the operator can still fire", () => {
  const { game, advance } = echoFlight();
  game.input.fire = true;
  advance(20);
  game.input.fire = false;
  advance(7980);
  assert(game.activateEcho());
  const target = new G.Enemy("scout", game.player.x, game.player.y - 80, 1, game.getScaling());
  target.stun(1);
  game.enemyManager.addEnemy(target);
  game.input.right = true;
  advance(60);
  game.input.fire = true;
  advance(20);
  game.input.fire = false;
  const shots = game.projectiles.playerShots;
  assert(shots.length === 2 && shots.some(shot => shot.echo) && shots.some(shot => !shot.echo));
  advance(60);
  assert(target.dead && game.combo === 1 && game.score === target.score);
  assert(game.projectiles.playerShots.length === 1 && !game.projectiles.playerShots[0].echo);
});

test("ECHO fires the last recorded shot exactly once even when playback ends between frames", () => {
  const { game, advance } = echoFlight();
  advance(7980);
  game.input.fire = true;
  advance(20);
  game.input.fire = false;
  assert(game.activateEcho());
  advance(7990, 50);
  assert(game.projectiles.playerShots.length === 0);
  advance(100, 50);
  const shots = game.projectiles.playerShots;
  assert(game.echo.ghost === null && shots.length === 1 && shots[0].echo);
});

test("ECHO replays EMP at its recorded center and does not redeploy gravity", () => {
  const { game, advance } = echoFlight();
  game.deployGravityField();
  game.setWeapon(G.Weapon.EMP);
  game.input.fire = true;
  advance(20);
  game.input.fire = false;
  game.input.left = true;
  advance(1200);
  game.input.left = false;
  advance(6780);
  const target = new G.Enemy("shielder", 540, 390, 1, game.getScaling());
  game.enemyManager.addEnemy(target);
  game.projectiles.fireEnemyShot(540, 390, 600, 390, 0);
  game.projectiles.fireEnemyShot(game.player.x, game.player.y - 60, 600, 390, 0);
  assert(game.activateEcho());
  advance(100);
  assert(target.hp === target.maxHp - G.EMP_CONFIG.damage && target.isStunned);
  assert(game.projectiles.enemyShots.length === 1);
  assertClose(game.projectiles.enemyShots[0].x, game.player.x);
  assert(game.gravityField === null && game.player.energy === game.player.energyMax);
});

test("endless keeps ECHO cooldown across waves but discards the replay and recording", () => {
  const { game, advance } = echoFlight();
  advance(8000);
  assert(game.activateEcho());
  advance(1000);
  finishWave(game);
  const cooldown = game.echo.cooldown;
  game.chooseUpgrade(0);
  assert(game.echo.ghost === null && game.echo.recorded === 0 && game.echo.remaining === 0);
  assert(cooldown > 28 && game.echo.cooldown === cooldown && !game.activateEcho());
  game.restart();
  assert(game.echo.cooldown === 0 && !game.echo.ready);
});

require("./special-enemy-test.js")({ G, test, assert, newGame, assertClose });

require("./modes-test.js")({ G, test, assert, newGame, storage });

require("./balance-test.js")({ G, test, assert, assertClose, newGame, storage });

require("./training-test.js")({ G, test, assert, newGame });

require("./ordnance-test.js")({ G, test, assert, newGame, assertClose });

require("./boss-test.js")({ G, test, assert, newGame, assertClose });

require("./memory-test.js")({ G, test, assert });

test("the title artwork describes all seven pilots and three cats in all four languages", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const image = html.match(/<img\b[^>]*data-i18n-alt="title\.cast"[^>]*>/);
  assert(image && image[0].includes('src="assets/images/title-cast.png"'), "title cast image");
  assert(fs.existsSync(path.join(__dirname, "..", "assets", "images", "title-cast.png")));
  const previous = G.I18n.language;
  try {
    for (const lang of languages) {
      G.I18n.setLanguage(lang);
      const description = G.I18n.t("title.cast");
      for (const id of [...G.PILOT_IDS, ...G.CAT_IDS]) {
        assert(description.includes(G.speakerName(id)), lang + " missing " + id);
      }
    }
  } finally {
    G.I18n.setLanguage(previous);
  }
});

test("drone names and tactics follow the current language in the catalog", () => {
  let description;
  const catalog = vm.runInNewContext(fs.readFileSync(path.join(jsDir, "catalog.js"), "utf8") +
    "\n({ catalogName, renderCatalog })", {
    ...G, translated: vm.runInContext("translated", sandbox),
    CANVAS_HEIGHT: vm.runInContext("CANVAS_HEIGHT", sandbox), BattleArt: makeUniversalMock(),
    document: {
      getElementById: () => makeUniversalMock(),
      createElement: tag => tag === "p" ? (description = {}) : makeUniversalMock(),
    },
  });
  const previous = G.I18n.language;
  try {
    for (const id of Object.keys(G.ENEMY_CONFIG)) {
      const hints = new Set();
      for (const [index, lang] of languages.entries()) {
        G.I18n.setLanguage(lang);
        const name = catalog.catalogName(id);
        assert(typeof name === "string" && name.trim(), lang + " catalog name " + id);
        if (id === "scout") assert(name === ["スカウト", "Scout", "Éclaireur", "Explorador"][index], lang + " scout");
        description = null;
        catalog.renderCatalog(id);
        assert(description?.textContent, lang + " catalog tactics " + id);
        hints.add(description.textContent);
      }
      assert(hints.size === languages.length, "missing tactics translation for " + id);
    }
  } finally {
    G.I18n.setLanguage(previous);
  }
});

test("switching language updates the document and accessible button labels", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const labels = Array.from(html.matchAll(/data-i18n-aria="([^"]+)"/g), ([, key]) => ({
    dataset: { i18nAria: key },
    setAttribute(name, value) { this[name] = value; },
  }));
  assert(labels.length > 0, "no translated accessible labels");
  const document = {
    documentElement: {},
    querySelectorAll: selector => selector === "[data-i18n-aria]" ? labels : [],
  };
  const source = fs.readFileSync(path.join(jsDir, "i18n.js"), "utf8");
  const i18n = vm.runInNewContext(source + "\nI18n", { document });
  for (const lang of languages) {
    i18n.setLanguage(lang);
    assert(document.documentElement.lang === lang && document.title === i18n.t("page.title"), lang + " document");
    for (const label of labels) {
      const key = label.dataset.i18nAria;
      assert(label["aria-label"] === i18n.t(key), lang + " " + key);
    }
  }
});

test("all four UI dictionaries cover the title, HUD, accessible labels and interpolation fields", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const lang of languages) assert(html.includes('data-language="' + lang + '"'), lang + " language button");
  const keys = Array.from(html.matchAll(/data-i18n(?:-alt|-aria|-html|-placeholder)?="([^"]+)"/g), match => match[1]);
  keys.push(...["recording", "ready", "playing", "cooldown", "replay", "seconds", "progress"]
    .map(id => "echo." + id));
  keys.push(...Object.keys(G.SPECIAL_ENEMIES).map(id => "enemy." + id));
  for (const [id, type] of Object.entries(G.BOSS_TYPES)) {
    keys.push("boss." + id + ".hint", ...type.attacks.map(name => "boss." + name));
  }
  keys.push("boss.aim", "boss.down", "boss.open", "boss.shift", "boss.load");
  const source = fs.readFileSync(path.join(jsDir, "i18n.js"), "utf8");
  const counts = new Map();
  for (const [, key] of source.matchAll(/^\s*"([\w.]+)"\s*:/gm)) {
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const allKeys = new Set([...keys, ...counts.keys()]);
  for (const key of allKeys) assert(counts.get(key) === languages.length, key + " needs one entry per language");
  const fields = text => (text.match(/\{\w+\}/g) || []).sort().join();
  const previous = G.I18n.language;
  try {
    const expected = new Map();
    for (const lang of languages) {
      G.I18n.setLanguage(lang);
      for (const key of allKeys) {
        const value = G.I18n.t(key);
        assert(typeof value === "string" && value !== key, lang + " missing " + key);
        if (lang === "ja") expected.set(key, fields(value));
        else assert(fields(value) === expected.get(key), lang + " placeholders in " + key);
      }
    }
  } finally {
    G.I18n.setLanguage(previous);
  }
});

console.log(`\nResult: ${passed} passed / ${failed} failed`);
if (failed > 0) {
  process.exitCode = 1;
}
