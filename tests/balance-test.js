"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

module.exports = ({ G, test, assert, assertClose, newGame, storage }) => {
  const apply = (game, id) => G.UPGRADE_POOL.find(option => option.id === id).apply(game);

  test("story schedules two thirds of the original drones and keeps each stage's boss", () => {
    const original = [54, 60, 72, 78, 89, 100];
    let total = 0, splitters = 0, carriers = 0;
    for (const [index, stage] of G.STORY_STAGES.entries()) {
      const start = index * G.WAVES_PER_STAGE;
      let count = 0;
      for (let round = 1; round < G.WAVES_PER_STAGE; round++) {
        const wave = G.buildStoryWave(start + round);
        count += wave.length;
        splitters += wave.filter(e => e.type === "splitter").length;
        carriers += wave.filter(e => e.type === "carrier").length;
        if (round >= 3) assert(wave.some(e => e.type === stage.special));
      }
      assert(count === Math.round(original[index] * 2 / 3), stage.id);
      total += count;
      const boss = G.buildStoryWave(start + G.WAVES_PER_STAGE);
      assert(boss.length === 1 && boss[0].bossId === stage.boss && boss[0].delay === 0);
    }
    assert(total === 302 && splitters === 20 && carriers === 3);
  });

  test("only Story runs at 1.5x, including bosses, with no progress during pause", () => {
    for (const mode of ["story", "rush", "endless", "training"]) {
      const game = newGame();
      game.startNewGame({ mode });
      const seconds = mode === "story" ? 1.5 : 1;
      for (const fps of [20, 30, 60, 120]) {
        game.restart();
        for (let i = 0; i < fps; i++) game.advanceFrame(1 / fps);
        game.togglePause();
        game.advanceFrame(1);
        game.togglePause();
        assertClose(game.enemyManager.elapsed, seconds);
        assertClose(game.player.flightTime, seconds);
        assertClose(game.echo.time, seconds);
        if (game.rush) assertClose(game.rush.elapsed, seconds);
      }
      if (game.story) {
        game.loadStory({ ...game.checkpoint, wave: 5, upgrades: Array(4).fill("energyMax") });
        for (let i = 0; i < 60; i++) game.advanceFrame(1 / 60);
        assertClose(game.enemyManager.boss.age, 1.5);
      }
    }
  });

  test("story carriers launch two Minis while other modes keep three", () => {
    for (const mode of ["story", "endless"]) {
      const game = newGame();
      game.startNewGame({ mode });
      const manager = game.enemyManager;
      manager.spawnEvents = [{ type: "carrier", delay: 0, x: 90, y: 170 }];
      manager.update(0.02, game);
      const [carrier] = manager.aliveEnemies;
      // Count every launch without letting the first Minis reach the core.
      for (let i = 0; i < 250; i++) carrier.update(0.02, game);
      assert(carrier.launched === (game.story ? 2 : 3));
      assert(manager.aliveEnemies.filter(e => e.type === "mini").length === carrier.launched);
    }
  });

  test("upgrades plateau safely and maxed upgrades never occupy one of the three choices", () => {
    const game = newGame();
    for (let n = 0; n < 24; n++) {
      for (const id of ["bulletSpeed", "dashCost", "gravityCooldown"]) apply(game, id);
    }
    assertClose(game.player.bulletSpeedMult, 1.2 ** 5);
    assert(game.player.dashCost === 5 && game.gravityCooldownMax === 4);
    for (let n = 0; n < 20; n++) {
      game.completeWave();
      const ids = new Set(game.upgradeChoices.map(option => option.id));
      assert(ids.size === 3 && ["fireRate", "energyMax", "energyRegen"].every(id => ids.has(id)));
      game.chooseUpgrade(0);
    }
  });

  test("fire and energy upgrades grow by the same amount each time on all ships", () => {
    const game = newGame();
    for (const ship of Object.keys(G.SHIP_TYPES)) {
      game.startNewGame({ ship });
      const { fireInterval, energyRegen } = game.player;
      for (let n = 1; n <= 24; n++) {
        apply(game, "fireRate");
        apply(game, "energyRegen");
        assertClose(fireInterval / game.player.fireInterval, 1 + n * (1 / 0.85 - 1));
        assertClose(game.player.energyRegen, energyRegen * (1 + 0.3 * n));
      }
    }
  });

  test("automatic fire is consistent across 30, 60 and 120 FPS and stops during pause", () => {
    for (const fps of [30, 60, 120]) {
      const game = newGame();
      game.enemyManager.spawnEvents = [{ delay: 100, type: "scout", x: 10, y: 10 }];
      game.input.fire = true;
      for (let i = 0; i < fps * 6; i++) {
        if (i === 1) {
          game.togglePause();
          game.update(8, 8000);
          game.togglePause();
        }
        game.update(1 / fps, 8000 + 1000 * i / fps);
      }
      const shots = game.echo.attacks;
      assert(shots.length === 28, fps + " FPS shot count: " + shots.length);
      assert(shots[1].time - shots[0].time >= 0.219, "pause did not charge first shot");
      assertClose(shots.at(-1).time - shots[0].time, 27 * 0.22, 1 / fps);
    }
  });

  test("close crossing drillers can be intercepted while stunned targets use direct aim", () => {
    const game = newGame();
    const origin = { x: 480, y: 390 };
    const target = new G.Enemy("driller", 548, 390, 1, game.getScaling());
    const angle = game.aimShot(origin, target, 520);
    assert(angle < 0);
    game.enemyManager.spawnEvents = [{ delay: 30, type: "scout", x: 10, y: 10 }];
    game.enemyManager.addEnemy(target);
    game.projectiles.firePlayerShot(origin.x, origin.y, angle, 520);
    for (let frame = 0; frame < 6; frame++) game.update(1 / 30);
    assert(target.hp === target.maxHp - 1);
    target.stun(1);
    assertClose(game.aimShot(origin, target, 520), Math.atan2(target.y - origin.y, target.x - origin.x));
  });

  test("story resupply is applied at upgrade time, never stacked by reload, completion or retry", () => {
    for (const difficulty of ["easy", "normal", "hard"]) {
      const game = newGame();
      game.difficulty = difficulty;
      game.startNewGame({ mode: "story" });
      for (let i = 1; i < 5; i++) {
        game.coreHp = 4;
        game.player.lives = 1;
        game.completeWave();
        assert(game.lastWaveBonus === 4 * G.CORE_HP_BONUS_RATE);
        game.chooseUpgrade(0);
        const hp = difficulty === "easy" ? 40 : difficulty === "normal" && i === 4 ? 25 : 4;
        const record = G.StorySave.load().data;
        assert(record.coreHp === hp && record.lives === (hp === 4 ? 1 : 2));
        game.loadStory(record);
        game.restart();
        assert(game.coreHp === hp && game.player.lives === record.lives);
      }
      game.coreHp = 2;
      game.player.lives = 1;
      game.completeWave();
      assert(game.coreHp === 2 && game.lastWaveBonus === 2 * G.CORE_HP_BONUS_RATE);
      assert(game.checkpoint.coreHp === G.CORE_CONFIG.maxHp);
    }
  });

  test("rush restores full lives on Easy and before the final Normal boss", () => {
    for (const difficulty of ["easy", "normal", "hard"]) {
      const game = newGame();
      game.difficulty = difficulty;
      game.startNewGame({ mode: "rush" });
      for (let i = 1; i < G.STORY_STAGES.length; i++) {
        game.player.lives = 1;
        game.coreHp = 30;
        game.completeWave();
        game.chooseUpgrade(1);
        const full = difficulty === "easy" || (difficulty === "normal" && i === 5);
        assert(game.player.lives === (full ? 3 : 2) && game.coreHp === 50);
      }
    }
  });

  test("a second tab cannot overwrite a newer high score or faster rush record", () => {
    const key = "hoshiNoKiroku2HighScore";
    const before = storage.get(key);
    const game = newGame();
    const other = game.highScore + 500;
    storage.set(key, String(other));
    game.addScore(other - 1);
    assert(game.highScore === other && Number(storage.get(key)) === other);
    if (before === undefined) storage.delete(key);
    else storage.set(key, before);
    const run = new G.BossRush("hard");
    const best = storage.get(run.key);
    storage.set(run.key, "15000");
    for (const boss of G.STORY_STAGES) {
      run.elapsed += 4;
      run.finishBoss();
    }
    assert(!run.record && run.best === 15000 && storage.get(run.key) === "15000");
    if (best === undefined) storage.delete(run.key);
    else storage.set(run.key, best);
  });
};
