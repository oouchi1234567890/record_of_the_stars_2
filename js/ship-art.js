// 星のきろく2 — 機体選択と戦闘で共用する防衛ドローンの外装
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

// 機体の中心が原点で、上が機首。戦闘時の1pxを作図上の4単位とする。
function drawShip(ctx, shipId, {
  thrust = 0, time = 0, reduced = false, flash = 0, preview = false, echo = false,
} = {}) {
  const shield = shipId === "miho";
  const racer = shipId === "kakeru";
  const light = echo ? "#71ffc0" : shield ? "#6dffce" : racer ? "#ffb231" : "#56efff";
  const paint = shield ? "#10cc91" : racer ? "#ff711b" : "#09c8fc";
  const shade = shield ? "#056455" : racer ? "#ac2f0e" : "#09549f";
  const dark = "#08152d";
  const glow = reduced ? 1 : 1 + Math.sin(time * 38) * .08;
  const seam = preview ? 1.2 : 2.5;
  ctx.save();
  ctx.scale(.25, .25);
  ctx.lineJoin = "round";

  function gradient(x, y, dx, dy, ...colors) {
    const fill = ctx.createLinearGradient(x, y, dx, dy);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  function panel(points, color, edge, width = seam) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.lineWidth = width;
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }

  function mirror(draw) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      draw();
      ctx.restore();
    }
  }

  // ホログラムは外周に限定して発光させ、走査線を輪郭の内側に収める。
  function hologram() {
    const half = shield
      ? [0,-55, 16,-33, 15,-22, 33,-14, 22,-35, 40,-29, 54,-10, 54,9, 43,27, 29,38, 30,21, 18,35, 9,30, 0,36]
      : racer
        ? [0,-56, 9,-33, 12,-14, 28,0, 35,-11, 39,-32, 45,2, 41,21, 26,38, 11,27, 6,33, 0,33]
        : [0,-56, 9,-26, 43,7, 46,-1, 51,8, 52,34, 29,26, 26,36, 14,36, 12,21, 0,33];
    const outline = half.slice();
    for (let i = half.length - 4; i > 0; i -= 2) outline.push(-half[i], half[i + 1]);
    ctx.save();
    ctx.shadowBlur = 4;
    ctx.shadowColor = light;
    panel(outline, "#0b795c70", light, 4);
    ctx.shadowBlur = 0;
    ctx.clip();
    ctx.fillStyle = "#71ffc094";
    const offset = reduced ? 0 : (time * 18) % 12;
    for (let y = -68 + offset; y < 42; y += 12) ctx.fillRect(-56, y, 112, 4);
    if (shield) {
      ctx.fillStyle = light;
      ctx.fillRect(-4, -13, 8, 26);
      ctx.fillRect(-13, -4, 26, 8);
    } else {
      panel([0,-27, 8,-8, 0,12, -8,-8], "#0b352f", light, 3);
    }
    ctx.restore();
  }

  // 噴射炎の長さは移動に連動。噴出口は静止中も点灯させる。
  function engine(x, y, w, length) {
    const h = length * glow * (1 + thrust * (reduced ? .45 : 1.2));
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowBlur = preview ? 11 : 5;
    ctx.shadowColor = paint;
    panel([-w,0, w,0, w*.65,h*.52, 0,h, -w*.65,h*.52],
      gradient(0, 0, 0, h, "#ffffff", light, paint + "50"));
    ctx.shadowBlur = 0;
    panel([-w*.7,0, 0,h*.64, w*.7,0], "#ffffff");
    panel([-w-2,-8, w+2,-8, w,0, -w,0], dark, dark);
    panel([-w,-4, w,-4, w-1,0, 1-w,0], light);
    ctx.restore();
  }

  const alloy = !echo && gradient(0, -34, 0, 34, "#ffffff", "#cee7ff", "#6d89ac");
  const enamel = !echo && gradient(0, -35, 0, 35, light, paint, shade);
  const glass = !echo && gradient(-8, -17, 5, 10, light, shade, "#0c2540", dark);

  // SHIN-01　双発エンジンと左右に張り出す後退翼。
  function interceptor() {
    mirror(() => {
      engine(20, 36, 8, 22);
      panel([6,-27, 43,7, 49,8, 52,34, 29,26, 27,32, 8,32, 0,9], enamel, dark);
      panel([10,-21, 47,12, 30,9, 18,1], alloy);
      panel([31,12, 48,17, 50,31, 31,24], paint);
      panel([44,8, 46,-1, 51,8, 52,32, 46,24], "#e8fcff", dark);
      panel([11,-3, 24,2, 31,13, 27,30, 12,30], dark, shade);
      panel([13,-1, 23,4, 27,12, 22,20, 15,19], alloy);
      panel([14,17, 22,20, 27,13, 24,24, 14,25], paint);
      ctx.fillStyle = "#ffce58";
      ctx.fillRect(35, 16, 7, 4);
      if (preview) {
        panel([27,1, 40,10, 31,8], shade);
        ctx.fillStyle = light;
        ctx.fillRect(16, 27, 9, 1);
        ctx.fillRect(18, 8, 4, 5);
      }
    });
    panel([0,-56, 9,-26, 16,-1, 12,21, 0,33, -12,21, -16,-1, -9,-26], alloy, shade);
    panel([0,-53, 0,30, -11,19, -14,-3], "#f7ffff");
    panel([0,-26, 10,-8, 8,6, 0,14, -8,6, -10,-8], glass, dark);
    panel([0,-22, -7,-7, -4,3, -2,-9, 4,-14], light);
    panel([-8,14, 0,19, 8,14, 0,27], paint);
  }

  // MIHO-02　発光する左右の盾と中央の回復ユニット。
  function guardian() {
    mirror(() => {
      engine(18, 35, 8, 18);
      panel([0,-28, 37,-13, 36,18, 23,31, 8,31, 0,18], shade, dark);
      panel([22,-35, 40,-29, 54,-10, 54,9, 43,27, 29,38, 32,13, 25,-1, 34,-14],
        enamel, dark);
      panel([23,-34, 39,-28, 51,-10, 52,6, 43,23, 41,3, 39,-10], alloy);
      panel([41,-20, 53,-8, 53,8, 43,26, 48,4], light);
      panel([29,-24, 39,-10, 39,5, 33,17, 26,1, 35,-13], shade);
      panel([10,-27, 25,-21, 22,-7, 27,8, 23,23, 9,28, 0,17], alloy, dark);
      panel([11,18, 24,12, 20,24, 11,26], paint);
      if (preview) {
        ctx.fillStyle = shade;
        for (const y of [-16,-13,-10]) ctx.fillRect(18, y, 4, 1.4);
        panel([34,27, 41,17, 41,23, 33,32], light);
      }
    });
    panel([0,-55, 16,-33, 13,-17, 19,-9, 17,13, 0,36, -17,13, -19,-9, -13,-17, -16,-33],
      enamel, dark);
    panel([0,-52, 12,-33, 7,-20, -7,-20, -12,-33], alloy);
    panel([0,-43, 8,-30, 5,-22, -5,-22, -8,-30],
      gradient(-5, -39, 4, -23, light, shade, dark), shade);
    panel([0,-40, -5,-30, -3,-25, 0,-33, 3,-35], light);
    panel([0,-21, 17,-12, 17,9, 0,22, -17,9, -17,-12], dark, light);
    panel([0,-16, 13,-9, 13,7, 0,16, -13,7, -13,-9], enamel);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-3, -11, 6, 21);
    ctx.fillRect(-10, -3, 20, 6);
  }

  // KAKERU-03　中央の主推進器と、前方に伸びた加速用のブレード。
  function pursuit() {
    engine(0, 33, 10, 30);
    mirror(() => {
      engine(24, 39, 5, 17);
      panel([5,-14, 28,0, 35,-11, 39,-32, 45,2, 41,21, 29,36, 15,29, 0,15],
        enamel, dark);
      panel([39,-26, 44,1, 39,19, 31,28, 36,6], light);
      panel([32,-6, 35,7, 29,28, 21,32, 24,7], dark);
      panel([10,-16, 27,-1, 29,13, 26,30, 20,35, 12,23], alloy, dark);
      panel([13,-9, 25,1, 26,11, 18,21], paint);
      panel([16,16, 25,8, 24,16, 19,26], shade);
      if (preview) {
        panel([17,-6, 23,0, 24,5, 18,1], light);
        ctx.fillStyle = light;
        ctx.fillRect(35, 6, 2, 6);
      }
    });
    panel([0,-56, 9,-33, 11,-6, 17,8, 11,27, -11,27, -17,8, -11,-6, -9,-33],
      enamel, dark);
    panel([0,-53, 6,-30, 0,18, -6,-30], "#fff8c8");
    panel([0,-27, 8,-9, 6,4, 0,11, -6,4, -8,-9], glass, dark);
    panel([0,-23, -5,-9, -3,0, -1,-11, 3,-14], "#ffe399");
    panel([-11,9, 0,16, 11,9, 8,24, -8,24], dark);
    panel([-7,15, 0,19, 7,15, 0,23], light);
  }

  if (echo) hologram();
  else if (shield) guardian();
  else if (racer) pursuit();
  else interceptor();

  if (flash > 0 && !reduced) {
    ctx.globalAlpha *= flash;
    ctx.shadowColor = light;
    ctx.shadowBlur = 8;
    panel([0,-68, 4,-57, 20,-54, 4,-51, 0,-44, -4,-51, -20,-54, -4,-57], "#ffffff");
  }
  ctx.restore();
}
