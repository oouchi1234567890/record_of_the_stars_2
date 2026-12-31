// projectile.js — 自機弾・敵弾の管理（自由角度、重力フィールドによる偏向対応）

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

class Projectile {
  constructor(x, y, vx, vy, radius, friendly, damage, color, echo = false) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.friendly = friendly; // true: 自機の弾
    this.damage = damage;
    this.color = color;
    this.echo = echo;
    this.dead = false;
    this.trailLength = 0;
  }

  update(deltaTime, gravityFields) {
    // 敵弾のみ重力フィールドで軌道が曲がる
    if (!this.friendly && gravityFields) {
      for (const field of gravityFields) {
        const dx = this.x - field.x;
        const dy = this.y - field.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 0 && d < GRAVITY_FIELD_CONFIG.radius) {
          const push = GRAVITY_FIELD_CONFIG.strength * (1 - d / GRAVITY_FIELD_CONFIG.radius);
          this.vx += (dx / d) * push * deltaTime;
          this.vy += (dy / d) * push * deltaTime;
        }
      }
    }

    this.prevX = this.x;
    this.prevY = this.y;
    this.x += this.vx * deltaTime;
    this.y += this.vy * deltaTime;
    // 発射点より後ろに尾を出さず、自機弾と敵弾の形を区別する。
    this.trailLength = Math.min(
      this.friendly ? 18 : 8,
      this.trailLength + Math.hypot(this.vx, this.vy) * deltaTime,
    );

    // 画面外まで進んだ弾も、このフレームの命中判定が終わるまで残す。
    const margin = 40;
    this.outside = this.x < -margin || this.x > CANVAS_WIDTH + margin ||
      this.y < -margin || this.y > CANVAS_HEIGHT + margin;
  }

  draw(ctx, reducedMotion = false) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.atan2(this.vy, this.vx));
    const tail = reducedMotion ? Math.min(this.trailLength, this.radius * 2) : this.trailLength;
    const r = this.radius;
    // 軌道が曲がっても進行方向を読めるように、尾を現在の速度に合わせる。
    ctx.beginPath();
    ctx.moveTo(-tail, 0);
    ctx.lineTo(0, -r);
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.strokeStyle = this.echo ? "#023932" : this.friendly ? "#042342" : "#441721";
    ctx.lineWidth = this.friendly ? 1.5 : 2.5;
    ctx.shadowColor = this.echo ? "#37ffad" : this.friendly ? "#00dcff" : "#ff7a1a";
    ctx.shadowBlur = 7;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = this.color;
    ctx.fill();
    // 自機弾は細いプラズマ光、敵弾は白熱した丸い核。
    ctx.fillStyle = this.friendly ? "#f1ffff" : "#fffce0";
    ctx.beginPath();
    if (this.echo) {
      // 複製弾は短い菱形の芯。実弾の長い光条と形でも見分けられる。
      ctx.moveTo(-Math.min(tail, 4), 0);
      ctx.lineTo(0, -1.6);
      ctx.lineTo(2, 0);
      ctx.lineTo(0, 1.6);
    } else if (this.friendly) {
      ctx.moveTo(-tail * 0.78, 0);
      ctx.lineTo(0, -1.4);
      ctx.arc(0, 0, 1.4, -Math.PI / 2, Math.PI / 2);
    } else {
      ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }
}

class ProjectileManager {
  constructor() {
    this.playerShots = [];
    this.enemyShots = [];
  }

  reset() {
    this.playerShots = [];
    this.enemyShots = [];
  }

  // 自機弾。angle はラジアン（0 = 右、-PI/2 = 上）
  firePlayerShot(x, y, angle, speed, echo = false, weapon = Weapon.NORMAL) {
    const cfg = PROJECTILE_CONFIG.player;
    this.playerShots.push(
      new Projectile(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        cfg.radius,
        true,
        cfg.damage,
        echo ? "#4bffab" : weapon === Weapon.BIT ? "#efafff" : "#67e8f9",
        echo
      )
    );
  }

  fireEnemyShot(x, y, targetX, targetY, speed, damage = 1) {
    if (this.enemyShots.length >= PROJECTILE_CONFIG.enemy.maxCount) return false;
    const dir = unitVector(x, y, targetX, targetY);
    this.enemyShots.push(
      new Projectile(
        x,
        y,
        dir.x * speed,
        dir.y * speed,
        PROJECTILE_CONFIG.enemy.radius,
        false,
        damage,
        "#fbbf24"
      )
    );
    return true;
  }

  // 指定座標を中心とした半径内の敵弾を消去し、消した数を返す（EMP用）
  clearEnemyShotsWithin(x, y, radius) {
    let cleared = 0;
    for (const shot of this.enemyShots) {
      if (!shot.dead && distance(shot.x, shot.y, x, y) <= radius) {
        shot.dead = true;
        cleared += 1;
      }
    }
    return cleared;
  }

  update(deltaTime, gravityFields) {
    for (const shot of this.playerShots) shot.update(deltaTime, null);
    for (const shot of this.enemyShots) shot.update(deltaTime, gravityFields);
    this.playerShots = this.playerShots.filter((s) => !s.dead);
    this.enemyShots = this.enemyShots.filter((s) => !s.dead);
  }

  // 敵の登録順ではなく、弾が相手に届いた順で処理する。先に撃破・相殺された
  // 相手との接触は呼び出し側で飛ばし、次の候補に弾を通す。
  impacts(enemies, player, barrier) {
    const hits = [];
    function check(shot, target, kind, body = target) {
      const time = contactTime(shot, body);
      if (time !== Infinity) hits.push({ shot, target, kind, time });
    }
    for (const shot of this.playerShots) {
      for (const enemy of enemies) {
        if (!enemy.isBoss) check(shot, enemy, "enemy");
        else if (enemy.isOnScreen()) {
          for (const body of enemy.bodies) check(shot, enemy, "enemy", body);
        }
      }
      for (const other of this.enemyShots) check(shot, other, "clash");
    }
    const shield = barrier && { x: CORE_CONFIG.x, y: CORE_CONFIG.y, radius: SUPPORT_CONFIG.radius };
    for (const shot of this.enemyShots) {
      if (shield) check(shot, shield, "shield");
      check(shot, player, "player");
      check(shot, CORE_CONFIG, "core");
    }
    return hits.sort((a, b) => a.time - b.time);
  }

  removeSpent() {
    const flying = shot => !shot.dead && !shot.outside;
    this.playerShots = this.playerShots.filter(flying);
    this.enemyShots = this.enemyShots.filter(flying);
  }

  draw(ctx, reducedMotion = false) {
    for (const shot of this.playerShots) shot.draw(ctx, reducedMotion);
    for (const shot of this.enemyShots) shot.draw(ctx, reducedMotion);
  }
}
