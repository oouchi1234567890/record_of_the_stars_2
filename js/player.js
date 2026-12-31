// player.js — 防衛ドローン（自機）の状態、自由移動、エネルギー、ダッシュ

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

class Player {
  constructor() {
    this.radius = PLAYER_CONFIG.radius;
    this.reset();
  }

  // ゲーム開始時の完全リセット（アップグレードも初期化）
  reset() {
    this.x = CORE_CONFIG.x;
    this.y = CORE_CONFIG.y + 120;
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
    this.energyMax = ENERGY_CONFIG.max;
    this.energy = this.energyMax;
    this.energyRegen = ENERGY_CONFIG.regenPerSec;

    // ダッシュ
    this.dashTimer = 0;
    this.dashDir = { x: 0, y: -1 };
    this.dashCost = ENERGY_CONFIG.costs.dash;

    // アップグレードで変化するステータス
    this.bulletSpeedMult = 1.0;
    this.fireInterval = PLAYER_CONFIG.fireInterval;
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
    return now - this.lastFireTime >= this.fireInterval;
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

  // input: { up, down, left, right }
  update(deltaTime, input, gravity = null) {
    // 移動方向の決定（ダッシュ中はダッシュ方向を優先）
    let mx = 0;
    let my = 0;
    if (input.left) mx -= 1;
    if (input.right) mx += 1;
    if (input.up) my -= 1;
    if (input.down) my += 1;

    if (mx !== 0 || my !== 0) {
      const len = Math.sqrt(mx * mx + my * my);
      mx /= len;
      my /= len;
      this.facing = { x: mx, y: my };
    }

    const dashing = this.isDashing;
    if (dashing) {
      this.dashTimer -= deltaTime;
      const dashSpeed = PLAYER_CONFIG.speed * DASH_CONFIG.speedMultiplier;
      this.x += this.dashDir.x * dashSpeed * deltaTime;
      this.y += this.dashDir.y * dashSpeed * deltaTime;
    } else {
      this.x += mx * PLAYER_CONFIG.speed * deltaTime;
      this.y += my * PLAYER_CONFIG.speed * deltaTime;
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
      ctx.strokeStyle = "#008dff";
      ctx.lineWidth = 7 * fade;
      ctx.stroke();
      ctx.globalAlpha = 0.86 * fade;
      ctx.strokeStyle = "#74faff";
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

    // 双発エンジンの噴射と左右対称の後退翼
    const flicker = reducedMotion ? 1 : 1 + 0.09 * Math.sin(this.flightTime * 38);
    const length = (4 + this.thrust * (reducedMotion ? 3 : 7)) * flicker;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.shadowColor = "#1accff";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(2.8, 8);
      ctx.lineTo(5, 8 + length);
      ctx.lineTo(7.2, 8);
      ctx.fillStyle = "#13dfff";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(3.6, 8);
      ctx.lineTo(5, 8 + length * 0.57);
      ctx.lineTo(6.4, 8);
      ctx.fillStyle = "#f1ffff";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(2, -6);
      ctx.lineTo(11.5, 4);
      ctx.lineTo(12, 9);
      ctx.lineTo(7, 7);
      ctx.lineTo(7, 9);
      ctx.lineTo(3, 9);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.strokeStyle = "#052445";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#21dbff";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2, -6);
      ctx.lineTo(11.5, 4);
      ctx.lineTo(5, 1.5);
      ctx.fillStyle = "#eafeff";
      ctx.fill();
      ctx.fillStyle = "#106598";
      ctx.fillRect(3, 3, 4, 5);
      ctx.fillStyle = "#aaffff";
      ctx.fillRect(3.2, 8, 3.6, 1);
      ctx.fillStyle = "#ffe4a2";
      ctx.fillRect(9, 4.5, 2.5, 1.6);
      ctx.restore();
    }

    // 白い機首と紺のキャノピー
    ctx.beginPath();
    ctx.moveTo(0, -this.radius);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#159fd6";
    ctx.stroke();
    ctx.fillStyle = "#f5ffff";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -1.5, 2.15, 4.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#05254c";
    ctx.fill();
    ctx.fillStyle = "#78f6ff";
    ctx.fillRect(-1.25, -3, 1.4, 3);

    if (this.shotGlow > 0 && !reducedMotion) {
      ctx.globalAlpha = this.shotGlow;
      ctx.fillStyle = "#eeffff";
      ctx.shadowColor = "#45f5ff";
      ctx.shadowBlur = 7;
      ctx.beginPath();
      ctx.ellipse(0, -this.radius, 5, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
