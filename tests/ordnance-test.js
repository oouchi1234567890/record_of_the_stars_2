"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

module.exports = ({ G, test, assert, newGame, assertClose }) => {
  const shot = { x: 120, y: 120, angle: 0 };
  function arena() {
    const game = newGame();
    game.setDifficulty("normal");
    function spawn(type, x, y = shot.y) {
      const Ctor = G.SPECIAL_ENEMIES[type] ? G.SpecialEnemy : G.Enemy;
      const enemy = new Ctor(type, x, y, 1, game.getScaling());
      game.enemyManager.addEnemy(enemy);
      return enemy;
    }
    return { game, spawn, arms: new G.Ordnance() };
  }

  test("fast shots stop on the first drone crossed even if the farther one spawned first", () => {
    for (const echo of [false, true]) {
      const { game, spawn } = arena();
      const far = spawn("scout", 185);
      const near = spawn("mini", 148);
      const miss = spawn("mini", 132, 131);
      game.projectiles.firePlayerShot(120, 120, 0, 1300, echo);
      game.projectiles.update(0.05);
      game.handleCollisions();
      assert(near.dead && !far.dead && !miss.dead && game.score === near.score);
      assert(!game.projectiles.playerShots.length);
    }
  });

  test("a shot can strike an edge target before leaving the playfield in the same frame", () => {
    const { game, spawn } = arena();
    const target = spawn("mini", 953);
    game.projectiles.firePlayerShot(936, 120, 0, 1300);
    game.projectiles.update(0.05);
    game.handleCollisions();
    assert(target.dead && !game.projectiles.playerShots.length);
  });

  test("crossing shots collide in flight only if they meet at the same time", () => {
    const { game, spawn } = arena();
    const behind = spawn("mini", 169);
    game.projectiles.firePlayerShot(120, 120, 0, 1040);
    game.projectiles.fireEnemyShot(144, 120, 100, 120, 170);
    game.projectiles.fireEnemyShot(138, 128, 100, 128, 170);
    game.projectiles.update(0.05);
    game.handleCollisions();
    assert(!behind.dead && !game.projectiles.playerShots.length);
    assert(game.projectiles.enemyShots.length === 1 && game.projectiles.enemyShots[0].y === 128);

    // Same path, different times. Neither catches up.
    game.projectiles.reset();
    game.projectiles.firePlayerShot(120, 180, 0, 520);
    game.projectiles.fireEnemyShot(110, 180, 200, 180, 340);
    game.projectiles.update(0.05);
    game.handleCollisions();
    assert(game.projectiles.enemyShots.length === 1 && game.projectiles.playerShots.length === 1);
  });

  test("a moving target crossing the shot between frames takes damage", () => {
    const { game, spawn } = arena();
    const drone = spawn("mini", 150, 120);
    drone.update = () => { drone.y = 136; };
    game.enemyManager.update(0.05, game);
    game.projectiles.firePlayerShot(120, 120, 0, 1200);
    game.projectiles.update(0.05);
    game.handleCollisions();
    assert(drone.dead && !game.projectiles.playerShots.length);
  });

  test("the core or its barrier intercepts an incoming shot before a later clash", () => {
    for (const barrier of [0, 1]) {
      const { game } = arena();
      const { x, y } = G.CORE_CONFIG;
      game.barrier = barrier;
      game.projectiles.fireEnemyShot(x - 55, y, x, y, 2200, 4);
      game.projectiles.firePlayerShot(x + 60, y, Math.PI, 520);
      game.projectiles.update(0.05);
      game.handleCollisions();
      assert(game.coreHp === G.CORE_CONFIG.maxHp - (barrier ? 0 : 4));
      assert(!game.projectiles.enemyShots.length && game.projectiles.playerShots.length === 1);
    }
  });

  test("laser pierces a formation once, leaves enemy rounds intact and fades without damage", () => {
    const { game, spawn, arms } = arena();
    const behind = spawn("scout", 60);
    const outside = spawn("scout", 200, 150);
    const armor = spawn("shielder", 240);
    const far = spawn("scout", 955);
    game.projectiles.fireEnemyShot(190, 120, 120, 120, 120);
    arms.laser(game, shot);
    assert(armor.hp === 1 && far.dead && game.combo === 1);
    assert(!behind.dead && !outside.dead && !game.projectiles.enemyShots[0].dead);
    assert(arms.beams.length === 1);
    arms.update(0.08);
    for (const reduced of [true, false]) arms.draw(game.ctx, reduced);
    arms.update(0.09);
    assert(armor.hp === 1 && !arms.beams.length);
  });

  test("laser honors boss intro, twin shared HP, first impact side and ECHO weakness", () => {
    const { game, arms } = arena();
    const boss = new G.Boss({ bossId: "luna", x: 260, y: 120 }, game.getScaling());
    game.enemyManager.addEnemy(boss);
    boss.twin = { x: 700, y: 120, radius: 45 };
    arms.laser(game, shot);
    assert(boss.hp === boss.maxHp);
    boss.setMode("aim", 2);
    arms.laser(game, { x: 910, y: 120, angle: Math.PI });
    assert(boss.hp === boss.maxHp - 4 && boss.lastSide === false);
    arms.laser(game, shot);
    assert(boss.hp === boss.maxHp - 12 && boss.lastSide === true);
    const zero = new G.Boss({ bossId: "zero", x: 500, y: 120 }, game.getScaling());
    zero.setMode("aim", 2);
    game.enemyManager.enemies = [zero];
    arms.laser(game, shot, true);
    assert(zero.hp === zero.maxHp - 8);
  });

  test("three missiles split locks, curve into moving targets and use normal collision scoring", () => {
    const { game, spawn, arms } = arena();
    spawn("driller", 290);
    spawn("driller", 350, 45);
    const moving = spawn("driller", 410, 240);
    arms.missiles(game, shot, true);
    const shots = game.projectiles.playerShots;
    assert(shots.length === 3 && shots.every(s => s.echo && s.damage === 2));
    assert(new Set(shots.map(s => s.lock.enemy)).size === 3);
    for (let frame = 0; frame < 90; frame++) {
      moving.y += 1;
      game.projectiles.update(1 / 60);
      if (frame === 14) {
        const before = JSON.stringify(game);
        game.projectiles.draw(game.ctx, false);
        game.projectiles.draw(game.ctx, true);
        assert(JSON.stringify(game) === before);
      }
      game.handleCollisions();
    }
    assert(game.combo === 3 && !game.enemyManager.aliveEnemies.length);
  });

  test("seekers lose cloaked targets, reacquire after jamming and expire", () => {
    const { game, spawn, arms } = arena();
    const stealth = spawn("stealth", 240);
    const jammer = spawn("jammer", 120, 225);
    jammer.activeTime = 0.8;
    arms.missiles(game, shot);
    const shots = game.projectiles.playerShots;
    assert(shots.every(s => !s.lock));
    shots[0].update(0.1);
    assertClose(shots[0].y, shot.y);
    jammer.dead = true;
    game.projectiles.update(0.02);
    assert(shots.every(s => s.lock.enemy === stealth));
    stealth.activeTime = 1;
    const next = spawn("scout", 330, 220);
    game.projectiles.update(0.02);
    assert(shots.every(s => s.lock.enemy === next));
    game.projectiles.update(3.3);
    assert(shots.every(s => s.dead) && !game.projectiles.playerShots.length);
  });

  test("twin lock follows the replacement body until the boss reunites", () => {
    const { game, arms } = arena();
    const luna = new G.Boss({ bossId: "luna", x: 260, y: 120 }, game.getScaling());
    luna.setMode("aim", 2);
    luna.twin = { x: 700, y: 120, radius: 45 };
    game.enemyManager.addEnemy(luna);
    arms.missiles(game, shot);
    const missile = game.projectiles.playerShots.find(s => s.lock.twin);
    luna.twin = { x: 700, y: 240, radius: 45 };
    missile.update(0.12);
    assert(missile.vy > 0);
    luna.twin = null;
    missile.update(0.02);
    assert(!missile.lock.twin && missile.lock.enemy === luna);
  });
};
