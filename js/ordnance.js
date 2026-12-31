// 星のきろく2 — 貫通レーザーと三連装の誘導ミサイル
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const LASER_CONFIG = { damage: 4, width: 7, duration: 0.16 };
const MISSILE_CONFIG = { damage: 2, speed: 360, turn: 8, lifetime: 3.2 };

// LUNAの分身はフレームごとに作り直される。座標のコピーではなく本体と左右を記憶する。
function missileTargets(game, x, y) {
  const targets = [];
  if (game.isJammed(x, y)) return targets;
  for (const enemy of game.enemyManager.aliveEnemies) {
    if (enemy.cloaked || !enemy.isOnScreen()) continue;
    for (const body of enemy.isBoss ? enemy.bodies : [enemy]) {
      targets.push({ enemy, twin: body !== enemy, range: distance(x, y, body.x, body.y) });
    }
  }
  return targets.sort((a, b) => a.range - b.range);
}

class GuidedMissile extends Projectile {
  #game;

  constructor(game, x, y, angle, lock, echo) {
    const { speed, damage } = MISSILE_CONFIG;
    super(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, 5, true,
      damage, echo ? "#55ffaf" : "#ffab42", echo);
    this.#game = game;
    this.lock = lock;
    this.age = 0;
    this.trail = [];
  }

  update(dt) {
    this.age += dt;
    if (this.age >= MISSILE_CONFIG.lifetime) {
      this.dead = true;
      return;
    }
    const enemy = this.lock?.enemy;
    if (this.#game.isJammed(this.x, this.y)) {
      this.lock = null;
    } else if (!enemy || enemy.dead || enemy.cloaked || !enemy.isOnScreen() ||
               (this.lock.twin && !enemy.twin)) {
      this.lock = missileTargets(this.#game, this.x, this.y)[0];
    }
    // まず扇状に射出し、その後は現在の敵に向き直る。妨害範囲では慣性飛行。
    if (this.lock && this.age > 0.06) {
      const target = this.lock.twin ? this.lock.enemy.twin : this.lock.enemy;
      const angle = Math.atan2(this.vy, this.vx);
      const diff = Math.atan2(target.y - this.y, target.x - this.x) - angle;
      const delta = Math.atan2(Math.sin(diff), Math.cos(diff));
      // 近距離で標的を旋回し続けないよう、残り距離に合わせて旋回半径を縮める。
      const range = distance(this.x, this.y, target.x, target.y);
      const { speed, turn } = MISSILE_CONFIG;
      const limit = Math.max(turn, 2 * speed / Math.max(range, 1)) * dt;
      const heading = angle + clamp(delta, -limit, limit);
      this.vx = speed * Math.cos(heading);
      this.vy = speed * Math.sin(heading);
    }
    this.trail.push({ x: this.x, y: this.y, age: this.age });
    while (this.trail.length > 32 || this.age - this.trail[0].age > 0.17) this.trail.shift();
    super.update(dt, null);
  }

  draw(ctx, reduced = false) {
    ctx.save();
    ctx.lineCap = "round";
    if (!reduced) {
      ctx.strokeStyle = this.color;
      for (let i = 0; i < this.trail.length; i++) {
        const from = this.trail[i];
        const to = this.trail[i + 1] || this;
        const fade = 1 - (this.age - from.age) / 0.17;
        ctx.globalAlpha = 0.8 * fade;
        ctx.lineWidth = 4 * fade;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.atan2(this.vy, this.vx));
    ctx.lineJoin = "round";
    ctx.fillStyle = this.color;
    ctx.strokeStyle = "#07101f";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(2, 3);
    ctx.lineTo(-3, 3);
    ctx.lineTo(-7, 5);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-7, -5);
    ctx.lineTo(-3, -3);
    ctx.lineTo(2, -3);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = "#fffad9";
    ctx.fillRect(-4, -1.5, 6, 3);
    ctx.fillRect(-11, -1, 5, 2);
    ctx.restore();
  }
}

class Ordnance {
  constructor() {
    this.beams = [];
  }

  laser(game, { x, y, angle }, echo = false) {
    const beam = { x, y, angle, echo, age: 0, width: LASER_CONFIG.width, active: true,
      length: Math.hypot(CANVAS_WIDTH, CANVAS_HEIGHT) };
    this.beams.push(beam);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    // 発射時に一度だけ判定する。双子の両方を貫いても、手前の命中点で一回分。
    for (const enemy of game.enemyManager.aliveEnemies) {
      if (enemy.dead || !enemy.isOnScreen()) continue;
      let entry = Infinity;
      for (const body of enemy.isBoss ? enemy.bodies : [enemy]) {
        if (!beamHits(beam, body)) continue;
        const along = (body.x - x) * dx + (body.y - y) * dy;
        const side = (body.x - x) * dy - (body.y - y) * dx;
        const chord = Math.sqrt(Math.max(0, body.radius ** 2 - side ** 2));
        entry = Math.min(entry, Math.max(0, along - chord));
      }
      if (!Number.isFinite(entry)) continue;
      const source = { x: x + entry * dx, y: y + entry * dy, echo };
      if (enemy.hit(LASER_CONFIG.damage, source)) {
        game.destroyEnemy(enemy);
        if (enemy.isBoss) break;
      } else {
        AudioFX.hitEnemy();
      }
    }
  }

  missiles(game, { x, y, angle }, echo = false) {
    const targets = missileTargets(game, x, y);
    const fan = [0, -0.56, 0.56];
    fan.forEach((offset, i) => {
      const lock = targets.length ? targets[i % targets.length] : null;
      game.projectiles.playerShots.push(new GuidedMissile(game, x, y, angle + offset, lock, echo));
    });
  }

  update(dt) {
    for (const beam of this.beams) beam.age += dt;
    this.beams = this.beams.filter(beam => beam.age < LASER_CONFIG.duration);
  }

  draw(ctx, reduced = false) {
    for (const beam of this.beams) {
      const fade = 1 - beam.age / LASER_CONFIG.duration;
      const color = beam.echo ? "#4dffab" : "#41dfff";
      ctx.save();
      ctx.translate(beam.x, beam.y);
      ctx.rotate(beam.angle);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(beam.length, 0);
      if (!reduced) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 13;
      }
      ctx.globalAlpha = fade * (reduced ? 0.55 : 0.85);
      ctx.strokeStyle = color;
      ctx.lineWidth = beam.width * (0.5 + fade * 0.5);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#f8ffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }
}
