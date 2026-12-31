// 星のきろく2 — 予告と攻撃を同じ当たり判定の座標・幅で描き分ける。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function drawLaser(ctx, beam, reduced = false) {
  const { x, y, angle, width, length, active } = beam;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.lineWidth = width;
  if (active) {
    const half = width / 2;
    const light = ctx.createLinearGradient(0, -half, 0, half);
    light.addColorStop(0, "#ff1654");
    light.addColorStop(0.38, "#ff784b");
    light.addColorStop(0.5, reduced ? "#ffd392" : "#ffffff");
    light.addColorStop(0.62, "#ff784b");
    light.addColorStop(1, "#ff1654");
    ctx.strokeStyle = light;
    ctx.stroke();
  } else {
    ctx.strokeStyle = "#ff335936";
    ctx.stroke();
    ctx.setLineDash([9, 7]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "#ffac95";
    ctx.stroke();
  }
  ctx.restore();
}

function drawBossEffects(ctx, boss, reduced = false) {
  if (boss.mode === "intro") return;
  const turn = 2 * Math.PI;
  const aim = boss.mode === "aim";
  const t = reduced ? 0 : boss.age;
  const radius = boss.radius;

  function stroke(color, width) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function arrow(x, y, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-7, -7);
    ctx.lineTo(0, 0);
    ctx.lineTo(-7, 7);
    stroke("#190a2b99", 5);
    stroke(color, 2.5);
    ctx.restore();
  }

  ctx.save();
  if (boss.mode === "shift" || boss.weakHit > 0) {
    const shield = boss.mode === "shift";
    for (const body of boss.bodies) {
      ctx.beginPath();
      ctx.arc(body.x, body.y, body.radius + 4, 0, turn);
      stroke(shield ? "#8edeff" : "#ffe581", shield ? 3 : 2);
      if (shield) {
        ctx.fillStyle = "#86bcff40";
        ctx.fill();
      }
    }
    if (shield) {
      ctx.restore();
      return;
    }
  }
  if (boss.exposed) {
    for (const body of boss.bodies) {
      ctx.beginPath();
      ctx.arc(body.x, body.y, body.radius + 7, -Math.PI / 2, turn * (0.75 - boss.progress));
      stroke("#211427", 6);
      stroke("#ffe747", 3);
    }
    ctx.restore();
    return;
  }

  ctx.translate(boss.x, boss.y);
  switch (boss.attack) {
    case "sweep":
      if (aim) {
        // 二本目のレーザーは主砲より0.5ラジアン後ろから追ってくる。
        ctx.rotate(boss.angle);
        ctx.scale(1, boss.direction);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 1120, boss.enraged ? -0.5 : 0, 1.25);
        ctx.closePath();
        ctx.fillStyle = "#ff43521c";
        ctx.fill();
        stroke("#ff8f696e", 1.5);
        const r = radius + 30;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 1.14);
        stroke("#ffb977", 2);
        for (const a of [0.54, 1.14]) {
          arrow(r * Math.cos(a), r * Math.sin(a), a + Math.PI / 2, "#ffe2a1");
        }
      }
      break;
    case "rush": {
      const length = Math.hypot(boss.destination.x - boss.x, boss.destination.y - boss.y);
      ctx.rotate(boss.angle);
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.arc(length, 0, radius, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(0, radius);
      ctx.fillStyle = aim ? "#ff52232b" : "#ff52231a";
      ctx.fill();
      ctx.setLineDash([8, 6]);
      stroke("#ff9660", 1.5);
      ctx.setLineDash([]);
      for (let x = radius + 12 + (t * 65) % 60; x < length; x += 60) {
        arrow(x, 0, 0, "#ffc997");
      }
      break;
    }
    case "pull":
      ctx.rotate(t * 0.32);
      if (aim) ctx.setLineDash([5, 8]);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(turn / 12);
        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.quadraticCurveTo(170, 23, 392, -146);
        stroke(aim ? "#d897ff77" : "#bc8aff61", 1.5);
        if (!aim) {
          const u = 1 - ((t * 0.95 + i / 3) % 1);
          const v = 1 - u;
          const x = radius * v * v + 340 * u * v + 392 * u * u;
          arrow(x, 46 * u * v - 146 * u * u, Math.PI - 0.6 * u, "#d6adffb0");
        }
      }
      break;
    case "ring": {
      // 先行する波をよけている間にも、二波目の切れ目を予告する。
      const count = boss.enraged ? 2 : 1;
      for (let i = count - 1; i >= 0; i--) {
        const wave = boss.rings[i];
        const r = wave ? wave.radius : radius + (i === 0 ? 65 : 23);
        const gap = wave ? wave.gap : boss.gap - i * boss.direction * 0.82;
        ctx.save();
        ctx.rotate(gap);
        ctx.beginPath();
        ctx.arc(0, 0, r, boss.halfGap, turn - boss.halfGap);
        if (wave) {
          stroke("#ff4735", 10);
          stroke("#ffdf9c", 4);
        } else {
          ctx.setLineDash([9, 6]);
          stroke("#ffae68ce", 2.5);
          ctx.setLineDash([]);
        }
        for (const side of [-1, 1]) {
          const a = side * boss.halfGap;
          arrow(r * Math.cos(a), r * Math.sin(a), a - side * Math.PI / 2, "#95ffde");
        }
        ctx.restore();
      }
      break;
    }
    case "trace":
      boss.marks.forEach((mark, i) => {
        if (!aim && boss.progress > i / boss.marks.length + 0.22) return;
        ctx.beginPath();
        for (let j = 0; j < 4; j++) {
          const a = j * Math.PI / 2 + t;
          const x = mark.x - boss.x;
          const y = mark.y - boss.y;
          ctx.moveTo(x + Math.cos(a) * 25, y + Math.sin(a) * 25);
          ctx.arc(x, y, 19, a, a + 1.1);
        }
        stroke("#ffaccc", 2);
      });
      break;
  }
  ctx.restore();
  for (const beam of boss.beams) drawLaser(ctx, beam, reduced);
}
