// enemy.js — 通常ドローン5種の行動・描画と、ウェーブ中の出現管理

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

class Enemy {
  constructor(type, x, y, wave, scaling) {
    const cfg = ENEMY_CONFIG[type];
    this.type = type;
    this.x = x;
    this.y = y;
    this.radius = cfg.radius;
    this.score = cfg.score;
    this.coreDamage = cfg.coreDamage;
    this.color = cfg.color;
    this.dead = false;

    // 難易度・ウェーブによる補正
    const waveSpeedMult = Math.min(
      1 + (wave - 1) * WAVE_SCALING.speedPerWave,
      WAVE_SCALING.speedCap,
    );
    this.speed = cfg.speed * scaling.speedScale * waveSpeedMult;
    const hpBonus = Math.floor((wave - 1) / WAVE_SCALING.hpBonusEveryWaves);
    this.hp =
      Math.max(1, Math.round(cfg.hp * scaling.hpScale)) +
      (cfg.hp > 1 ? hpBonus : 0);
    this.maxHp = this.hp;

    this.stunTimer = 0;
    this.hitTimer = 0;
    this.age = Math.random() * Math.PI * 2; // 蛇行の位相
    this.spin = 0;

    // 射撃（スカウト・分裂機のみ）
    this.canShoot = type === "scout" || type === "splitter";
    this.fireTimer =
      this.randomFireInterval(scaling) * (0.5 + Math.random() * 0.8);
    this.fireIntervalScale = scaling.fireIntervalScale;
    this.bulletSpeed =
      PROJECTILE_CONFIG.enemy.speed *
      (1 + (wave - 1) * WAVE_SCALING.bulletSpeedPerWave);
  }

  randomFireInterval(scaling) {
    const min = ENEMY_FIRE_CONFIG.minInterval * scaling.fireIntervalScale;
    const max = ENEMY_FIRE_CONFIG.maxInterval * scaling.fireIntervalScale;
    return (min + Math.random() * (max - min)) / 1000; // 秒
  }

  get isStunned() {
    return this.stunTimer > 0;
  }

  stun(duration) {
    this.stunTimer = Math.max(this.stunTimer, duration);
  }

  // ダメージを与える。撃破したら true
  hit(damage) {
    this.hp -= damage;
    this.hitTimer = 0.1;
    return this.hp <= 0;
  }

  isOnScreen() {
    return (
      this.x >= -this.radius &&
      this.x <= CANVAS_WIDTH + this.radius &&
      this.y >= -this.radius &&
      this.y <= CANVAS_HEIGHT + this.radius
    );
  }

  update(deltaTime, game) {
    if (this.hitTimer > 0) this.hitTimer = Math.max(0, this.hitTimer - deltaTime);
    if (this.isStunned) {
      this.stunTimer -= deltaTime;
      return;
    }

    this.age += deltaTime;
    this.spin += deltaTime * 2.4;

    // 基本方針：防衛コアへ向かう
    const toCore = unitVector(this.x, this.y, CORE_CONFIG.x, CORE_CONFIG.y);
    let vx = toCore.x * this.speed;
    let vy = toCore.y * this.speed;

    // 種類ごとの動きの個性
    if (this.type === "scout" || this.type === "mini") {
      // 曲線移動：進行方向と垂直に振動する
      const wobble = Math.sin(this.age * 3) * this.speed * 0.55;
      vx += -toCore.y * wobble;
      vy += toCore.x * wobble;
    } else if (this.type === "splitter") {
      // 大きめの蛇行
      const wobble = Math.sin(this.age * 1.8) * this.speed * 0.8;
      vx += -toCore.y * wobble;
      vy += toCore.x * wobble;
    }
    // driller / shielder はコアへ直進

    this.x += vx * deltaTime;
    this.y += vy * deltaTime;

    // 射撃：画面内にいるときだけプレイヤーを狙う
    if (this.canShoot && this.isOnScreen()) {
      this.fireTimer -= deltaTime;
      if (this.fireTimer <= 0) {
        this.fireTimer = this.randomFireInterval({
          fireIntervalScale: this.fireIntervalScale,
        });
        const fired = game.projectiles.fireEnemyShot(
          this.x,
          this.y,
          game.player.x,
          game.player.y,
          this.bulletSpeed,
        );
        if (fired) AudioFX.enemyShoot();
      }
    }

    // 防衛コアへの到達
    if (circlesCollide(this, CORE_CONFIG)) {
      this.dead = true;
      game.onEnemyReachedCore(this);
    }
  }

  draw(ctx, reducedMotion = false) {
    this.drawEffects?.(ctx, reducedMotion);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.radius / 12, this.radius / 12);
    ctx.save();
    if (this.isStunned) ctx.globalAlpha *= .55;
    BattleArt.drone(ctx, this, reducedMotion);
    ctx.restore();
    if (this.isStunned) this.drawStun(ctx, reducedMotion);
    ctx.restore();
  }

  // 図鑑の模型は以前の装甲・センサーを表示する。
  drawModel(ctx, reducedMotion = false) {
    ctx.save();
    ctx.translate(this.x, this.y);
    // 機体は半径12のローカル座標で描き、当たり判定に合わせて拡縮する。
    ctx.scale(this.radius / 12, this.radius / 12);
    ctx.lineJoin = "round";
    ctx.save();
    if (this.isStunned) ctx.globalAlpha *= 0.55;
    const armor = this.hitTimer > 0 && !reducedMotion ? "#fff8e4" : this.color;
    switch (this.type) {
      case "shielder":
        this.drawShielder(ctx, armor, reducedMotion);
        break;
      case "driller":
        this.drawDriller(ctx, armor);
        break;
      case "splitter":
        this.drawSplitter(ctx, armor, reducedMotion);
        break;
      default:
        this.drawScout(ctx, armor);
        break;
    }
    ctx.restore();
    if (this.isStunned) this.drawStun(ctx, reducedMotion);
    ctx.restore();
  }

  // 暗い輪郭を装甲の外側に残し、明るい星や惑星の前でも視認できるようにする。
  fillArmor(ctx, color) {
    ctx.closePath();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#140e24";
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    ctx.fill();
  }

  drawSensor(ctx, color) {
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.strokeStyle = "#241630";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(-1.5, -1.8, 2.3, 1.8);
  }

  // 掃引翼のスカウト。分裂後の小型機にも同じ意匠を使う。
  drawScout(ctx, armor) {
    ctx.rotate(Math.atan2(CORE_CONFIG.y - this.y, CORE_CONFIG.x - this.x) + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(11, 9);
    ctx.lineTo(3, 6);
    ctx.lineTo(0, 9);
    ctx.lineTo(-3, 6);
    ctx.lineTo(-11, 9);
    this.fillArmor(ctx, armor);
    ctx.fillStyle = "#c44822";
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(8, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-8, 6);
    ctx.fill();
    ctx.strokeStyle = "#ffe4aa";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-9, 7);
    ctx.lineTo(0, -11);
    ctx.lineTo(4, -3);
    ctx.stroke();
    this.drawSensor(ctx, "#5bcbff");
  }

  // 六角形の装甲と残耐久に応じて欠ける外周リング。
  drawShielder(ctx, armor, reducedMotion) {
    ctx.save();
    if (!reducedMotion) ctx.rotate(this.spin * 0.3);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
    }
    this.fillArmor(ctx, armor);
    ctx.fillStyle = "#573baa";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(-0.7, -8, 1.4, 5);
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
    this.drawSensor(ctx, "#f6d5ff");
    ctx.beginPath();
    ctx.arc(0, 0, 11.7, -Math.PI / 2, Math.PI * (2 * this.hp / this.maxHp - 0.5));
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#261942";
    ctx.stroke();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = "#d1bdff";
    ctx.stroke();
  }

  // ドリル機の赤い二股の尾と、コアに向く白熱した先端。
  drawDriller(ctx, armor) {
    ctx.rotate(Math.atan2(CORE_CONFIG.y - this.y, CORE_CONFIG.x - this.x));
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-11, -8);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-11, 8);
    this.fillArmor(ctx, armor);
    ctx.fillStyle = "#a4123a";
    ctx.beginPath();
    ctx.moveTo(-8, -5);
    ctx.lineTo(8, 0);
    ctx.lineTo(-8, 5);
    ctx.lineTo(-4, 0);
    ctx.fill();
    ctx.fillStyle = "#fff1c4";
    ctx.fillRect(-3, -1, 15, 2);
  }

  // 分裂機の3つの鉤状ブレード。
  drawSplitter(ctx, armor, reducedMotion) {
    if (!reducedMotion) ctx.rotate(this.spin);
    ctx.beginPath();
    ctx.arc(0, 0, 6.7, 0, Math.PI * 2);
    for (let i = 0; i < 3; i++) {
      ctx.moveTo(5, -2);
      ctx.lineTo(13, -4);
      ctx.lineTo(10, 6);
      ctx.lineTo(9, 1);
      ctx.lineTo(5, 2);
      ctx.closePath();
      ctx.rotate(Math.PI * 2 / 3);
    }
    this.fillArmor(ctx, armor);
    this.drawSensor(ctx, "#ff8ee4");
  }

  drawStun(ctx, reducedMotion) {
    ctx.strokeStyle = "#91faff";
    ctx.lineWidth = 1.5;
    const offset = reducedMotion ? 0 : this.stunTimer * 2;
    for (let i = 0; i < 3; i++) {
      const a = offset + i * (Math.PI * 2 / 3);
      ctx.beginPath();
      ctx.arc(0, 0, 14.5, a, a + 1.5);
      ctx.stroke();
    }
    ctx.fillStyle = "#ddffff";
    ctx.beginPath();
    ctx.moveTo(3, -9);
    ctx.lineTo(-5, 1);
    ctx.lineTo(0, 1);
    ctx.lineTo(-3, 9);
    ctx.lineTo(5, -1);
    ctx.lineTo(0, -1);
    ctx.closePath();
    ctx.strokeStyle = "#0a4367";
    ctx.stroke();
    ctx.fill();
  }
}

class EnemyManager {
  constructor(wave, scaling, events = buildWave(wave)) {
    this.wave = wave;
    this.scaling = scaling;
    this.enemies = [];
    this.boss = null;
    this.elapsed = 0;
    this.spawnEvents = events.sort((a, b) => a.delay - b.delay);
    this.spawnIndex = 0;
  }

  get aliveEnemies() {
    return this.enemies.filter((e) => !e.dead);
  }

  // 出現待ちを含む残数（0になったらウェーブクリア）
  get remainingCount() {
    return this.spawnEvents.length - this.spawnIndex + this.aliveEnemies.length;
  }

  // 分裂機の撃破時などに直接追加する
  addEnemy(enemy) {
    this.enemies.push(enemy);
  }

  update(deltaTime, game) {
    this.elapsed += deltaTime;

    // 出現時刻に達した敵を投入
    while (
      this.spawnIndex < this.spawnEvents.length &&
      this.spawnEvents[this.spawnIndex].delay <= this.elapsed
    ) {
      const ev = this.spawnEvents[this.spawnIndex];
      if (ev.type === "boss") {
        this.boss = new Boss(ev, this.scaling);
        this.addEnemy(this.boss);
      } else {
        const Drone = SPECIAL_ENEMIES[ev.type] ? SpecialEnemy : Enemy;
        this.addEnemy(new Drone(ev.type, ev.x, ev.y, this.wave, this.scaling, game.story));
      }
      this.spawnIndex += 1;
    }

    for (const enemy of this.enemies) {
      if (game.state !== GameState.PLAYING) break;
      if (enemy.dead) continue;
      enemy.prevX = enemy.x;
      enemy.prevY = enemy.y;
      enemy.update(deltaTime, game);
    }
    this.enemies = this.enemies.filter((e) => !e.dead);
  }

  draw(ctx, reducedMotion = false) {
    for (const enemy of this.enemies) {
      if (!enemy.dead && enemy.isOnScreen()) enemy.draw(ctx, reducedMotion);
    }
  }
}
