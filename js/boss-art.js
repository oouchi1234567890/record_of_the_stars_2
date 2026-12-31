// 星のきろく2 — 各航路の大型防衛兵器。機体ごとに半径64の座標系で描く。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function drawBossHull(ctx, boss, reduced = false) {
  const turn = Math.PI * 2;
  const dark = "#080e22";
  const t = reduced ? 0 : boss.age;
  const phase2 = boss.phase === 2;
  const hit = !reduced && boss.hitTimer > 0;
  const rim = hit ? "#ffffff" : "#ffd39b";
  const lamp = phase2 ? "#ff4865" : "#94fcff";

  function panel(points, color, border, width = 1) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function ring(radius, width, color, start = 0, end = turn) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, end);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function disc(radius, color) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, turn);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function glow(radius, color) {
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + "00");
    disc(radius, light);
  }

  function metal(y1, y2, ...colors) {
    const fill = ctx.createLinearGradient(0, y1, 0, y2);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  function rotateParts(count, angle, draw) {
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.rotate(angle + i * turn / count);
      draw(i);
      ctx.restore();
    }
  }

  // 中心の結晶。弱点露出時には発光色のほかに結晶の大きさと四方向の目印も変える。
  function crystal(size, tint, shade, facets = 6) {
    const open = boss.exposed;
    const r = open ? size * 1.24 : size;
    const light = open ? "#fff323" : tint;
    const edge = open ? "#ff9f04" : shade;
    disc(r + 3, dark);
    ring(r + 2, 1.6, hit ? "#fff" : light);
    glow(r * 2.1, light + (open ? "eb" : "8c"));
    const a = turn / facets;
    const colors = [light, edge, light, edge, "#fff3dd", light, edge, "#fff3dd"];
    rotateParts(facets, -Math.PI / 2, i => {
      panel([0, 0, r, 0, r * Math.cos(a), r * Math.sin(a)], colors[i % colors.length]);
    });
    glow(r, "#ffffffe0");
    panel([-r,0, 0,-r*0.18, r,0, 0,r*0.18], "#ffffff90");
    disc(r * 0.34, "#ffffff");
    if (open) {
      const x = r + 5 + 1.3 * Math.cos(6 * t);
      rotateParts(4, Math.PI / 4, () => {
        panel([x, 0, x + 7, -5, x + 7, 5], "#fff62b", "#7b440d", 1.2);
      });
    }
  }

  // 六つの装甲ブロックの継ぎ目にある砲口が回転レーザーの向きを示す。
  function gatekeeper() {
    ctx.rotate(boss.angle);
    panel([64,0,32,55,-32,55,-64,0,-32,-55,32,-55], "#402545", dark, 4);
    disc(52, "#172035");
    ring(37, 6, "#723722");
    ring(36, 1.6, "#ff7d27");
    rotateParts(12, -0.65 * t, () => {
      panel([23,-3,33,-6,33,1,23,4], "#66738c", dark);
      ring(30, 2, lamp, 0, 0.2);
    });
    rotateParts(6, 0, () => {
      const brass = metal(-55, -34, "#ffedbc", "#ffad40", "#b14b1c", "#53243c");
      panel([-28,-55,28,-55,24,-45,12,-35,-12,-35,-24,-45], brass, dark, 2);
      panel([-27,-54,27,-54,22,-51,-22,-51], rim);
      panel([-18,-49,18,-49,12,-40,-12,-40], "#202239", "#ed8740");
      ctx.fillStyle = lamp;
      for (let x = -10; x <= 10; x += 5) ctx.fillRect(x - 1.1, -47, 2.2, 4);
      panel([33,-5,52,-10,63,-5,63,5,52,10,33,5], "#793f32", dark, 2);
      panel([37,0,51,-8,61,-4,61,0], rim);
      panel([38,0,61,0,61,4,51,8], "#ef7721");
      panel([46,0,55,-4,64,-3,64,3,55,4], dark);
      ctx.fillStyle = hit ? "#fff" : "#ff7330";
      ctx.fillRect(53, -1.6, 11, 3.2);
    });
    ring(22, 3, rim);
    crystal(16, "#ff842c", "#bc3222");
  }

  // 合体時は白銀の月と青い月が左右で噛み合い、分離時はそれぞれ独立する。
  function luna(twin) {
    const split = !!boss.twin;
    const blue = "#63baff";
    ctx.rotate(0.16 * Math.sin(t) + (twin ? Math.PI : 0));
    glow(60, "#0560ffcb");
    disc(33, "#101738");
    ring(32, 2, blue);
    ring(25, 3, "#295faa");
    rotateParts(8, -t, () => ring(27, 1.7, lamp, 0, 0.24));
    rotateParts(split ? 1 : 2, 0, i => {
      const silver = twin || i === 1;
      const enamel = silver
        ? metal(-60, 60, "#e9fdff", "#7c9cd1", "#ffffff", "#8aafe5", "#5360ae")
        : metal(-60, 60, "#85f8ff", "#328cfa", "#2536a8", "#53baff", "#162668");
      ctx.beginPath();
      ctx.moveTo(8, -61);
      ctx.bezierCurveTo(-77, -58, -80, 41, -8, 61);
      ctx.bezierCurveTo(-46, 25, -44, -32, 8, -61);
      ctx.fillStyle = enamel;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fill();
      ring(59, 1.8, "#e0fbff", 2.15, 4.84);
      ring(51, 2.5, dark, 2.18, 4.44);
      ring(49, 1.5, "#82f6ff", 2.23, 4.36);
      panel([-62,0,-48,-17,-34,0,-48,17], "#28376e", "#ddfcff", 1.5);
      panel([-59,0,-48,-11,-44,0,-48,11], lamp);
      panel([-44,0,-36,-5,-19,0,-36,5], "#a0daff");
    });
    if (split) {
      ring(45, 3, "#8daaff", -1.2, 1.2);
      panel([32,0,43,-12,62,0,43,12], "#b5deff", dark, 3);
      panel([35,0,45,-6,56,0,45,6], lamp);
    }
    crystal(17, twin ? "#99eaff" : "#6197ff", "#3455c7", 4);
  }

  // 突撃機。機首と左右の翼を進行方向に揃え、噴射炎は尾部だけに描く。
  function ignis() {
    ctx.rotate(boss.angle);
    panel([-44,0,-28,-24,22,-17,65,0,22,17,-28,24], "#871536", dark, 4);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      const jet = 61 + 4 * Math.sin(27 * t);
      panel([-32,10,-jet,18,-28,24], "#f53e158c");
      panel([-32,14,7-jet,18,-32,21], "#ffda75");
      const wing = metal(4, 49, "#ffb877", "#ef3c31", "#6c1935", "#f73f1b");
      panel([39,7,-8,45,-40,50,-20,31,-44,34,-34,10,-10,4], wing, dark, 3);
      panel([36,9,-10,46,-39,49,0,32], hit ? "#fff" : "#ff9b59");
      panel([17,18,-19,39,-12,28,-34,29,-18,19], "#421433", "#ed4233");
      panel([8,18,-18,23,-27,27,-10,25], phase2 ? "#ff3461" : "#ffc33c");
      panel([60,0,5,0,-27,10,8,18], "#cc2c2e", "#621a34", 2);
      panel([61,0,23,9,13,6], rim);
      panel([40,0,-18,3,-31,11,-18,13], "#ff6239");
      panel([-15,13,-42,12,-48,5,-18,2], "#281834", "#ec7b53");
      ctx.fillStyle = lamp;
      ctx.fillRect(-40, 7, 12, 2);
      ctx.restore();
    }
    panel([64,0,27,-4,16,0,27,4], "#ffeb89");
    crystal(14, "#ff6540", "#db2545", 6);
  }

  // 曲面装甲と逆回転の降着円盤。三枚の爪が重力源を囲む。
  function graviton() {
    disc(44, "#100e29");
    ring(37, 4, "#472888");
    ring(30, 2, "#ca8dff");
    rotateParts(3, t * 0.47, () => {
      const violet = metal(-51, 35, "#ffc7ff", "#8a7efe", "#3f2876", "#ab40dd");
      ctx.beginPath();
      ctx.moveTo(12, -30);
      ctx.quadraticCurveTo(54, -36, 57, 27);
      ctx.lineTo(63, -4);
      ctx.quadraticCurveTo(52, -64, -15, -57);
      ctx.lineTo(-27, -42);
      ctx.closePath();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = violet;
      ctx.fill();
      panel([-19,-43,30,-40,48,-23,21,-33], "#33185b", "#b896fc");
      panel([-10,-55,18,-48,-16,-49], "#daf1ff");
      ring(53, 2, "#eeafff", -1.26, -0.16);
      panel([-20,-47,-6,-53,15,-43,-8,-38], dark);
      panel([-13,-46,-5,-50,5,-44,-6,-42], lamp);
    });
    rotateParts(4, -t, () => ring(34, 2.2, "#b378ff", 0, 0.9));
    glow(40, "#ea57ffcd");
    ctx.save();
    ctx.rotate(-0.34 + Math.sin(t) * 0.1);
    ctx.scale(1, 0.24);
    ring(63, 3, "#ae64ff");
    ring(55, 4, "#ffa7ff");
    ctx.restore();
    disc(25, "#090522");
    ring(23, 2, "#ffcaff");
    crystal(13, "#cd79ff", "#5331e6");
  }

  // 天球儀。各環の奥側と手前側を分け、交差と重なりを表現する。
  function orbital() {
    const gold = metal(-63, 63, "#fffacd", "#e2b55a", "#fff8df", "#ae5f25", "#ffd66e");
    function bands(front) {
      rotateParts(3, t * 0.25 - 0.2, i => {
        const depth = 0.46 + 0.09 * Math.cos(t + i);
        const a = front ? 0 : Math.PI;
        ctx.scale(1, depth);
        ring(59, 11, dark, a, a + Math.PI);
        ring(59, 7, front ? gold : "#916039", a, a + Math.PI);
        ring(62, 1.7, front ? rim : "#c19246", a, a + Math.PI);
        for (let j = 0; j < 6; j++) {
          const start = a + (j + 0.4) * Math.PI / 6;
          ring(59, 2, dark, start, start + 0.15);
        }
        const orbit = (t * 0.6 + i * Math.PI / 3) % Math.PI + a;
        ctx.translate(Math.cos(orbit) * 59, Math.sin(orbit) * 59);
        ctx.scale(1, 1 / depth);
        disc(5.6, dark);
        ring(5, 1.4, rim);
        disc(3, lamp);
      });
    }
    disc(49, "#142440");
    ring(48, 3, "#c98736");
    bands(false);
    rotateParts(8, -0.41 * t, () => {
      panel([13,0,28,-11,44,0,28,11], gold, "#603724", 1.2);
      panel([17,0,44,0,28,9], "#895031");
    });
    disc(23, "#1c2135");
    bands(true);
    crystal(17, "#f89554", "#e24543", 8);
  }

  // 記憶庫の中枢。白い結晶の周囲を虹色の破片が漂う。
  function zero() {
    const colors = ["#87fff4", "#a2ccff", "#ffa9f7", "#ffe5bb"];
    ring(51, 1, "#aeccffbd");
    ring(43, 1.4, "#e9bbff");
    rotateParts(8, t * 0.42, i => {
      const offset = 4 * Math.sin(t * 2 + i);
      ring(48, 2.5, colors[i % 4], 0, 0.32);
      ctx.translate(54 + offset, 0);
      panel([-7,0,0,-5,8,0,0,5], colors[i % 4], dark, 1.6);
      panel([0,0,0,-5,8,0], "#fff");
    });
    panel([0,-58,42,0,0,58,-42,0], "#232450", dark, 3);
    const pearl = metal(-60, 60, "#e0feff", "#99a7ed", "#ffffff", "#f6bedc", "#98dfff");
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(0.055 * Math.sin(t * 1.8));
      panel([13,-8,47,-45,37,-11,16,11], pearl, dark, 2.5);
      panel([21,1,46,-43,36,-12], "#7784d1");
      panel([19,6,62,-12,47,8,33,15,16,11], pearl, dark, 2);
      panel([23,8,47,1,57,-6,38,9], "#ba8edf");
      panel([14,13,36,16,45,43,12,24], pearl, dark, 2.5);
      panel([17,17,38,23,43,39], "#7379c6");
      panel([7,28,21,35,18,59,5,40], "#cde3ff", dark, 1.6);
      panel([8,33,18,41,18,58], lamp);
      ctx.restore();
    }
    panel([0,-64,21,0,0,64,-21,0], pearl, "#e8ffff", 1.2);
    panel([0,-61,19,0,0,-12,0,58,-16,0], "#696dbf");
    panel([0,-43,12,0,0,43,-12,0], "#120c37");
    ring(23, 2, lamp);
    crystal(16, "#59f6ff", "#e870ff", 4);
  }

  function drawUnit(unit, twin) {
    ctx.save();
    ctx.translate(unit.x, unit.y);
    ctx.scale(unit.radius / 64, unit.radius / 64);
    ctx.lineJoin = "round";
    glow(79, phase2 ? "#e620528c" : "#0c0c25dc");
    switch (boss.id) {
      case "gatekeeper": gatekeeper(); break;
      case "luna": luna(twin); break;
      case "ignis": ignis(); break;
      case "graviton": graviton(); break;
      case "orbital": orbital(); break;
      case "zero": zero(); break;
    }
    if (hit) {
      ctx.globalAlpha *= Math.min(1, boss.hitTimer * 10);
      glow(64, "#fff1e8ac");
    }
    ctx.restore();
  }

  drawUnit(boss, false);
  if (boss.twin) drawUnit(boss.twin, true);
}
