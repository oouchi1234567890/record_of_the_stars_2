"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

module.exports = ({ G, test, assert, newGame, storage }) => {
  const { GameState, STORY_STAGES, CORE_CONFIG, PLAYER_CONFIG, Weapon } = G;

  test("endings require the last transmission and upgrade on the final missing fragment", () => {
    const ids = new Set(Array.from({ length: 18 }, (_, i) => i + 1));
    const log = { has: n => ids.has(n), get count() { return ids.size; } };
    ids.delete(18);
    assert(G.unlockedEnding(log) === null);
    ids.delete(14);
    ids.add(18);
    assert(G.unlockedEnding(log) === "normal");
    ids.add(14);
    assert(G.unlockedEnding(log) === "true");
  });

  test("both endings use the recorded young Kakeru, known speakers, scenes and text in all four languages", () => {
    const art = ["sea", "home", "element"];
    for (const { cover, frames, title } of Object.values(G.ENDINGS)) {
      assert(title.length === 4 && title.every(Boolean));
      assert(art.includes(cover) && frames.some(([scene]) => scene === "element"));
      assert(frames[0][1] === "kakeJ" && frames.at(-1)[1] === null);
      for (const [scene, speaker, ...captions] of frames) {
        assert(art.includes(scene));
        assert(speaker === null || ["voice", "scene", "element"].includes(speaker) || G.FAMILY[speaker]);
        assert(captions.length === 4 && captions.every(text => typeof text === "string" && text.trim()));
        assert(new Set(captions).size === 4, "missing ending translation");
      }
    }
  });

  test("rush fights all six bosses, freezes outside combat and keeps only its own best time", () => {
    const game = newGame();
    game.difficulty = "normal";
    const before = new Map(storage);
    const high = game.highScore;
    game.startNewGame({ mode: "rush", ship: "kakeru", pilot: "minaho" });
    const run = game.rush;
    game.setWeapon(Weapon.LASER);
    for (const [i, stage] of STORY_STAGES.entries()) {
      assert(game.wave === i + 1 && game.stageNumber === i + 1 && run.upgrades.length === i + 4);
      assert(game.player.ship === "kakeru" && game.player.weapon === Weapon.LASER);
      assert(game.pilot === "minaho");
      assert(game.player.energy === game.player.energyMax);
      game.togglePause();
      game.update(10, 10000);
      game.togglePause();
      game.update(0.04, 10040);
      assert(game.enemyManager.boss.id === stage.boss && run.time === (i + 1) * 40);
      game.destroyEnemy(game.enemyManager.boss);
      game.update(1, 11040);
      game.update(40, 51040);
      assert(run.splits[i] === (i + 1) * 40 && run.time === run.splits[i]);
      if (i === STORY_STAGES.length - 1) break;
      assert(game.state === GameState.WAVE_CLEAR && game.upgradeChoices.length === 3);
      assert(!storage.has(run.key));
      if (i === 0) {
        game.player.lives = 1;
        game.coreHp = CORE_CONFIG.maxHp - 30;
      }
      game.chooseUpgrade(0);
      assert(game.coreHp === CORE_CONFIG.maxHp - (i === 0 ? 10 : 0));
      assert(game.player.lives === (i === 0 ? 2 : PLAYER_CONFIG.initialLives));
    }
    assert(game.state === GameState.RUSH_CLEAR && run.record && run.saved);
    assert(game.score > 0 && game.highScore === high && !game.newMemories.length);
    assert(storage.get(run.key) === "240" && storage.size === before.size + 1);
    for (const [key, value] of before) assert(storage.get(key) === value, key);
    game.restart();
    assert(game.wave === 1 && game.rush.best === 240 && game.rush.time === 0 && !game.rush.record);
    assert(game.pilot === "minaho");
    assert(!game.rush.splits.length && game.score === 0);
    storage.delete(run.key);
  });

  test("rush records are separate by difficulty, reject slower runs and tolerate invalid settings", () => {
    const key = "hoshiNoKiroku2Rush.hard";
    storage.set(key, "corrupt");
    function run(seconds) {
      const rush = new G.BossRush("hard");
      for (const stage of STORY_STAGES) {
        rush.elapsed += seconds;
        rush.finishBoss();
      }
      return rush;
    }
    assert(run(13).best === 78000);
    assert(!run(15).record && storage.get(key) === "78000");
    assert(run(10).record && storage.get(key) === "60000");
    assert(new G.BossRush("easy").best === 0);
    assert(G.formatRunTime(78012) === "01:18.01");
    storage.delete(key);
  });

  test("a failed rush restarts from the first boss without writing a record", () => {
    const game = newGame();
    game.startNewGame({ mode: "rush", ship: "miho" });
    game.update(0.02, 20);
    game.completeWave();
    game.chooseUpgrade(1);
    game.onEnemyReachedCore({ x: 0, y: 0, coreDamage: CORE_CONFIG.maxHp });
    assert(game.state === GameState.GAME_OVER && !storage.has(game.rush.key));
    game.restart();
    game.update(0.02, 40);
    assert(game.enemyManager.boss.id === STORY_STAGES[0].boss && game.player.ship === "miho");
    assert(game.coreHp === CORE_CONFIG.maxHp && game.rush.upgrades.length === 4);
  });

  test("training prevents pilot, bullet and impact damage and repeats without career rewards", () => {
    const game = newGame();
    const before = JSON.stringify([...storage]);
    game.startNewGame({ mode: "training", target: STORY_STAGES[1].special });
    game.update(0.04, 40);
    game.hitPlayer();
    game.onEnemyReachedCore({ x: 0, y: 0, coreDamage: CORE_CONFIG.maxHp });
    const { x, y } = CORE_CONFIG;
    game.projectiles.fireEnemyShot(x, y, x + 1, y, 50, CORE_CONFIG.maxHp);
    game.handleCollisions();
    assert(game.player.lives === PLAYER_CONFIG.initialLives && game.coreHp === CORE_CONFIG.maxHp);
    assert(!game.projectiles.enemyShots.length && game.state === GameState.PLAYING);
    game.destroyEnemy(game.enemyManager.aliveEnemies[0]);
    assert(!game.score && !game.newMemories.length && game.training.kills === 1);
    game.setWeapon(Weapon.BIT);
    game.completeWave();
    assert(game.wave === 2 && game.training.kills === 1 && game.player.weapon === Weapon.BIT);
    game.resetDrill("miho", STORY_STAGES[5].boss);
    assert(!game.training.kills && game.wave === 1 && game.stageNumber === 6);
    assert(game.player.ship === "miho" && game.player.weapon === Weapon.BIT);
    game.update(0.02, 60);
    assert(game.enemyManager.boss.id === STORY_STAGES[5].boss);
    game.restart();
    assert(game.training && game.stageNumber === 6 && game.wave === 1);
    assert(JSON.stringify([...storage]) === before);
  });

  test("loading a story and starting endless clear the isolated mode state", () => {
    const game = newGame();
    game.startNewGame({ story: true, ship: "kakeru" });
    const record = game.checkpoint;
    for (const mode of ["training", "rush"]) {
      game.startNewGame({ mode });
      assert(!game.story && !game.checkpoint);
      game.loadStory(record);
      assert(game.story && game.player.ship === "kakeru" && !game.rush && !game.training);
      game.startNewGame({ mode });
      game.startNewGame();
      assert(!game.story && !game.rush && !game.training && game.mode === "endless");
    }
  });
};
