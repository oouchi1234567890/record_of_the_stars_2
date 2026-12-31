// player.js — 防衛ドローン（自機）の状態、自由移動、エネルギー、ダッシュ

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

class Player {
  constructor() {
    this.radius = PLAYER_CONFIG.radius;
    this.reset();
  }

  // ゲーム開始時の完全リセット（アップグレードも初期化）
  reset(ship = "shin") {
    this.ship = Object.hasOwn(SHIP_TYPES, ship) ? ship : "shin";
    const spec = SHIP_TYPES[this.ship];
    this.speed = PLAYER_CONFIG.speed * spec.speed;
    this.lastDelay = 0;
    this.bitTime = 0;
    this.bitCooldown = 0;
    this.x = CORE_CONFIG.x;
    this.y = CORE_CONFIG.y + 120;
    this.prevX = this.x;
    this.prevY = this.y;
    this.lives = PLAYER_CONFIG.initialLives;
    this.lastFireTime = -Infinity;
    this.invincibleTimer = 0;
    this.flightTime = 0;
    this.thrust = 0;
    this.shotGlow = 0;
    this.wake = [];
    this.facing = { x: 0, y: -1 };
    this.weapon = Weapon.NORMAL;

    // エネルギー
    this.energyMax = spec.energy;
    this.energy = this.energyMax;
    this.energyRegen = ENERGY_CONFIG.regenPerSec;

    // ダッシュ
    this.dashTimer = 0;
    this.dashDir = { x: 0, y: -1 };
    this.dashCost = ENERGY_CONFIG.costs.dash;

    // アップグレードで変化するステータス
    this.bulletSpeedMult = 1.0;
    this.fireInterval = PLAYER_CONFIG.fireInterval / spec.rate;
  }

  get isInvincible() {
    return this.invincibleTimer > 0;
  }

  get isDashing() {
    return this.dashTimer > 0;
  }

  spendEnergy(cost) {
    if (this.energy < cost) return false;
    this.energy -= cost;
    return true;
  }

  canFire(now) {
    return now - this.lastFireTime >= this.lastDelay;
  }

  // 機首の発射口
  getNosePosition() {
    return {
      x: this.x + this.facing.x * this.radius,
      y: this.y + this.facing.y * this.radius,
    };
  }

  flashShot() {
    this.shotGlow = 1;
  }

  startDash() {
    if (this.isDashing) return false;
    if (!this.spendEnergy(this.dashCost)) return false;
    this.dashTimer = DASH_CONFIG.duration;
    this.dashDir = { x: this.facing.x, y: this.facing.y };
    this.wake = [{ x: this.x, y: this.y, time: this.flightTime }];
    this.invincibleTimer = Math.max(
      this.invincibleTimer,
      DASH_CONFIG.invincibleDuration,
    );
    return true;
  }

  hit() {
    if (this.isInvincible) return false;
    this.lives -= 1;
    this.invincibleTimer = PLAYER_CONFIG.invincibleDuration;
    return true;
  }

  // 画面端とコアの内側をタップした場合は、到達できる位置に補正する。
  destination(x, y) {
    const r = CORE_CONFIG.radius + this.radius;
    if (distance(x, y, CORE_CONFIG.x, CORE_CONFIG.y) < r) {
      if (x === CORE_CONFIG.x && y === CORE_CONFIG.y) {
        x = this.x;
        y = this.y;
      }
      const dir = unitVector(CORE_CONFIG.x, CORE_CONFIG.y, x, y);
      return { x: CORE_CONFIG.x + dir.x * r, y: CORE_CONFIG.y + dir.y * r };
    }
    return {
      x: clamp(x, this.radius, CANVAS_WIDTH - this.radius),
      y: clamp(y, this.radius, CANVAS_HEIGHT - this.radius),
    };
  }

  // コアの反対側を指定したとき、進路が塞がっている間だけ近い側の接線に沿う。
  courseTo(target) {
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const cx = CORE_CONFIG.x - this.x;
    const cy = CORE_CONFIG.y - this.y;
    const length = Math.hypot(dx, dy);
    const r = CORE_CONFIG.radius + this.radius;
    const along = dx * cx + dy * cy;
    const cross = cx * dy - cy * dx;
    if (along > 0 && along < length * length && Math.abs(cross) < r * length) {
      const radiusSq = cx * cx + cy * cy;
      const tangent = Math.sqrt(Math.max(0, radiusSq - r * r));
      const side = cross < 0 ? -r : r;
      return { x: (cx * tangent - cy * side) / radiusSq, y: (cy * tangent + cx * side) / radiusSq };
    }
    return unitVector(this.x, this.y, target.x, target.y);
  }

  // input: { up, down, left, right, stick, target }
  update(deltaTime, input, gravity = null) {
    this.prevX = this.x;
    this.prevY = this.y;
    // 移動方向の決定（ダッシュ中はダッシュ方向を優先）
    let travel = this.speed * deltaTime;
    let mx = 0;
    let my = 0;
    if (input.left) mx -= 1;
    if (input.right) mx += 1;
    if (input.up) my -= 1;
    if (input.down) my += 1;
    if (!mx && !my && input.stick) {
      mx = input.stick.x;
      my = input.stick.y;
    }

    if (mx !== 0 || my !== 0) {
      input.target = null;
      const len = Math.hypot(mx, my);
      mx /= len;
      my /= len;
    } else if (input.target && !this.isDashing) {
      const target = input.target;
      const remaining = distance(this.x, this.y, target.x, target.y);
      if (remaining <= travel) {
        travel = remaining;
        input.target = null;
      }
      const dir = this.courseTo(target);
      mx = dir.x;
      my = dir.y;
    }
    if (mx || my) this.facing = { x: mx, y: my };

    const dashing = this.isDashing;
    if (dashing) {
      this.dashTimer -= deltaTime;
      const dashSpeed = this.speed * DASH_CONFIG.speedMultiplier;
      this.x += this.dashDir.x * dashSpeed * deltaTime;
      this.y += this.dashDir.y * dashSpeed * deltaTime;
    } else {
      this.x += mx * travel;
      this.y += my * travel;
      if (gravity) {
        const dir = unitVector(this.x, this.y, gravity.x, gravity.y);
        this.x += dir.x * gravity.force * deltaTime;
        this.y += dir.y * gravity.force * deltaTime;
      }
    }

    // 画面内に収める
    this.x = clamp(this.x, this.radius, CANVAS_WIDTH - this.radius);
    this.y = clamp(this.y, this.radius, CANVAS_HEIGHT - this.radius);

    // 防衛コアと重ならないように押し出す
    const coreDist = distance(this.x, this.y, CORE_CONFIG.x, CORE_CONFIG.y);
    const minDist = CORE_CONFIG.radius + this.radius;
    if (coreDist < minDist) {
      const dir = unitVector(CORE_CONFIG.x, CORE_CONFIG.y, this.x, this.y);
      this.x = CORE_CONFIG.x + dir.x * minDist;
      this.y = CORE_CONFIG.y + dir.y * minDist;
    }

    // エネルギー自動回復
    this.energy = Math.min(
      this.energyMax,
      this.energy + this.energyRegen * deltaTime,
    );

    this.invincibleTimer = Math.max(0, this.invincibleTimer - deltaTime);
    this.flightTime += deltaTime;
    this.shotGlow = Math.max(0, this.shotGlow - deltaTime / 0.075);
    const power = dashing ? 2 : (mx || my) ? 1 : 0;
    this.thrust += (power - this.thrust) * (1 - Math.exp(-deltaTime * 24));

    // 画面端・コアで補正された後の座標を残し、実際の移動経路に沿わせる。
    if (dashing) {
      this.wake.push({ x: this.x, y: this.y, time: this.flightTime });
    }
    while (this.wake.length && (this.wake.length > 32 || this.flightTime - this.wake[0].time > 0.14)) {
      this.wake.shift();
    }
  }

  drawWake(ctx) {
    const dir = this.dashDir;
    ctx.save();
    ctx.lineCap = "round";
    for (let i = 1; i < this.wake.length; i++) {
      const a = this.wake[i - 1];
      const b = this.wake[i];
      const fade = 1 - (this.flightTime - b.time) / 0.14;
      ctx.beginPath();
      for (const side of [-5, 5]) {
        ctx.moveTo(a.x - dir.y * side, a.y + dir.x * side);
        ctx.lineTo(b.x - dir.y * side, b.y + dir.x * side);
      }
      ctx.globalAlpha = 0.32 * fade;
      ctx.strokeStyle = SHIP_TYPES[this.ship].color;
      ctx.lineWidth = 7 * fade;
      ctx.stroke();
      ctx.globalAlpha = 0.86 * fade;
      ctx.strokeStyle = "#f1ffff";
      ctx.lineWidth = 2 * fade;
      ctx.stroke();
    }
    ctx.restore();
  }

  draw(ctx, reducedMotion = false) {
    if (!reducedMotion && this.wake.length > 1) this.drawWake(ctx);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.atan2(this.facing.y, this.facing.x) + Math.PI / 2);
    ctx.lineJoin = "round";

    // 無敵中も機体は常に表示。薄い防護膜で状態を示す。
    if (this.isInvincible) {
      const pulse = reducedMotion ? 0 : Math.sin(this.flightTime * 12);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 4 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = "#7befff24";
      ctx.fill();
      ctx.strokeStyle = "#aeffffcc";
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    drawShip(ctx, this.ship, {
      thrust: this.thrust, time: this.flightTime, reduced: reducedMotion, flash: this.shotGlow,
    });
    ctx.restore();
  }
}
