"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

module.exports = ({ G, test, assert, assertClose, newGame, storage }) => {
  const { Weapon, CORE_CONFIG: core, PLAYER_CONFIG: base } = G;
  function start(ship, story = false) {
    const game = newGame();
    game.startNewGame({ story, ship });
    return game;
  }

  test("ship selection changes movement, fire intervals and energy without stacking on retry", () => {
    for (const [ship, speed, rate, energy] of [
      ["shin", 1, 1, 100], ["miho", 0.9, 1, 100], ["kakeru", 1.2, 1.25, 80],
    ]) {
      const game = start(ship);
      const p = game.player;
      p.update(0.1, { right: true });
      assertClose(p.x, core.x + base.speed * speed * 0.1);
      assertClose(p.fireInterval, base.fireInterval / rate);
      assert(p.energy === energy && p.energyMax === energy && p.ship === ship);
      game.tryFire(0);
      game.tryFire(p.fireInterval - 1);
      assert(game.projectiles.playerShots.length === 1);
      game.tryFire(p.fireInterval + 1);
      assert(game.projectiles.playerShots.length === 2);
      game.restart();
      assert(p.ship === ship && p.energy === energy);
      game.draw();
      game.startNewGame();
      assert(p.ship === "shin" && p.speed === base.speed && p.energy === 100);
    }
  });

  test("JADE repairs once per field and protects the core from shots and contact only during the barrier", () => {
    const game = start("miho");
    game.coreHp = 90;
    game.deployGravityField();
    game.deployGravityField();
    assert(game.barrier === 3 && game.coreHp === 96);
    function attack() {
      game.projectiles.fireEnemyShot(core.x, core.y, 100, 0, 1, 4);
      game.handleCollisions();
      assert(!game.projectiles.enemyShots.length);
      game.onEnemyReachedCore({ x: core.x, y: core.y, coreDamage: 3 });
    }
    attack();
    assert(game.coreHp === 96);
    game.togglePause();
    game.update(4, 4000);
    assert(game.barrier === 3);
    game.draw();
    game.togglePause();
    for (let i = 0; i < 61; i++) game.update(0.05, 4050 + i * 50);
    assert(!game.barrier);
    attack();
    assert(game.coreHp === 89);
    game.restart();
    game.deployGravityField();
    assert(game.coreHp === core.maxHp);
    game.startNextWave();
    assert(!game.barrier);
    for (const id of ["shin", "kakeru"]) {
      const regular = start(id);
      regular.coreHp = 81;
      regular.deployGravityField();
      assert(!regular.barrier && regular.coreHp === 81 && regular.gravityField);
    }
  });

  test("armory unlocks follow archive count, Earth and Moon clears, or endless mode", () => {
    for (const [ids, expected] of [[[],0], [[1],1], [[2,5],1], [[2,5,8],2], [[1,3],2],
      [[1,3,4,6],3], [[1,2,3,4,5,8],3]]) {
      const log = { count: ids.length, has: id => ids.includes(id) };
      assert(G.armoryLevel(true, Weapon.NORMAL, log) === expected);
      assert(G.armoryLevel(false, Weapon.NORMAL, log) === 3);
    }
    const game = start("shin", true);
    assert(!game.setWeapon(Weapon.LASER) && !game.setWeapon("bogus"));
    assert(game.player.weapon === Weapon.NORMAL);
    game.startNewGame({ ship: "miho" });
    for (const weapon of Object.values(Weapon)) assert(game.setWeapon(weapon));
  });

  test("special weapons consume energy only on launch and respect their firing delay", () => {
    for (const [weapon, cost] of [[Weapon.LASER, 12], [Weapon.MISSILE, 18], [Weapon.BIT, 32]]) {
      const game = start("shin");
      const p = game.player;
      game.setWeapon(weapon);
      p.energy = cost - 1;
      game.tryFire(0);
      assert(p.energy === cost - 1 && !game.echo.attacks.length && !p.bitTime);
      p.energy = 100;
      game.tryFire(100);
      game.tryFire(260);
      assert(p.energy === 100 - cost);
      if (weapon === Weapon.LASER) assert(game.ordnance.beams.length === 1);
      if (weapon === Weapon.MISSILE) assert(game.projectiles.playerShots.length === 3);
      if (weapon === Weapon.BIT) assert(p.bitTime === 6);
      game.restart();
      assert(!game.ordnance.beams.length && !game.projectiles.playerShots.length && !p.bitTime);
    }
  });

  test("bits keep firing after switching weapons, pause, suppress jammed fire and expire", () => {
    const game = start("miho");
    const p = game.player;
    game.setWeapon(Weapon.BIT);
    game.tryFire(0);
    game.tryFire(500);
    assert(p.energy === 68);
    const foe = new G.Enemy("scout", 100, 180, 1, game.getScaling());
    game.enemyManager.addEnemy(foe);
    game.setWeapon(Weapon.NORMAL);
    game.updateBits(0.02);
    assert(game.echo.attacks.length === 2 && game.projectiles.playerShots.length === 2);
    assert(game.echo.attacks.every(a => a.weapon === Weapon.BIT && a.x !== p.x));
    game.togglePause();
    game.update(1, 1000);
    game.draw();
    assertClose(p.bitTime, 5.98);
    game.togglePause();
    foe.jamming = true;
    foe.jamRadius = 1000;
    game.updateBits(1);
    assert(game.echo.attacks.length === 2);
    foe.jamming = false;
    game.updateBits(0.01);
    assert(game.echo.attacks.length === 4 && p.energy === 68);
    game.updateBits(5);
    assert(!p.bitTime && game.echo.attacks.length === 4);
    game.setWeapon(Weapon.BIT);
    game.tryFire(7000);
    game.startNextWave();
    assert(!p.bitTime && !game.echo.frames[0].bitTime && !game.projectiles.playerShots.length);
  });

  test("ECHO reproduces the selected ship and recorded laser, missile fan and bit shots at no cost", () => {
    const game = start("kakeru");
    const p = game.player;
    const enemy = new G.Enemy("scout", 150, 160, 1, game.getScaling());
    game.enemyManager.addEnemy(enemy);
    game.setWeapon(Weapon.BIT);
    game.tryFire(0);
    game.updateBits(0.02);
    game.setWeapon(Weapon.MISSILE);
    game.tryFire(1000);
    game.setWeapon(Weapon.LASER);
    game.tryFire(2200);
    const savedAngle = game.echo.attacks.at(-1).angle;
    game.echo.update(8, p, () => {});
    assert(game.activateEcho() && game.echo.ghost.ship === "kakeru");
    game.projectiles.reset();
    game.ordnance.update(1);
    game.enemyManager.enemies = [];
    game.setWeapon(Weapon.NORMAL);
    p.bitTime = 0;
    p.energy = 0;
    p.facing = { x: 1, y: 0 };
    game.update(0.016, 8000);
    assert(game.ordnance.beams.length === 1 && game.ordnance.beams[0].echo);
    assert(game.ordnance.beams[0].angle === savedAngle);
    assert(game.projectiles.playerShots.length === 5 && game.projectiles.playerShots.every(s => s.echo));
    assertClose(p.energy, p.energyRegen * 0.016);
    assert(!game.echo.attacks.length && !p.bitTime && p.weapon === Weapon.NORMAL);
    game.draw();
  });

  test("all seven pilots can fly every ship and stay selected across retries in each mode", () => {
    const game = newGame();
    for (const [ship, label] of [["shin", "AQUA-01"], ["miho", "JADE-02"], ["kakeru", "FLARE-03"]]) {
      assert(G.SHIP_TYPES[ship].name === label);
      for (const pilot of G.PILOT_IDS) {
        for (const mode of ["story", "endless", "rush", "training"]) {
          game.startNewGame({ mode, pilot, ship });
          assert(game.pilot === pilot && game.player.ship === ship, mode + " " + pilot + " " + ship);
          game.restart();
          assert(game.pilot === pilot && game.player.ship === ship, mode + " retry " + pilot);
        }
      }
    }
    game.startNewGame({ mode: "training", pilot: "okyou", ship: "miho" });
    game.resetDrill("shin");
    assert(game.pilot === "okyou" && game.player.ship === "shin");
    storage.clear();
  });

  test("a pilot is saved independently of the team name and only children can be loaded", () => {
    const game = newGame();
    game.startNewGame({ story: true, name: "NOVA", pilot: "sora", ship: "miho" });
    const record = G.StorySave.load().data;
    assert(record.pilot === "sora" && record.name === "NOVA");
    const loaded = newGame();
    loaded.loadStory(record);
    assert(loaded.pilot === "sora" && loaded.player.ship === "miho");
    for (const pilot of ["shin", "miho", "gokuu", "rei", "rin", "kakeJ", "__proto__", null, ["yumi"]]) {
      loaded.startNewGame({ mode: "endless", pilot });
      assert(loaded.pilot === "kakeru", "unknown pilot fallback");
      const invalid = { ...record, pilot };
      assert(!G.StorySave.write(invalid));
      assert(G.StorySave.load(JSON.stringify(invalid)).status === "invalid");
      assert(G.StorySave.load().data.pilot === "sora");
    }
    delete record.pilot;
    const legacy = JSON.stringify(record);
    storage.set("hoshiNoKiroku2Story", legacy);
    loaded.loadStory(G.StorySave.load().data);
    assert(loaded.pilot === "kakeru" && loaded.player.ship === "miho");
    assert(G.StorySave.readSlot() === legacy, "reading an older save must not rewrite it");
    storage.clear();
  });

  test("story saves preserve ship and weapon, reject unknown hulls and default old records to AQUA", () => {
    const game = start("kakeru", true);
    const key = "hoshiNoKiroku2Story";
    const record = G.StorySave.load().data;
    assert(record.ship === "kakeru");
    const armed = { ...record, ship: "miho", weapon: "missile" };
    assert(G.StorySave.write(armed));
    game.loadStory(G.StorySave.load().data);
    assert(game.player.ship === "miho" && game.setWeapon(Weapon.MISSILE));
    game.deployGravityField();
    game.restart();
    assert(game.player.ship === "miho" && !game.barrier && !game.gravityField);
    for (const ship of ["constructor", "", "__proto__", null, ["miho"]]) {
      assert(!G.StorySave.write({ ...record, ship }));
      assert(G.StorySave.load().data.ship === "miho");
    }
    delete record.ship;
    storage.set(key, JSON.stringify(record));
    assert(G.StorySave.load().data.ship === "shin");
    storage.clear();
  });
};
