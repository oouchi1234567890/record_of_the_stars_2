"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

module.exports = ({ G, test, assert, assertClose, newGame }) => {
  function encounter(type) {
    const game = newGame();
    const enemy = new G.SpecialEnemy(type, 90, 170, 1, game.getScaling());
    game.enemyManager.enemies = [enemy];
    const advance = (frames) => {
      for (let i = 0; i < frames && !enemy.dead; i++) enemy.update(0.02, game);
    };
    return { game, enemy, advance };
  }

  test("sniper locks the warning line, fires once, and can be dodged", () => {
    for (const dodge of [false, true]) {
      const { game, enemy, advance } = encounter("sniper");
      const lives = game.player.lives;
      advance(40);
      assert(enemy.beam && !enemy.beam.active && game.player.lives === lives);
      const angle = enemy.beam.angle;
      if (dodge) game.player.y -= 130;
      advance(50);
      assert(enemy.beam.active && enemy.beam.angle === angle);
      assert(G.beamHits(enemy.beam, game.player) === !dodge);
      advance(30);
      assert(!enemy.beam && game.player.lives === lives - (dodge ? 0 : 1));
    }
  });

  test("stun interrupts targeting and does not release a delayed sniper shot", () => {
    const { game, enemy, advance } = encounter("sniper");
    advance(32);
    assert(enemy.beam);
    enemy.stun(0.6);
    assert(!enemy.beam);
    const lives = game.player.lives;
    advance(160);
    assert(!enemy.beam && game.player.lives === lives);
  });

  test("repairer restores one nearby drone at a time and never heals a boss", () => {
    const { game, enemy, advance } = encounter("repairer");
    const others = [120, 150, 195, 410].map(x => new G.Enemy("shielder", x, 170, 1, game.getScaling()));
    for (const drone of others) drone.hit(1);
    const [boss, nearest, second, far] = others;
    boss.isBoss = true;
    game.enemyManager.enemies.push(...others);
    enemy.hit(1);
    advance(30);
    assert(nearest.hp === nearest.maxHp && second.hp === second.maxHp - 1);
    advance(80);
    assert(second.hp === second.maxHp && nearest.hp === nearest.maxHp);
    for (const drone of [enemy, boss, far]) assert(drone.hp === drone.maxHp - 1);
  });

  test("stealth drops its cloak before reaching the core and while stunned", () => {
    const { enemy, advance } = encounter("stealth");
    assert(!enemy.cloaked);
    advance(35);
    assert(enemy.cloaked);
    enemy.stun(0.2);
    assert(!enemy.cloaked);
    advance(15);
    assert(enemy.cloaked);
    enemy.x = G.CORE_CONFIG.x - 95;
    enemy.y = G.CORE_CONFIG.y;
    assert(!enemy.cloaked);
  });

  test("carrier launches a finite number of mini drones", () => {
    const { game, advance } = encounter("carrier");
    advance(34);
    assert(game.enemyManager.aliveEnemies.length === 2);
    advance(250);
    const minis = game.enemyManager.aliveEnemies.filter(e => e.type === "mini");
    assert(minis.length === 3 && minis.every(e => e.hp > 0));
  });

  test("jammer broadcasts intermittently and stops during EMP", () => {
    const { enemy, advance } = encounter("jammer");
    assert(!enemy.jamming);
    advance(35);
    assert(enemy.jamming && enemy.jamRadius === 180);
    enemy.stun(0.2);
    assert(!enemy.jamming);
    advance(80);
    assert(!enemy.jamming);
    advance(80);
    assert(enemy.jamming);
  });

  test("auto-aim skips a cloaked drone and fails inside an active jammer field", () => {
    const { game, enemy, advance } = encounter("stealth");
    const player = game.player;
    const aim = () => game.findNearestEnemy(player.x, player.y);
    assert(aim() === enemy);
    advance(35);
    assert(aim() === null);
    const jammer = new G.SpecialEnemy("jammer", 800, 340, 1, game.getScaling());
    game.enemyManager.addEnemy(jammer);
    for (let i = 0; i < 35; i++) jammer.update(0.02, game);
    assert(jammer.jamming && aim() === jammer, "outside the field");
    player.x = jammer.x - 100;
    player.y = jammer.y;
    assert(aim() === null, "inside the field");
    jammer.stun(0.4);
    assert(aim() === jammer, "EMP restores aim");
  });

  test("mirror reflects horizontal movement, follows vertical movement and then disengages", () => {
    const { game, enemy, advance } = encounter("mirror");
    advance(40);
    const { x, y } = enemy;
    game.player.x += 12;
    game.player.y -= 7;
    advance(1);
    assertClose(enemy.x, x - 12);
    assertClose(enemy.y, y - 7);
    advance(140);
    assert(enemy.x > x && !enemy.lastPilot);
  });

  test("all six special enemies enter from offscreen, render, and eventually reach the core", () => {
    for (const type of ["sniper", "repairer", "stealth", "carrier", "jammer", "mirror"]) {
      const { game, enemy, advance } = encounter(type);
      const hp = game.coreHp;
      enemy.x = -45;
      advance(10);
      assert(enemy.activeTime === 0);
      for (let i = 0; i < 100 && !enemy.dead; i++) {
        advance(10);
        enemy.draw(game.ctx, i % 2 === 0);
      }
      assert(enemy.dead && game.coreHp === hp - enemy.coreDamage, type);
    }
  });
};
