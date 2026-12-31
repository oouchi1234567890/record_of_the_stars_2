// 星のきろく2 — 戦闘の描画。時刻・演出はプレイ中の経過時間だけで進める。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

class BattleView {
  constructor() {
    this.time = 0;
    this.reduced = false;
    this.bursts = [];
    this.pulses = [];
    this.coreHit = 0;
    this.pilotHit = 0;
    // 戦闘用の乱数列から独立した星屑。近い層ほど明るく速く動く。
    this.dust = Array.from({ length: 90 }, (_, i) => ({
      x: (i * 359.3) % CANVAS_WIDTH,
      y: (i * i * 79.1 + i * 13) % CANVAS_HEIGHT,
      depth: 1 + i % 3,
    }));
  }

  reset(location) {
    this.bursts.length = 0;
    this.pulses.length = 0;
    this.coreHit = this.pilotHit = 0;
    if (this.location === location) return;
    this.location = location;
    this.time = 0;
    // 現在の航路だけ読み込む。未取得・読み込み失敗時も星空でプレイ可能。
    if (typeof Image !== "undefined") {
      this.image = new Image();
      this.image.decoding = "async";
      this.image.src = "assets/images/orbits/" + location + ".png";
    }
  }

  update(dt) {
    this.time += dt;
    this.pilotHit = Math.max(0, this.pilotHit - dt);
    this.coreHit = Math.max(0, this.coreHit - dt);
    for (const group of [this.bursts, this.pulses]) {
      for (let i = group.length - 1; i >= 0; i--) {
        group[i].age += dt;
        if (group[i].age >= group[i].duration) group.splice(i, 1);
      }
    }
  }

  burst(x, y, color, kind = "kill") {
    if (kind === "core") this.coreHit = 0.42;
    if (kind === "pilot") this.pilotHit = 0.38;
    // 連射・同時撃破でも描画量を制限。弾同士の相殺は小さな火花に留める。
    const small = kind === "clash";
    if (this.bursts.length >= 32) this.bursts.shift();
    this.bursts.push({ x, y, color, small, age: 0, duration: small ? 0.18 : 0.44 });
  }

  shatter(body, color) {
    this.bursts.length = Math.min(this.bursts.length, 8);
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * 2 * i / 12;
      const r = body.radius * (i % 2 ? 0.85 : 0.42);
      this.bursts.push({
        x: body.x + r * Math.cos(a), y: body.y + r * Math.sin(a),
        color: i % 3 ? color : "#ffe8ac",
        age: -0.045 * i, duration: 0.46,
      });
    }
  }

  emp(x, y, echo = false) {
    if (this.pulses.length >= 4) this.pulses.shift();
    this.pulses.push({ x, y, echo, age: 0, duration: 0.48 });
  }

  draw(ctx, game) {
    this.drawSky(ctx);
    if (game.gravityField) this.drawField(ctx, game.gravityField);
    this.drawCore(ctx, game.coreHp);
    if (game.barrier > 0) this.drawBarrier(ctx, game.barrier);
    for (const pulse of this.pulses) this.drawPulse(ctx, pulse);
    for (const burst of this.bursts) if (burst.age >= 0) this.drawBurst(ctx, burst);
    if (game.echo?.ghost) this.drawEcho(ctx, game.echo);
    // 煙や破片の手前に生きている敵・弾・自機を置く。
    game.enemyManager.draw(ctx, this.reduced);
    game.ordnance.draw(ctx, this.reduced);
    game.projectiles.draw(ctx, this.reduced);
    if (game.player.bitTime > 0) this.drawBits(ctx, game.player);
    game.player.draw(ctx, this.reduced);
    if (this.pilotHit > 0 && !this.reduced) {
      ctx.save();
      const { x, y } = CORE_CONFIG;
      const edge = ctx.createRadialGradient(x, y, 170, x, y, CANVAS_HEIGHT);
      edge.addColorStop(0, "#ff4c4900");
      edge.addColorStop(1, "#ff4c49");
      ctx.globalAlpha = this.pilotHit;
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.restore();
    }
  }

  drawBarrier(ctx, remaining) {
    const { radius, barrier } = SUPPORT_CONFIG;
    ctx.save();
    ctx.translate(CORE_CONFIG.x, CORE_CONFIG.y);
    this.ring(ctx, radius, "#69ffd29c", 1.5);
    // 外周の太い弧で残り時間を示す。
    ctx.beginPath();
    ctx.arc(0, 0, radius + 4, -Math.PI / 2, (2 * remaining / barrier - 0.5) * Math.PI);
    ctx.strokeStyle = "#8dffdd";
    ctx.lineWidth = 3;
    ctx.stroke();
    if (!this.reduced) ctx.rotate(this.time * 0.42);
    for (let side = 0; side < 6; side++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(-16, -34);
      ctx.lineTo(0, -39);
      ctx.lineTo(16, -34);
      ctx.strokeStyle = "#49ffb9";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBits(ctx, pilot, echo = false) {
    const tint = echo ? "#74ffc9" : "#da9eff";
    ctx.save();
    ctx.translate(pilot.x, pilot.y);
    this.ring(ctx, BIT_CONFIG.radius, tint + "52", 1);
    for (const bit of bitPositions(pilot)) {
      ctx.save();
      const x = bit.x - pilot.x;
      const y = bit.y - pilot.y;
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(y, x));
      if (!this.reduced) this.glow(ctx, 14, tint + "7a");
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-3, -6);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-3, 6);
      ctx.closePath();
      ctx.fillStyle = echo ? "#174a49" : "#442178";
      ctx.fill();
      ctx.strokeStyle = tint;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = "#fffaff";
      ctx.fillRect(-2, -1.5, 5, 3);
      ctx.restore();
    }
    ctx.restore();
  }

  drawEcho(ctx, echo) {
    const { x, y, facing, thrust, shotGlow, dashing } = echo.ghost;
    const age = ECHO_CONFIG.duration - echo.remaining;
    if (echo.ghost.bitTime > 0) this.drawBits(ctx, echo.ghost, true);
    const fade = this.reduced ? 1 : Math.min(1, echo.remaining / 0.35);
    ctx.save();
    ctx.translate(x, y);
    if (!this.reduced && age < 0.5) {
      // 再生開始の光輪。再生時計に同期し、一時停止中も位相を保つ。
      const p = age / 0.5;
      ctx.globalAlpha = 1 - p;
      this.ring(ctx, 15 + 34 * p, "#7fffc5", 1.5);
      this.ring(ctx, 15 + 24 * p, "#42ff9f55", 5);
    }

    ctx.globalAlpha = fade;
    this.glow(ctx, dashing && !this.reduced ? 34 : 24, "#26ffa749");
    ctx.rotate(Math.atan2(facing.y, facing.x) + Math.PI / 2);
    drawShip(ctx, echo.ghost.ship, {
      echo: true, time: age, thrust, flash: shotGlow, reduced: this.reduced,
    });
    ctx.restore();

    // ラベルは常に正立させ、画面端や中央コアの上に重ならない側に配置。
    const left = Math.round(clamp(x - 21, 2, CANVAS_WIDTH - 44));
    const nearCore = Math.abs(x - CORE_CONFIG.x) < 58 && y >= CORE_CONFIG.y && y < CORE_CONFIG.y + 75;
    const top = Math.round(y < 42 || nearCore ? y + 22 : y - 39);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = "#032a29ec";
    ctx.fillRect(left, top, 42, 16);
    ctx.fillStyle = "#b3ffda";
    ctx.font = "bold 11px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ECHO", left + 21, top + 11);
    ctx.fillStyle = "#5af5a8";
    ctx.fillRect(left, top + 15, 42 * echo.remaining / ECHO_CONFIG.duration, 1.5);
    ctx.restore();
  }

  drawSky(ctx) {
    const t = this.reduced ? 0 : this.time;
    ctx.save();
    ctx.fillStyle = "#040d21";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (this.image?.complete && this.image.naturalWidth > 0) {
      ctx.globalAlpha = 0.82;
      ctx.drawImage(this.image, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      if (this.location === "earth") this.drawAurora(ctx, t);
    }
    ctx.fillStyle = "#c7e5ff";
    for (const star of this.dust) {
      const x = (star.x + star.depth * 2.9 * t) % CANVAS_WIDTH;
      const y = (star.y + star.depth * 1.7 * t) % CANVAS_HEIGHT;
      ctx.globalAlpha = star.depth * (0.11 + 0.06 * Math.sin(t * 1.4 + star.x));
      ctx.fillRect(x, y, star.depth * 0.5, star.depth * 0.5);
    }
    // 地球・月の遠景を通過する観測衛星。
    if (this.location === "earth" || this.location === "moon") {
      const x = (t * 13 + 595) % (CANVAS_WIDTH + 120) - 60;
      ctx.translate(x, 126 - x * 0.08 + 20 * Math.sin(t * 0.16));
      ctx.rotate(-0.32 + 0.14 * Math.sin(t * 0.1));
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = "#9eaec3";
      ctx.fillRect(-20, -0.5, 40, 1);
      ctx.fillRect(-2.5, -4, 5, 8);
      ctx.fillStyle = "#dfb16b";
      ctx.fillRect(-2.5, 1, 5, 3);
      ctx.fillStyle = "#5284be";
      for (const offset of [-21, -16, -11, 7, 12, 17]) ctx.fillRect(offset, -3, 4, 6);
    }
    ctx.restore();
  }

  // 地球の縁に沿う極光。経度の移動と、局所的な明るさの揺れを分ける。
  drawAurora(ctx, t) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let x = 0; x < 440; x += 2) {
      const longitude = Math.asin((x + 300) / 1900) - t * 0.002;
      const intensity = 0.5 + 0.28 * Math.sin(longitude * 52) +
        0.15 * Math.sin(longitude * 103 + t * 0.7) + 0.07 * Math.cos(longitude * 500);
      const h = 6 + 24 * intensity;
      const y = 286 + 0.157 * x + 0.00027 * x * x;
      ctx.globalAlpha = 0.2 * intensity * (1 - x / 440);
      ctx.fillStyle = "#23fbc6";
      ctx.fillRect(x, y - h, 2, h);
      ctx.fillStyle = "#6fffff";
      ctx.fillRect(x, y - h * 0.35, 2, h * 0.35);
    }
    ctx.restore();
  }

  ring(ctx, radius, color, width, start = 0, sweep = Math.PI * 2) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, start + sweep);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  glow(ctx, radius, color) {
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = light;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  }

  drawCore(ctx, hp) {
    const { x, y, radius, maxHp } = CORE_CONFIG;
    const ratio = hp / maxHp;
    const t = this.reduced ? 0 : this.time;
    const critical = ratio <= 0.25;
    const accent = critical ? "#ff645a" : ratio <= 0.5 ? "#ffcb62" : "#62f2cc";
    const hit = this.coreHit / 0.42;
    ctx.save();
    ctx.translate(x, y);

    // コア本体と回転する6分割の装甲。装甲の半径が当たり判定に対応。
    this.glow(ctx, 58 + 4 * Math.sin(t * 2.4), critical || hit ? "#ff514579" : "#318ff58c");
    ctx.fillStyle = "#07152be6";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.rotate(0.18 * t);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      this.ring(ctx, radius - 3, "#425f81", 6, -0.44, 0.88);
      this.ring(ctx, radius - 1, hit ? "#ffac8b" : "#c0d9f2", 2, -0.4, 0.8);
      this.ring(ctx, radius - 6, "#6bbce3", 1, -0.4, 0.8);
      ctx.fillStyle = "#ffdf98";
      ctx.fillRect(radius - 4, -2, 5, 4);
    }
    ctx.restore();

    // エレメントは常に白い光の球。損傷時は装甲と外周のゲージで知らせる。
    ctx.save();
    ctx.translate(0, Math.sin(1.6 * t));
    const r = 13.5 + .45 * Math.sin(2.4 * t);
    this.glow(ctx, 34, "#68bdffc9");
    this.glow(ctx, r + 6, "#fffffffa");
    const sphere = ctx.createRadialGradient(-4, -5, 1, 0, 0, r);
    sphere.addColorStop(0, "#ffffff");
    sphere.addColorStop(.55, "#fffef8");
    sphere.addColorStop(.87, "#d7ebff");
    sphere.addColorStop(1, "#ffffff");
    ctx.fillStyle = sphere;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    this.ring(ctx, r, "#ffffff", 1);
    this.ring(ctx, r + 2, "#e3fbffb0", .8, -t, Math.PI * .7);
    ctx.restore();

    const bar = radius + 8;
    this.ring(ctx, bar, "#071729ed", 5);
    this.ring(ctx, bar, accent, 2.4, -Math.PI / 2, Math.PI * 2 * ratio);
    if (critical || hit) {
      ctx.globalAlpha = hit ? hit : 0.5 + 0.2 * Math.sin(4 * t);
      this.ring(ctx, bar + 5 + (this.reduced ? 0 : 12 * hit), "#ff806d", 1.7);
    }
    ctx.restore();
  }

  drawField(ctx, field) {
    const r = GRAVITY_FIELD_CONFIG.radius;
    const spin = this.reduced ? 0 : this.time * 0.85;
    ctx.save();
    ctx.translate(field.x, field.y);
    ctx.globalAlpha = Math.min(1, field.timer / 0.55);
    this.glow(ctx, r, "#a86aff52");
    this.ring(ctx, r, "#b48cff94", 1);
    // 漏斗状の流線で偏向範囲を示し、外周の光で残り時間を表す。
    this.ring(ctx, r, "#e3c4ff", 2.2, -Math.PI / 2,
      Math.PI * 2 * field.timer / GRAVITY_FIELD_CONFIG.duration);
    ctx.rotate(spin);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.bezierCurveTo(52, 6, 70, 79, -10, r - 5);
      ctx.strokeStyle = i % 2 ? "#dbceff65" : "#9e78ec93";
      ctx.lineWidth = i % 2 ? 1 : 2;
      ctx.stroke();
      this.ring(ctx, r - 6, "#c49aff", 1.2, 0, 0.23);
    }
    ctx.restore();
  }

  drawPulse(ctx, pulse) {
    const p = pulse.age / pulse.duration;
    const r = EMP_CONFIG.radius * (this.reduced ? 1 : 1 - (1 - p) ** 3);
    ctx.save();
    ctx.translate(pulse.x, pulse.y);
    ctx.globalAlpha = (1 - p) * (this.reduced ? 0.48 : 0.94);
    if (pulse.echo) ctx.setLineDash([9, 4]);
    this.ring(ctx, r, pulse.echo ? "#67ffb0" : "#92ffff", 2);
    if (!this.reduced) {
      if (pulse.echo) ctx.setLineDash([]);
      this.ring(ctx, r * 0.97, pulse.echo ? "#0dfa8359" : "#389bff59", 10);
      this.ring(ctx, r * 0.84, pulse.echo ? "#70ffc790" : "#9cffff90", 1);
      // 放電アーク。時間以外の乱数を使わずポーズ中は完全に静止。
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = i * Math.PI / 60;
        const length = r * (0.93 + 0.055 * Math.cos(47 * a + 21 * p) * Math.sin(12 * a));
        ctx.lineTo(Math.cos(a) * length, Math.sin(a) * length);
      }
      ctx.strokeStyle = pulse.echo ? "#beffdc" : "#b5fbff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBurst(ctx, burst) {
    const { x, y, color, small } = burst;
    const p = burst.age / burst.duration;
    const size = small ? 15 : 38;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = (1 - p) * (this.reduced ? 0.5 : 1);
    this.glow(ctx, size * (1 - p * 0.6), color);
    if (!this.reduced) {
      this.ring(ctx, 3 + size * (2 * p - p * p), color, 1.8 * (1 - p));
      // 破片は慣性で散り、小さい火花ほど遠くへ飛ぶ。
      const count = small ? 6 : 12;
      for (let i = 0; i < count; i++) {
        const angle = i * 2 * Math.PI / count + Math.sin(i + x) * 0.23;
        const dist = size * (0.5 + (i * 7 % 11) / 10) * p;
        ctx.save();
        ctx.rotate(angle);
        ctx.translate(3 + dist, 0);
        ctx.fillStyle = i % 3 ? color : "#fff8d6";
        if (i % 2 && !small) {
          ctx.rotate(p * (i - 5));
          ctx.beginPath();
          ctx.moveTo(-3, -1);
          ctx.lineTo(3, 0);
          ctx.lineTo(0, 2);
          ctx.fill();
        } else {
          ctx.fillRect(-3, -0.8, 6, 1.6);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
}
