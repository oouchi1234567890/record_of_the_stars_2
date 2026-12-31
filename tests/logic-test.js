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
  "player.js",
  "enemy.js",
  "stage.js",
  "save.js",
  "battle-view.js",
  "game.js"
]) {
  const code = fs.readFileSync(path.join(jsDir, file), "utf8");
  vm.runInContext(code, sandbox, { filename: file });
}

const G = vm.runInContext(
  "({ I18n, Game, Enemy, GameState, Weapon, CORE_CONFIG, ENEMY_CONFIG, EMP_CONFIG, PLAYER_CONFIG, UPGRADE_POOL, CORE_HP_BONUS_RATE, buildWave, loadVolume, saveVolume, loadBgmVolume, saveBgmVolume, STORY_STAGES, WAVES_PER_STAGE, buildStoryWave, StorySave })",
  sandbox
);

const fakeCanvas = { getContext: () => makeUniversalMock() };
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

test("UI language defaults to Japanese and switches to English", () => {
  storage.clear();
  G.I18n.setLanguage("ja");
  assert(G.I18n.t("page.title") === "星のきろく2 ― 消えた星からの応答 ―", "Japanese title");
  assert(G.I18n.setLanguage("en"), "English is supported");
  assert(G.I18n.t("page.title") === "Hoshi no Kiroku 2 — Echoes of a Lost Star", "English title");
  assert(
    G.I18n.t("status.combo", { count: 4, multiplier: "1.3" }) === "4 HITS ×1.3",
    "dynamic text is translated"
  );
  G.I18n.setLanguage("ja");
});

test("unsupported UI language is rejected", () => {
  G.I18n.setLanguage("ja");
  assert(!G.I18n.setLanguage("fr"), "unsupported language rejected");
  assert(G.I18n.language === "ja", "language is unchanged");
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

test("BGM volume defaults to muted and persists independently", () => {
  storage.delete("hoshiNoKiroku2BgmVolume");
  assertClose(G.loadBgmVolume(), 0, 0.001, "default BGM volume is muted");
  G.saveBgmVolume(0.42);
  assertClose(G.loadBgmVolume(), 0.42, 0.001, "saved BGM volume");
  storage.set("hoshiNoKiroku2BgmVolume", "2");
  assertClose(G.loadBgmVolume(), 1, 0.001, "BGM volume upper bound");
});

function newGame() {
  const game = new G.Game(fakeCanvas);
  game.startNewGame();
  return game;
}

console.log("Hoshi no Kiroku logic tests\n");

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
    assert(events.length > 0 && events.every(e => G.ENEMY_CONFIG[e.type] &&
      Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.delay) && e.delay >= 0));
  }
  for (const lang of ["ja", "en"]) {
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

test("invalid records and unknown versions are rejected without deleting data", () => {
  const key = "hoshiNoKiroku2Story";
  const record = startStory().checkpoint;
  for (const values of [{wave: 0}, {wave: 31}, {name: ""}, {difficulty:"extreme"},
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

test("every title and HUD text is present in both languages", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const keys = Array.from(html.matchAll(/data-i18n="([^"]+)"/g), match => match[1]);
  const translations = fs.readFileSync(path.join(jsDir, "i18n.js"), "utf8");
  for (const key of keys) {
    assert(translations.split('"' + key + '":').length === 3, key + " needs ja and en");
  }
});

console.log(`\nResult: ${passed} passed / ${failed} failed`);
if (failed > 0) {
  process.exitCode = 1;
}
