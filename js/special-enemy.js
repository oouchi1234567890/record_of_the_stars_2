// 星のきろく2 — 記憶庫の特殊ドローン
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const SPECIAL_ENEMIES = {
  sniper:   { radius: 14, hp: 2, speed: 68, score: 230, coreDamage: 6, color: "#ff547c" },
  repairer: { radius: 14, hp: 2, speed: 55, score: 240, coreDamage: 5, color: "#b5ef73" },
  stealth:  { radius: 13, hp: 2, speed: 84, score: 220, coreDamage: 7, color: "#9baeff" },
  carrier:  { radius: 20, hp: 5, speed: 41, score: 350, coreDamage: 9, color: "#ffc05c" },
  jammer:   { radius: 15, hp: 3, speed: 59, score: 270, coreDamage: 6, color: "#ff79dd" },
  mirror:   { radius: 14, hp: 3, speed: 82, score: 290, coreDamage: 7, color: "#74bbff" },
};
Object.assign(ENEMY_CONFIG, SPECIAL_ENEMIES);

class SpecialEnemy extends Enemy {
  constructor(type, x, y, wave, scaling, story = false) {
    super(type, x, y, wave, scaling);
    this.activeTime = 0;
    this.nextAction = 0.55;
    this.beam = null;
    this.repairTarget = null;
    this.miniCapacity = story ? 2 : 3;
    this.launched = 0;
    this.jamRadius = 180;
    this.lastPilot = null;
  }

  get cloaked() {
    const t = this.activeTime % 2.6;
    return this.type === "stealth" && !this.isStunned && t >= 0.5 && t < 1.6 &&
      distance(this.x, this.y, CORE_CONFIG.x, CORE_CONFIG.y) > 105;
  }

  get jamming() {
    const t = this.activeTime % 2.8;
    return this.type === "jammer" && !this.isStunned && t >= 0.6 && t < 1.8;
  }

  stun(duration) {
    super.stun(duration);
    // 予告線を消したまま解除直後に撃たない。模倣も解除後の位置を起点にする。
    this.beam = null;
    this.lastPilot = null;
    this.repairTarget = null;
  }

  update(dt, game) {
    // 画面内に機体全体が入るまでは予告・特殊能力を開始しない。
    if (this.isStunned || this.x < this.radius || this.y < this.radius ||
        this.x > CANVAS_WIDTH - this.radius || this.y > CANVAS_HEIGHT - this.radius) {
      super.update(dt, game);
      return;
    }
    this.activeTime += dt;
    switch (this.type) {
      case "sniper":
        this.snipe(game);
        break;
      case "repairer":
        this.repair(game.enemyManager);
        break;
      case "carrier":
        this.launch(game.enemyManager);
        break;
      case "mirror":
        this.imitate(game.player);
        break;
    }

    // 照準固定中と模倣中だけ直進を止める。接触・被弾処理は通常機と共通。
    const speed = this.speed;
    if (this.beam || this.lastPilot) this.speed = 0;
    super.update(dt, game);
    this.speed = speed;
  }

  snipe(game) {
    if (this.activeTime >= this.nextAction) {
      const angle = Math.atan2(game.player.y - this.y, game.player.x - this.x);
      this.beam = { x: this.x, y: this.y, angle, length: 1120, width: 10, active: false };
      this.fireAt = this.activeTime + 1.15;
      this.nextAction = Infinity; // 一機につき一射
    }
    if (!this.beam || this.activeTime < this.fireAt) return;
    if (this.activeTime >= this.fireAt + 0.22) {
      this.beam = null;
      return;
    }
    if (!this.beam.active) AudioFX.enemyShoot();
    this.beam.active = true;
    if (beamHits(this.beam, game.player)) game.hitPlayer();
  }

  repair(manager) {
    if (this.activeTime < this.nextAction) return;
    let nearest = null;
    let range = 155;
    for (const other of manager.enemies) {
      if (other === this || other.dead || other.isBoss || other.hp >= other.maxHp) continue;
      const d = distance(this.x, this.y, other.x, other.y);
      if (d < range) {
        nearest = other;
        range = d;
      }
    }
    if (!nearest) return;
    nearest.hp = Math.min(nearest.maxHp, nearest.hp + 1);
    this.repairTarget = nearest;
    this.nextAction = this.activeTime + 1.4;
  }

  launch(manager) {
    if (this.launched >= this.miniCapacity || this.activeTime < this.nextAction ||
        distance(this.x, this.y, CORE_CONFIG.x, CORE_CONFIG.y) < 95) return;
    const dir = unitVector(this.x, this.y, CORE_CONFIG.x, CORE_CONFIG.y);
    const side = this.launched % 2 === 0 ? 23 : -23;
    manager.addEnemy(new Enemy("mini", this.x - dir.y * side, this.y + dir.x * side,
      manager.wave, manager.scaling));
    this.launched++;
    this.nextAction = this.activeTime + 1.25;
  }

  imitate(player) {
    if (this.activeTime < 0.45 || this.activeTime >= 3.25) {
      this.lastPilot = null;
      return;
    }
    if (this.lastPilot) {
      this.x = clamp(this.x - (player.x - this.lastPilot.x), this.radius, CANVAS_WIDTH - this.radius);
      this.y = clamp(this.y + (player.y - this.lastPilot.y), this.radius, CANVAS_HEIGHT - this.radius);
    }
    this.lastPilot = {
      x: player.x, y: player.y,
      angle: Math.atan2(player.facing.y, -player.facing.x),
    };
  }

  drawEffects(ctx, reduced) {
    if (this.beam) drawLaser(ctx, this.beam, reduced);
    ctx.save();
    ctx.translate(this.x, this.y);
    const target = this.repairTarget;
    if (target && !target.dead && this.nextAction - this.activeTime > 1.1) {
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dx, dy);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = this.color;
      ctx.fillRect(dx - 5, dy - target.radius - 9, 10, 3);
      ctx.fillRect(dx - 1.5, dy - target.radius - 12.5, 3, 10);
    }
    if (this.jamming) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, this.jamRadius, 0, Math.PI * 2);
      ctx.fillStyle = "#ff46bd10";
      ctx.fill();
      ctx.strokeStyle = "#ff79ddbc";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([9, 6]);
      if (!reduced) ctx.lineDashOffset = -this.activeTime * 25;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  drawModel(ctx, reduced = false) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.radius / 12, this.radius / 12);
    ctx.lineJoin = "round";
    ctx.save();
    if (this.isStunned) ctx.globalAlpha *= 0.55;
    const armor = this.hitTimer > 0 && !reduced ? "#fff8e4" : this.color;
    const heading = Math.atan2(CORE_CONFIG.y - this.y, CORE_CONFIG.x - this.x);
    switch (this.type) {
      case "sniper":
        // 二本のレールの間からレーザーを発射する。
        ctx.rotate(this.beam?.angle ?? heading);
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        for (const [x, y] of [[-5,-8],[12,-5],[12,-2],[4,-2],[4,2],[12,2],[12,5],[-5,8]]) {
          ctx.lineTo(x, y);
        }
        this.fillArmor(ctx, armor);
        ctx.fillStyle = "#ffe4cb";
        ctx.fillRect(4, -5, 7, 1);
        ctx.fillRect(4, 4, 7, 1);
        this.drawSensor(ctx, this.beam ? "#fff786" : "#a81447");
        break;
      case "repairer":
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          ctx.lineTo(-4, -11);
          ctx.lineTo(4, -11);
          ctx.lineTo(4, -4);
          ctx.rotate(Math.PI / 2);
        }
        this.fillArmor(ctx, armor);
        ctx.fillStyle = "#3e6732";
        ctx.fillRect(-2, -9, 4, 18);
        ctx.fillRect(-9, -2, 18, 4);
        this.drawSensor(ctx, "#eaff8c");
        break;
      case "stealth":
        ctx.rotate(heading);
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-8, -11);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-8, 11);
        if (this.cloaked) {
          ctx.closePath();
          ctx.strokeStyle = this.hitTimer > 0 && !reduced ? "#ffffff" : "#acbaff9c";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
        } else {
          this.fillArmor(ctx, armor);
          this.drawSensor(ctx, "#ff87df");
        }
        break;
      case "carrier":
        ctx.rotate(heading);
        ctx.beginPath();
        ctx.roundRect(-10, -8, 20, 16, 4);
        this.fillArmor(ctx, armor);
        ctx.fillStyle = "#6a361c";
        ctx.fillRect(-8, -5.5, 16, 11);
        for (let i = 0; i < this.miniCapacity; i++) {
          ctx.fillStyle = i < this.launched ? "#874e2e" : "#ffe5a1";
          ctx.fillRect(-2 * this.miniCapacity + i * 4, -4, 2.5, 8);
        }
        ctx.translate(8, 0);
        this.drawSensor(ctx, "#ff5f46");
        break;
      case "jammer":
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        this.fillArmor(ctx, armor);
        this.drawSensor(ctx, "#ffdd81");
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 10.5, -1, 1);
          ctx.strokeStyle = this.jamming ? "#ffcfef" : armor;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.rotate(Math.PI);
        }
        break;
      case "mirror":
        ctx.rotate(this.lastPilot?.angle ?? heading);
        ctx.beginPath();
        ctx.moveTo(12, 0);
        for (const [x, y] of [[5,-2],[-3,-11],[-9,-11],[-6,-5],[-9,0],[-6,5],[-9,11],[-3,11],[5,2]]) {
          ctx.lineTo(x, y);
        }
        this.fillArmor(ctx, armor);
        ctx.fillStyle = "#233c77";
        ctx.fillRect(-5, -5, 2, 10);
        ctx.fillStyle = "#ff8798";
        ctx.fillRect(-9, -9, 4, 2);
        ctx.fillRect(-9, 7, 4, 2);
        this.drawSensor(ctx, "#ff325b");
        break;
    }
    ctx.restore();
    if (this.isStunned) this.drawStun(ctx, reduced);
    ctx.restore();
  }
}
