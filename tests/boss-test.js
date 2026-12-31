"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.
module.exports = ({ G, test, assert, newGame, assertClose }) => {
  function battle(stage, difficulty = "normal") {
    const game = newGame();
    game.setDifficulty(difficulty);
    game.startNewGame({ story: true, name: "NOVA" });
    game.loadStory({
      ...game.checkpoint, wave: stage * 5, upgrades: Array(stage * 4).fill("energyMax"),
    });
    game.update(0.01, 10);
    return { game, boss: game.enemyManager.boss };
  }

  function advance(game, seconds) {
    for (let i = 0; i < Math.round(seconds * 50); i++) {
      game.update(0.02, i * 20);
    }
  }

  test("six specialist introductions, six unique final waves, Endless has drones only", () => {
    const introduced = new Set();
    const bosses = new Set();
    const endless = new Set();
    for (let wave = 1; wave <= 30; wave++) {
      const stage = G.STORY_STAGES[Math.floor((wave - 1) / 5)];
      const events = G.buildStoryWave(wave);
      if (wave % 5 === 0) {
        assert(events.length === 1 && events[0].type === "boss" && events[0].bossId === stage.boss);
        bosses.add(stage.boss);
      } else {
        assert(!events.some(e => e.type === "boss"));
        if (wave % 5 === 3) {
          assert(events.some(e => e.type === stage.special));
          introduced.add(stage.special);
        }
      }
      for (const e of G.buildWave(wave)) {
        assert(e.type !== "boss");
        if (G.SPECIAL_ENEMIES[e.type]) endless.add(e.type);
      }
    }
    assert(bosses.size === 6 && introduced.size === 6 && endless.size === 6);
  });

  test("a warning cannot hit and a laser has finite length, width and rounded ends", () => {
    const laser = { x: 20, y: 25, angle: Math.PI / 2, width: 10, length: 75, active: false };
    const ship = { x: 20, y: 60, radius: 5 };
    assert(!G.beamHits(laser, ship));
    laser.active = true;
    assert(G.beamHits(laser, ship));
    assert(!G.beamHits(laser, { ...ship, x: 31 }));
    assert(!G.beamHits(laser, { ...ship, y: 14 }));
    assert(G.beamHits(laser, { ...ship, y: 109 }));
    assert(!G.beamHits(laser, { ...ship, y: 111 }));
  });

  test("boss warnings, pause, phase change and retry use the combat clock", () => {
    for (let i = 1; i <= 6; i++) {
      const { game, boss } = battle(i);
      assert(boss.mode === "intro" && !game.findNearestEnemy(480, 390));
      boss.hit(10);
      assert(boss.hp === boss.maxHp && game.enemyManager.remainingCount === 1);
      advance(game, 2.5);
      assert(boss.mode === "aim" && boss.phase === 1);
      assert(boss.beams.every(b => !b.active));
      boss.hit(Math.ceil(boss.maxHp / 2));
      assert(boss.phase === 2 && boss.mode === "shift");
      const hp = boss.hp;
      boss.hit(20);
      assert(boss.hp === hp && !boss.beams.length && !boss.rings.length);
      advance(game, 0.9);
      assert(boss.mode === "aim" && boss.enraged);
      advance(game, 1.4);
      assert(boss.mode === "attack");
      game.togglePause();
      const before = JSON.stringify(boss);
      for (const reduced of [true, false]) {
        game.view.reduced = reduced;
        game.draw();
        advance(game, 2);
      }
      assert(JSON.stringify(boss) === before);
      game.restart();
      game.update(0.02, 500);
      assert(game.enemyManager.boss.hp === boss.maxHp);
      assert(game.enemyManager.boss.mode === "intro" && game.wave === i * 5);
    }
  });

  test("GATEKEEPER sweeps the marked sector and exposes its crystal after firing", () => {
    const { game, boss } = battle(1);
    advance(game, 2.5);
    const start = boss.angle;
    const hp = boss.hp;
    game.player.y = boss.y + 117;
    game.fireEmp();
    assert(boss.hp === hp - 2 * G.EMP_CONFIG.damage);
    advance(game, 2);
    assert(boss.beams[0].active && boss.angle > start);
    advance(game, 1.5);
    assert(boss.exposed && !boss.beams.length);
    const previous = boss.hp;
    boss.hit(1);
    assert(boss.hp === previous - 2);
  });

  test("LUNA twins share HP and properly resolve aim, EMP and alternating hits", () => {
    const { game, boss } = battle(2);
    advance(game, 3.4);
    const twin = boss.twin;
    assert(twin && game.findNearestEnemy(800, 200) === twin);
    const hp = boss.hp;
    boss.hit(1, { x: boss.x, y: boss.y });
    game.fireEmp(twin);
    assert(boss.hp === hp - 1 - 2 * G.EMP_CONFIG.damage);
    game.projectiles.firePlayerShot(twin.x, twin.y, 0, 0, true);
    game.handleCollisions();
    assert(boss.hp === hp - 2 - 2 * G.EMP_CONFIG.damage);
    advance(game, 3.2);
    assert(!boss.twin && boss.exposed && boss.x === G.CORE_CONFIG.x);
  });

  test("IGNIS follows its warned path, takes rear damage and charges a heat ray next", () => {
    const { game, boss } = battle(3);
    advance(game, 2.6);
    const hp = boss.hp;
    boss.hit(1, { x: boss.x - 5, y: boss.y });
    assert(boss.hp === hp - 2);
    const end = boss.destination;
    game.input.left = true;
    advance(game, 2.8);
    assertClose(boss.x, end.x);
    assertClose(boss.y, end.y);
    advance(game, 2);
    assert(boss.attack === "heat" && !boss.beams[0].active && boss.beams[0].width > 40);
  });

  test("GRAVITON pulls ships and shots and is weak to a deployed gravity field", () => {
    const { game, boss } = battle(4);
    advance(game, 4.3);
    assert(boss.gravity);
    const y = game.player.y;
    game.projectiles.firePlayerShot(100, 400, 0, 200);
    game.deployGravityField();
    advance(game, 0.1);
    assert(game.player.y < y && game.projectiles.playerShots[0].vy < 0);
    const hp = boss.hp;
    boss.hit(1, game.player);
    assert(boss.hp === hp - 2);
    game.tryDash();
    game.player.dashDir = { x: 1, y: 0 };
    const before = game.player.y;
    advance(game, 0.04);
    assertClose(game.player.y, before);
  });

  test("GRAVITON takes the field bonus on the same frame as an instant attack", () => {
    const { game, boss } = battle(4);
    advance(game, 4.3);
    assert(boss.gravity);
    const hp = boss.hp;
    game.deployGravityField();
    game.ordnance.laser(game, { x: boss.x, y: boss.y + 150, angle: -Math.PI / 2 });
    assert(boss.hp === hp - 8, "the first laser must already be doubled");
    game.fireEmp({ x: boss.x, y: boss.y + 150 });
    assert(boss.hp === hp - 8 - G.EMP_CONFIG.damage * 2);
  });

  test("an upgraded ECHO shot hits the rear of IGNIS before passing its centre", () => {
    const { game, boss } = battle(3);
    advance(game, 2.6);
    const hp = boss.hp;
    const distance = boss.radius + 6;
    game.projectiles.firePlayerShot(boss.x - distance * Math.cos(boss.angle),
      boss.y - distance * Math.sin(boss.angle), boss.angle, 1300, true);
    game.projectiles.update(0.05);
    game.handleCollisions();
    assert(boss.hp === hp - 2 && !game.projectiles.playerShots.length);
  });

  test("the flank of a charging IGNIS is not a rear hit when the boss moves past the impact", () => {
    const { game, boss } = battle(3);
    advance(game, 4.3);
    assert(boss.mode === "attack" && boss.attack === "rush");
    const hp = boss.hp;
    const side = boss.angle + Math.PI / 2;
    game.projectiles.firePlayerShot(boss.x + 57 * Math.cos(side), boss.y + 57 * Math.sin(side),
      side + Math.PI, 520);
    game.update(0.05, 4350);
    assert(boss.hp === hp - 1, "judge the side at impact, not at the end of the charge step");
  });

  test("ORBITAL ring gap is safe and vulnerable, the solid arc can hit", () => {
    const { game, boss } = battle(5);
    advance(game, 2.6);
    function place(angle) {
      game.player.x = boss.x + 200 * Math.cos(angle);
      game.player.y = boss.y + 200 * Math.sin(angle);
    }
    const p = (200 - boss.radius) / 740;
    place(boss.gap);
    const hp = boss.hp;
    boss.hit(1, game.player);
    assert(boss.hp === hp - 2);
    boss.updateRings(p, true, game);
    assert(game.player.lives === 3);
    place(boss.gap - 1);
    boss.updateRings(p, true, game);
    assert(game.player.lives === 2);
  });

  test("ARCHIVE ZERO locks past positions, doubles ECHO attacks and calls a mirror", () => {
    const { game, boss } = battle(6);
    game.input.right = true;
    advance(game, 2.5);
    assert(boss.marks.length === 3 && boss.marks[0].x > boss.marks[2].x);
    const hp = boss.hp;
    game.projectiles.firePlayerShot(boss.x, boss.y, 0, 0, true);
    game.handleCollisions();
    assert(boss.hp === hp - 2);
    boss.hit(hp / 2);
    advance(game, 2.4);
    assert(game.enemyManager.aliveEnemies.some(e => e.type === "mirror"));
  });

  test("boss defeats cancel incoming attacks, score once, repair and save through the finale", () => {
    for (let stage = 1; stage <= 6; stage++) {
      const { game, boss } = battle(stage);
      advance(game, 2.6);
      game.player.lives = game.coreHp = 1;
      game.enemyManager.addEnemy(new G.SpecialEnemy("mirror", 50, 50, 1, game.getScaling()));
      game.projectiles.fireEnemyShot(game.player.x, game.player.y, 0, 0, 0);
      boss.hp = 1;
      game.projectiles.firePlayerShot(boss.x, boss.y, 0, 0);
      game.handleCollisions();
      assert(boss.dead && !game.projectiles.enemyShots.length && game.enemyManager.remainingCount === 0);
      assert(game.score === boss.score && game.state === G.GameState.PLAYING);
      advance(game, 1.1);
      const save = G.StorySave.load().data;
      const final = stage === 6;
      assert(game.state === (final ? G.GameState.STORY_CLEAR : G.GameState.STAGE_CLEAR));
      assert(save.score === boss.score + G.CORE_HP_BONUS_RATE && save.complete === final);
      assert(save.wave === (final ? 30 : stage * 5 + 1));
      if (!final) assert(save.lives === 3 && save.coreHp === 100);
    }
  });
};
