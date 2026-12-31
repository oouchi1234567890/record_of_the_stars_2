"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

module.exports = ({ G, test, assert, newGame }) => {
  test("training defaults to a repeatable mixed formation and falls back for unknown targets", () => {
    const drill = new G.TrainingSession();
    const game = newGame();
    assert(drill.infinite && drill.kills === 0 && drill.target === "formation");
    const first = drill.createManager(game.getScaling());
    const initial = JSON.stringify(first.spawnEvents);
    const types = new Set(first.spawnEvents.map(event => event.type));
    for (const type of ["scout", "shielder", "splitter", "driller"]) assert(types.has(type), type);
    assert(first.spawnEvents.some(event => event.delay > 8), "ECHO practice");
    first.update(0.1, game);
    assert(first.aliveEnemies.length === 5);
    first.spawnEvents.pop();
    drill.kills = 7;
    const next = drill.createManager(game.getScaling());
    assert(next !== first && !next.elapsed && !next.spawnIndex && !next.aliveEnemies.length);
    assert(JSON.stringify(next.spawnEvents) === initial && drill.kills === 7);
    for (const invalid of ["missing", "constructor", "__proto__", null, ["zero"]]) {
      drill.target = invalid;
      assert(drill.stageNumber === 1 && drill.target === "formation");
    }
  });

  test("special training uses the selected drone's actual ability and stage scaling", () => {
    const game = newGame();
    const drill = new G.TrainingSession();
    G.STORY_STAGES.forEach(({ special }, i) => {
      drill.target = special;
      const manager = drill.createManager(game.getScaling());
      assert(drill.stageNumber === i + 1 && manager.wave === 1 + i * 2, special);
      assert(manager.spawnEvents.every(e => e.type === special ||
        (special === "repairer" && e.type === "shielder")));
      game.enemyManager = manager;
      manager.update(0.01, game);
      const drone = manager.aliveEnemies[0];
      assert(drone instanceof G.SpecialEnemy && drone.type === special);
      if (special === "repairer") {
        const ally = manager.aliveEnemies[1];
        ally.hit(1);
        for (let n = 0; n < 12; n++) manager.update(0.05, game);
        assert(ally.hp === ally.maxHp && drone.repairTarget === ally);
      }
    });
  });

  test("all six training bosses use their story encounters with fresh HP on repeat", () => {
    const game = newGame();
    G.STORY_STAGES.forEach(({ boss }, i) => {
      const drill = new G.TrainingSession(boss);
      assert(drill.stageNumber === i + 1);
      const manager = drill.createManager(game.getScaling());
      const expected = G.buildStoryWave((i + 1) * G.WAVES_PER_STAGE);
      assert(JSON.stringify(manager.spawnEvents) === JSON.stringify(expected));
      manager.update(0.01, game);
      assert(manager.boss instanceof G.Boss && manager.boss.id === boss);
      manager.boss.hp = 1;
      const next = drill.createManager(game.getScaling());
      next.update(0.01, game);
      assert(next.boss.hp === manager.boss.maxHp && next.boss !== manager.boss);
    });
  });

  test("unlimited energy respects ship capacity without refilling gravity or ECHO", () => {
    const game = newGame();
    const drill = new G.TrainingSession("formation", false);
    game.player.energyMax = 80;
    game.player.energy = 1;
    game.gravityCooldown = 5;
    game.echo.cooldown = 12;
    drill.refillEnergy(game.player);
    assert(game.player.energy === 1);
    drill.infinite = true;
    drill.refillEnergy(game.player);
    assert(game.player.energy === 80 && game.gravityCooldown === 5 && game.echo.cooldown === 12);
  });
};
