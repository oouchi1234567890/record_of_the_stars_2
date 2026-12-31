// 星のきろく2 — 各航路の大型兵器。予告・攻撃・弱点露出を戦闘時計で進める。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const BOSS_TYPES = {
  gatekeeper: { name: "GATEKEEPER", radius: 58, hp: 88, color: "#ffab50", attacks: ["sweep"] },
  luna:       { name: "LUNA", radius: 58, hp: 110, color: "#83c5ff", attacks: ["twins"] },
  ignis:      { name: "IGNIS", radius: 54, hp: 148, color: "#ff6649", attacks: ["rush", "heat"] },
  graviton:   { name: "GRAVITON", radius: 63, hp: 194, color: "#c599ff", attacks: ["pull"] },
  orbital:    { name: "ORBITAL", radius: 74, hp: 238, color: "#ffda75", attacks: ["ring"] },
  zero:       { name: "ARCHIVE ZERO", radius: 68, hp: 316, color: "#bcc9ff", attacks: ["trace", "sweep", "ring"] },
};

const ATTACK_SECONDS = { sweep: 1.7, twins: 1.4, rush: 0.92, heat: 0.65, pull: 2.8, ring: 3.8, trace: 1.5 };

class Boss {
  #game;

  constructor(event, scaling) {
    this.isBoss = true;
    this.type = "boss";
    this.id = event.bossId;
    const spec = BOSS_TYPES[this.id];
    this.name = spec.name;
    this.radius = spec.radius;
    this.color = spec.color;
    this.maxHp = this.hp = Math.round(spec.hp * scaling.hpScale);
    this.score = spec.hp * 20;
    this.speed = scaling.speedScale;
    this.dead = false;
    this.x = this.id === "ignis" ? 162 : event.x;
    this.y = event.y;
    this.angle = Math.PI / 2;
    this.hitTimer = this.age = this.cycle = 0;
    this.twin = null;
    this.weakHit = 0;
    this.beams = [];
    this.rings = [];
    this.setMode("intro", 2.4);
    AudioFX.bossAlert();
  }

  get phase() { return this.hp * 2 <= this.maxHp ? 2 : 1; }
  get exposed() { return this.mode === "open"; }
  get bodies() { return this.twin ? [this, this.twin] : [this]; }
  get progress() { return 1 - this.timer / this.duration; }
  get gravity() {
    if (this.mode !== "attack" || this.attack !== "pull") return null;
    return { x: this.x, y: this.y, force: this.enraged ? 135 : 94 };
  }
  isOnScreen() { return !this.dead && this.mode !== "intro"; }

  // 装甲の構造や攻撃に応じた弱点。露出中の倍率とは重ねない。
  weakPoint(source) {
    if (!source) return false;
    // 突進中も弾と同じ時点の位置を基準に、背面への命中を判定する。
    const center = source.impactTime === undefined ? this : positionAt(this, source.impactTime);
    const angle = Math.atan2(source.y - center.y, source.x - center.x);
    switch (this.id) {
      case "gatekeeper":
        return source.emp;
      case "luna": {
        if (!this.twin) return false;
        const side = source.x < CANVAS_WIDTH / 2;
        const crossfire = this.lastSide !== side && this.age - this.lastHit < 1;
        this.lastSide = side;
        this.lastHit = this.age;
        return crossfire;
      }
      case "ignis":
        return Math.cos(angle - this.angle) < -0.5;
      case "graviton":
        // レーザーとEMPは次のボス更新より先に命中する。展開直後の場も有効。
        return !!(this.gravity && this.#game?.gravityField);
      case "orbital":
        return this.attack === "ring" && Math.cos(angle - this.gap) >= Math.cos(this.halfGap);
      case "zero":
        return source.echo;
    }
  }

  hit(damage, source) {
    if (!this.isOnScreen() || this.mode === "shift") return false;
    const previous = this.phase;
    const bonus = this.exposed || this.weakPoint(source);
    this.hp = Math.max(0, this.hp - damage * (bonus ? 2 : 1));
    this.hitTimer = 0.09;
    if (bonus) this.weakHit = 0.18;

    if (previous === 1 && this.phase === 2 && this.hp > 0) {
      // 装甲の切り替えで旧パターンを打ち切り、新しい攻撃も必ず予告から始める。
      this.beams.length = this.rings.length = 0;
      this.setMode("shift", 0.85);
      this.splitDistance = CANVAS_WIDTH / 2 - this.x;
      AudioFX.bossFire();
    }
    return this.hp === 0;
  }

  setMode(mode, seconds) {
    this.mode = mode;
    this.timer = this.duration = seconds;
  }

  // 予告後に照準や本数を変更しない。HPが半分を切ったら次の予告から強化する。
  prepare(game) {
    const { attacks } = BOSS_TYPES[this.id];
    this.attack = attacks[this.cycle % attacks.length];
    this.enraged = this.phase === 2;
    this.direction = this.cycle % 2 ? -1 : 1;
    this.cycle++;
    this.setMode("aim", (this.enraged ? 1.35 : 1.7) / this.speed);
    this.origin = { x: this.x, y: this.y };
    this.target = { x: game.player.x, y: game.player.y };
    this.aim = Math.atan2(this.target.y - this.y, this.target.x - this.x);
    this.angle = this.aim;
    this.volley = 0;
    switch (this.attack) {
      case "rush":
        this.destination = {
          x: this.x < CANVAS_WIDTH / 2 ? CANVAS_WIDTH - 162 : 162,
          y: clamp(this.target.y, 100, CANVAS_HEIGHT - 100),
        };
        this.angle = Math.atan2(this.destination.y - this.y, this.destination.x - this.x);
        break;
      case "ring":
        this.gap = this.aim + this.direction * 0.52;
        this.halfGap = this.enraged ? 0.34 : 0.46;
        break;
      case "trace": {
        // 記憶庫はプレイヤー自身の航跡を読み、現在地と過去の位置を順に狙う。
        const history = game.echo.frames;
        this.marks = [this.target];
        for (const seconds of [1, 2, 3, 4].slice(0, this.enraged ? 4 : 2)) {
          const past = history.find(f => f.time >= game.echo.time - seconds) || history[0];
          const angle = Math.atan2(past.y - this.y, past.x - this.x);
          this.marks.push({ x: past.x, y: past.y, angle });
        }
        break;
      }
    }
  }

  // 大型機の砲撃は重力場・弾の相殺・EMPで防げる。主砲レーザーとは別に処理。
  fireAt(game, source, angle, damage = 1) {
    return game.projectiles.fireEnemyShot(source.x, source.y,
      source.x + Math.cos(angle), source.y + Math.sin(angle), 155 * this.speed, damage);
  }

  startAttack(game) {
    this.#game = game;
    this.setMode("attack", ATTACK_SECONDS[this.attack] / this.speed);
    AudioFX.bossFire();
    const coreAngle = Math.atan2(CORE_CONFIG.y - this.y, CORE_CONFIG.x - this.x);
    this.fireAt(game, this, coreAngle, 4);
    if (this.attack === "twins") {
      for (const body of this.bodies) {
        const angle = Math.atan2(this.target.y - body.y, this.target.x - body.x);
        for (const offset of [-0.36, -0.18, 0, 0.18, 0.36]) this.fireAt(game, body, angle + offset);
      }
    } else if (this.attack === "ring") {
      const count = this.enraged ? 8 : 5;
      for (let i = 0; i < count; i++) {
        this.fireAt(game, this, this.gap + 0.8 + i * (2 * Math.PI - 1.6) / (count - 1));
      }
    }
    if (this.id === "zero" && this.enraged && !this.mirrorCalled) {
      this.mirrorCalled = true;
      const manager = game.enemyManager;
      manager.addEnemy(new SpecialEnemy("mirror", CANVAS_WIDTH - 35, 148, manager.wave, manager.scaling));
    }
  }

  update(dt, game) {
    this.age += dt;
    this.weakHit = Math.max(0, this.weakHit - dt);
    this.hitTimer = Math.max(0, this.hitTimer - dt);
    this.timer = Math.max(0, this.timer - dt);
    if (this.timer === 0) {
      if (this.mode === "intro" || this.mode === "shift" || this.exposed) this.prepare(game);
      else if (this.mode === "aim") this.startAttack(game);
      else {
        if (this.attack === "rush") Object.assign(this, this.destination);
        this.setMode("open", this.id === "ignis" ? 2 : 2.45);
      }
    }

    this.beams.length = this.rings.length = 0;
    if (this.mode === "intro") return;
    if (this.mode === "shift") {
      if (this.twin) this.moveTwins();
      return;
    }
    if (this.attack === "twins") this.moveTwins();
    if (this.exposed) {
      // 次の射点へ移る間は動力核の装甲が開く。
      if (this.id !== "ignis" && this.id !== "luna") {
        const offset = 0.5 - 0.5 * Math.cos(Math.PI * this.progress);
        const target = CANVAS_WIDTH / 2 + this.direction * 130;
        this.x = this.origin.x + (target - this.origin.x) * offset;
      }
      return;
    }

    const live = this.mode === "attack";
    const p = live ? this.progress : 0;
    switch (this.attack) {
      case "sweep":
        this.angle = this.aim + this.direction * (p - 0.5) * 1.25;
        this.beam(this, this.angle, 13, live);
        if (this.enraged) this.beam(this, this.angle - this.direction * 0.5, 10, live);
        break;
      case "twins":
        for (const body of this.bodies) {
          const a = Math.atan2(this.target.y - body.y, this.target.x - body.x);
          if (!live || (this.enraged && p < 0.48)) this.beam(body, a, 10, live);
        }
        break;
      case "rush":
        if (live) {
          this.x = this.origin.x + (this.destination.x - this.origin.x) * p;
          this.y = this.origin.y + (this.destination.y - this.origin.y) * p;
          if (this.enraged && this.volley < 4 && p >= this.volley / 4) {
            this.volley++;
            for (const side of [-1, 1]) this.fireAt(game, this, this.angle + side * Math.PI / 2);
          }
        }
        break;
      case "heat":
        this.beam(this, this.aim, 58, live);
        if (this.enraged) {
          for (const side of [-1, 1]) this.beam(this, this.aim + side * 0.52, 24, live);
        }
        break;
      case "pull":
        if (live) this.pullShots(dt, game, p);
        break;
      case "ring":
        this.updateRings(p, live, game);
        break;
      case "trace":
        this.marks.forEach((mark, i) => {
          const start = i / this.marks.length;
          if (!live || p < start + 0.22) {
            this.beam(this, mark.angle ?? this.aim, this.enraged ? 30 : 20, live && p >= start);
          }
        });
        break;
    }
    if (this.beams.some(beam => beamHits(beam, game.player))) game.hitPlayer();
  }

  beam(body, angle, width, active) {
    this.beams.push({ x: body.x, y: body.y, angle, width, length: 1120, active });
  }

  moveTwins() {
    const separation = this.mode === "shift" ? (1 - this.progress) * this.splitDistance / 212
      : this.exposed ? Math.max(0, 1 - this.progress * 3)
      : this.mode === "aim" ? Math.min(1, this.progress * 2) : 1;
    const shift = 212 * separation;
    this.radius = BOSS_TYPES.luna.radius - 18 * separation;
    this.x = CANVAS_WIDTH / 2 - shift;
    this.twin = shift > 0 ? {
      prevX: this.twin?.x ?? CANVAS_WIDTH / 2,
      x: CANVAS_WIDTH / 2 + shift, y: this.y, radius: this.radius,
    } : null;
  }

  pullShots(dt, game, p) {
    // 引力は自機と両陣営の弾に作用する。自機の移動はPlayer.updateで境界補正前に適用。
    const projectiles = game.projectiles;
    if (this.volley < (this.enraged ? 3 : 2) && p >= 0.35 * this.volley) {
      this.volley++;
      const count = this.enraged ? 9 : 6;
      for (let i = 0; i < count; i++) this.fireAt(game, this, this.aim + i * 2 * Math.PI / count);
    }
    for (const group of [projectiles.playerShots, projectiles.enemyShots]) {
      for (const shot of group) {
        const dir = unitVector(shot.x, shot.y, this.x, this.y);
        const force = shot.friendly ? 260 : 100;
        shot.vx += dir.x * force * dt;
        shot.vy += dir.y * force * dt;
      }
    }
  }

  updateRings(p, live, game) {
    if (!live) return;
    for (let i = 0; i < (this.enraged ? 2 : 1); i++) {
      const radius = this.radius + (p - 0.24 * i) * 740;
      if (radius < this.radius) continue;
      const gap = this.gap - i * this.direction * 0.82;
      this.rings.push({ radius, gap });
      const dx = game.player.x - this.x;
      const dy = game.player.y - this.y;
      const offset = Math.atan2(dy, dx) - gap;
      if (Math.abs(Math.hypot(dx, dy) - radius) <= game.player.radius + 5 &&
          Math.cos(offset) < Math.cos(this.halfGap)) game.hitPlayer();
    }
  }

  draw(ctx, reduced) {
    drawBossEffects(ctx, this, reduced);
    BattleArt.boss(ctx, this, reduced);
  }
}
