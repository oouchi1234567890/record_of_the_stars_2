"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

module.exports = ({ G, test, assert, assertClose, newGame, storage }) => {
  const apply = (game, id) => G.UPGRADE_POOL.find(option => option.id === id).apply(game);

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
