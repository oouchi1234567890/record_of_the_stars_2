// 星のきろく2 — エンディングの風景。960 × 540 の論理座標で描く。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const drawEndingArt = (() => {
  const sunriseX = 138;
  const tau = 2 * Math.PI;
  const layers = new Map();
  // 星や水面の並びは時刻に依存させず、戦闘で使う乱数も消費しない。
  function random(seed) {
    return () => (seed = seed * 16807 % 2147483647) / 2147483647;
  }

  function layer(ctx, key, draw) {
    if (typeof document === "undefined") return draw(ctx);
    if (!layers.has(key)) {
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 540;
      draw(canvas.getContext("2d"));
      layers.set(key, canvas);
    }
    ctx.drawImage(layers.get(key), 0, 0);
  }

  function ramp(gradient, colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }

  function shade(c, y1, y2, ...colors) {
    return ramp(c.createLinearGradient(0, y1, 0, y2), colors);
  }

  function oval(c, x, y, a, b, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, tau);
    c.fill();
  }

  function light(c, x, y, r, color) {
    const halo = c.createRadialGradient(x, y, 0, x, y, r);
    halo.addColorStop(0, color);
    halo.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = halo;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  function poly(c, fill, ...p) {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }

  function line(c, color, width, x, y, dx, dy) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(dx, dy);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function star(c, x, y, r) {
    light(c, x, y, 2 * r, "#7cdcff5e");
    poly(c, "#faffff", x - r, y, x - 1, y - 1, x, y - 1.4 * r, x + 1, y - 1,
      x + r, y, x + 1, y + 1, x, y + 1.4 * r, x - 1, y + 1);
  }

  function sky(c, scene) {
    const rng = random(817);
    const space = scene === "element", dawn = scene === "home";
    c.fillStyle = space ? shade(c, 0, 540, "#050e24", "#0d2442", "#040815")
      : dawn ? shade(c, 0, 249, "#142446", "#504278", "#bf6b94", "#ffb17d", "#ffe7ac")
      : shade(c, 0, 249, "#040c20", "#102251", "#254e8a", "#5c9ed3", "#d5e8f0");
    c.fillRect(0, 0, 960, 540);
    if (!dawn) {
      // 星雲の明るい筋と暗黒帯
      c.save();
      c.translate(480, space ? 226 : 49);
      c.rotate(-0.29);
      for (let i = 0; i < 230; i++) {
        const x = rng() * 1300 - 650;
        const y = (rng() + rng() - 1) * 160 + 24 * Math.sin(x / 76);
        light(c, x, y, rng() * 88 + 23, y > 14 ? "#367dd125" : "#7145af22");
      }
      for (let i = 0; i < 4600; i++) {
        const x = rng() * 1200 - 600;
        const y = (rng() + rng() - 1) * 119 + 24 * Math.sin(x / 76);
        c.fillStyle = i % 2 ? "#e0fbff55" : "#89d5ff66";
        c.fillRect(x, y, rng() * 1.5, 1);
      }
      for (let x = -560; x < 560; x += 9) {
        light(c, x, 24 * Math.sin(x / 76) + rng() * 24, rng() * 49 + 29, "#000d2536");
      }
      c.restore();
    }
    for (let i = 0; i < (space ? 1750 : 590); i++) {
      const x = rng() * 960, y = rng() * (space ? 540 : 229);
      const size = .4 + rng() ** 4 * 1.4;
      c.globalAlpha = (.24 + rng() * .7) * (space ? 1 : (1 - y / 230) * (dawn ? .64 : 1));
      if (i % 105 === 0) star(c, x, y, 4 + rng() * 3);
      c.fillStyle = i % 7 === 0 ? "#ffd996" : "#ccf1ff";
      c.fillRect(x, y, size, size);
    }
    c.globalAlpha = 1;
  }

  function moon(c, x, y, r, blue) {
    const rng = random(2179);
    light(c, x, y, r * 2.45, blue ? "#c1eaff91" : "#ffbeef5e");
    light(c, x, y, r * 1.33, "#e3feffff");
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.clip();
    const base = c.createRadialGradient(x - .48 * r, y - .4 * r, .01, x, y, r);
    c.fillStyle = ramp(base, blue ? ["#ffffff", "#ccedff", "#76abd9"] : ["#fff6f9", "#c8ade8", "#665f9c"]);
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    for (let i = 0; i < 37; i++) {
      const a = x + (rng() * 2 - 1) * r, b = y + (rng() * 2 - 1) * r;
      for (let k = 0; k < 33; k++) {
        const s = (.012 + rng() ** 2 * .12) * r;
        oval(c, a + (rng() - .5) * r * .44, b + (rng() - .5) * r * .44,
          s, s * .76, i % 3 ? "#347fbb14" : "#f0ffff23");
      }
    }
    c.strokeStyle = "#f4ffffee";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.stroke();
    c.restore();
  }

  // 細長い雲の下端に朝日や月光を受ける縁を入れる。
  function clouds(c, dawn) {
    const rng = random(5517);
    for (let i = 0; i < 39; i++) {
      const x = rng() * 1080 - 60, y = 70 + rng() * 164;
      const size = (23 + rng() * 78) * (y > 185 ? .63 : 1);
      if (Math.abs(x - (dawn ? sunriseX : 543)) < 136 && y < 180) continue;
      if (!dawn && Math.abs(x - 669) < 66 + size && y < 119) continue;
      c.globalAlpha = .09 + rng() * .39;
      const slope = .065 * Math.sin(i * 2.68);
      const height = i % 4 ? 1.5 : .67;
      for (let j = 0; j < 42; j++) {
        const off = (rng() * 2 - 1) * size;
        const h = (.01 + rng() * .115) * height * size * (1 - Math.abs(off) / size);
        const ridge = .034 * size * Math.sin(off / 11 + i) * height;
        const yy = y - h + off * slope + ridge;
        oval(c, x + off, yy + .92 * h, h * 2.6, .8 + h * .32, dawn ? "#ffd695" : "#bceffb");
        oval(c, x + off, yy, h * 2.8, h + .6, dawn ? "#965079" : "#346597");
      }
    }
    c.globalAlpha = 1;
  }

  function coast(c, dawn) {
    const rng = random(978);
    for (let ridge = 0; ridge < 3; ridge++) {
      const color = (dawn ? ["#b07584", "#6b577a", "#353657"] : ["#5276a3", "#284677", "#0c2245"])[ridge];
      const coastLine = [0, 258];
      for (let x = 0; x <= 960; x += 2) {
        const d = Math.abs(x - (dawn ? sunriseX : 547));
        const h = Math.max(0, d - 100 - 94 * ridge)
          * (.13 + .053 * Math.sin(x / 59 + ridge * 3) + .024 * Math.cos(x / 19));
        const y = 251 - h - rng() * Math.min(h / 3, 5);
        coastLine.push(x, y);
      }
      poly(c, color, ...coastLine, 960, 260);
    }
    for (let i = 0; i < 170; i++) {
      const x = rng() * 960;
      if (Math.abs(x - (dawn ? sunriseX : 547)) < 191) continue;
      c.fillStyle = i % 3 ? "#ffe198" : "#fda988";
      c.fillRect(x, 247 - rng() * 5, rng() * 2.4, 1);
    }
  }

  function horizon(c, dawn) {
    sky(c, dawn ? "home" : "sea");
    if (dawn) {
      light(c, sunriseX, 201, 193, "#ffd66cbd");
      light(c, sunriseX, 201, 71, "#fff598db");
      oval(c, sunriseX, 201, 22, 22, "#fffde1");
    } else {
      moon(c, 544, 128, 63, true);
      moon(c, 669, 75, 22, false);
    }
    clouds(c, dawn);
    coast(c, dawn);
    c.fillStyle = dawn ? shade(c, 249, 480, "#ffbf8b", "#926e99", "#232f59", "#0d1630")
      : shade(c, 249, 490, "#77acdb", "#1a5b91", "#0d3060", "#03162f", "#050d1d");
    c.fillRect(0, 249, 960, 291);
    const rng = random(256);
    for (let i = 0; i < 3900; i++) {
      const x = rng() * 960, z = rng();
      c.fillStyle = i % 2 ? "#b8f7ff2b" : "#02082925";
      c.fillRect(x, 249 + z * z * 245, 2 + z * rng() * 72, .5 + z);
    }
    light(c, dawn ? sunriseX : 544, 249, 143, dawn ? "#fff39892" : "#96fcff65");
  }

  function water(c, t, dawn) {
    const rng = random(8782);
    for (let i = 0; i < 610; i++) {
      const z = rng();
      const small = !dawn && i % 4 === 0;
      const x = (small ? 669 : dawn ? sunriseX : 544) + (rng() + rng() - 1) * (small ? 43 : 75 + z * 87);
      const y = 249 + 211 * z * z;
      const wave = Math.sin(2 * t + i * 94 + z * 12);
      c.globalAlpha = (.53 + .38 * wave) * (1 - z * .8);
      c.fillStyle = small ? "#f3bff6" : dawn ? "#ffefaf" : "#ceffff";
      c.fillRect(x + wave * 7, y + wave * z * 3, (3 + rng() * 24) * (.42 + z), .7 + z * 1.7);
    }
    c.globalAlpha = 1;
    if (dawn) return;
    // 沖から手前へ届く二本の波の光
    for (let i = 0; i < 2; i++) {
      const phase = (t / 10 + i * .5) % 1;
      const y = 286 + 130 * phase;
      c.globalAlpha = .72 * Math.sin(Math.PI * phase);
      c.beginPath();
      for (let x = -5; x <= 967; x += 3) {
        const yy = y + 5 * Math.sin(x / 59 + t) + 7 * Math.sin(x / 171 + i * 3)
          + 2 * Math.sin(x / 17 + t * 1.35) + rng() * 1.65;
        c.lineTo(x, yy);
      }
      c.strokeStyle = "#2af3ff3e";
      c.lineWidth = 10;
      c.stroke();
      c.strokeStyle = "#85ffff";
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  function cottage(c) {
    const rng = random(472);
    // 山側から海の家へ渡る電線と電柱
    for (const dy of [0, 6, 23]) {
      c.beginPath();
      c.moveTo(585, 135 + dy);
      c.quadraticCurveTo(730, 221 + dy, 967, 85 + dy);
      c.lineWidth = .95;
      c.strokeStyle = "#2a233e";
      c.stroke();
    }
    line(c, "#1e1b34", 5, 586, 124, 590, 329);
    for (const y of [135, 160]) {
      line(c, "#1e1b34", 3, 568, y, 608, y);
      for (const x of [570, 582, 594, 605]) line(c, "#1e1b34", 3, x, y, x, y - 6);
    }
    // 受信アンテナ
    line(c, "#261e37", 2, 739, 156, 739, 62);
    line(c, "#261e37", 2, 706, 84, 779, 60);
    for (let i = 0; i < 6; i++) {
      line(c, "#311f38", 1.8, 707 + 14 * i, 74 - 5 * i, 722 + 11 * i, 91 - 5 * i);
    }

    // 切妻屋根。左の妻面は海からの光を受ける。
    poly(c, "#191930", 640, 181, 745, 119, 890, 170, 890, 316, 637, 316);
    poly(c, "#653b45", 638, 176, 710, 110, 780, 176, 780, 300, 638, 300);
    poly(c, "#554056", 710, 107, 833, 109, 919, 181, 789, 181);
    for (let x = 710; x <= 835; x += 8) line(c, "#392944", 3, x, 109, x + 82, 180);
    for (let y = 113; y <= 180; y += 8) {
      line(c, "#271c36", 2.5, 710 + (y - 111) * 1.12, y, 833 + (y - 111) * 1.16, y);
    }
    poly(c, "#16162e", 610, 178, 708, 102, 807, 178, 920, 178, 912, 187, 791, 187,
      710, 123, 627, 187, 611, 187);
    line(c, "#ffa56d", 3, 610, 178, 708, 102);
    line(c, "#281830", 6, 704, 105, 837, 106);
    for (const y of [144, 149, 154]) line(c, "#251d31", 3, 699, y, 721, y);

    function windowPane(x, y, w, h, lit) {
      c.fillStyle = "#211a2b";
      c.fillRect(x - 3, y - 3, w + 6, h + 6);
      c.fillStyle = lit ? shade(c, y, y + h, "#ff9153", "#ffefaa", "#ffb15b") : "#583750";
      c.fillRect(x, y, w, h);
      for (let i = 1; i < 6; i++) line(c, "#593038", i === 3 ? 3 : 1, x + i * w / 6, y, x + i * w / 6, y + h);
      for (let i = 1; i < 4; i++) line(c, "#773c38", 1, x, y + i * h / 4, x + w, y + i * h / 4);
      if (lit) light(c, x + w / 2, y + h / 2, w, "#ffb9544d");
    }
    windowPane(658, 169, 43, 34, true);
    windowPane(718, 169, 43, 34, false);
    windowPane(811, 192, 61, 22, true);
    poly(c, "#3d2835", 619, 227, 787, 227, 787, 306, 619, 306);
    poly(c, "#36283b", 624, 207, 780, 207, 823, 236, 593, 236);
    for (let i = 0; i < 19; i++) line(c, "#211b32", 3, 624 + i * 8.6, 208, 598 + i * 12, 235);
    line(c, "#14172a", 8, 592, 236, 921, 236);
    for (const x of [639, 695, 751]) windowPane(x, 247, 48, 48, x < 750);
    windowPane(832, 247, 43, 39, false);
    for (const x of [621, 691, 747, 803]) line(c, "#211425", 5, x, 238, x, 308);
    for (let x = 600; x < 812; x += 15) line(c, "#1e1726", 3, x, 285, x, 312);
    line(c, "#1e1726", 4, 598, 285, 817, 285);
    line(c, "#171329", 8, 591, 304, 832, 304);

    const ground = "#0c1225";
    poly(c, shade(c, 287, 439, "#26213b", ground), 0, 406, 168, 358, 268, 347, 384, 340, 546, 328,
      633, 305, 805, 305, 960, 255, 960, 540, 0, 540);
    for (let i = 0; i < 1800; i++) {
      const x = rng() * 960;
      const y = x < 168 ? 406 - x * .286 : x < 546 ? 358 - (x - 168) * .082 : Math.max(305, 328 - (x - 546) * .26);
      const h = 4 + rng() * (x > 170 && x < 805 ? 4 : 17);
      const cy = y + rng() * 12;
      poly(c, rng() > .52 ? "#17182e" : "#26233c",
        x, cy, x + 2, cy, x - h * (rng() - .3), cy - h);
    }
    light(c, 692, 274, 108, "#ff88341f");
    for (let i = 0; i < 900; i++) {
      const x = 818 + rng() * 150;
      const y = 302 - (x - 820) * 1.04 + (rng() - .19) * (147 + (x - 820));
      const r = 5 + rng() * 13;
      oval(c, x, y, r, r * .85, rng() > .2 ? "#12172c" : "#1b1c34");
    }
  }

  // 朝日のほうへ体を向けた一年生たち。足元を基準に、上体と顔の傾きを変える。
  function classmates(c) {
    c.lineCap = "round";
    c.lineJoin = "round";
    const sun = "#ffcc7c", hair = "#251c35", navy = "#17182f";
    function fill(color, path) {
      c.fillStyle = color;
      c.fill(new Path2D(path));
    }
    function edge(color, path, width = 1.3) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(new Path2D(path));
    }

    function pupil(id, x, y, size, lean, tilt, coat, bag) {
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      const stance = id === "kakeru" || id === "yumi" ? 5 : id === "minaho" ? -2 : 0;
      const spacesuit = id === "yumi" || id === "sora";
      const skin = "#a15a50";
      // 足先やかばんにだけ反射光が残る。
      for (const side of [-1, 1]) {
        const shift = id === "sora" ? -4 : id === "okyou" ? 3 : 0;
        const foot = (8 + stance) * side + shift;
        line(c, navy, 12, 7 * side, -46, foot, -7);
        line(c, "#864944", 1.1, 7 * side - 5.5, -39, foot - 5, -9);
        if (spacesuit) line(c, "#41405a", 12, foot, -16, foot, -7);
        oval(c, foot - 2, -4, 8, 4.5, "#15152a");
        line(c, "#e5875b", 1, foot - 9, -4, foot - 6, -6);
      }
      oval(c, 0, -45, 14, 10, navy);
      c.translate(0, -44);
      c.rotate(lean);
      c.translate(0, 44);
      poly(c, coat, -16,-40, -14,-72, -18,-77, -9,-84, 8,-84, 16,-78, 14,-74, 16,-40);
      const point = id === "kakeru";
      if (point) {
        // ゲームの外から見た、本物の朝日を指さす。
        edge(skin, "M-39 -98 L-43 -103 L-49 -108", 4);
        edge(sun, "M-40 -102 L-48 -110");
        edge(coat, "M-12 -77 L-26 -85 L-39 -99", 11);
        edge(sun, "M-39 -106 L-23 -90 L-14 -82");
      }
      for (const side of point ? [1] : [-1, 1]) {
        const reach = (id === "sou" && side === 1) || (id === "okyou" && side === -1);
        const wrist = (reach ? 25 : id === "yumi" ? 21 : 19) * side;
        const drop = (id === "minaho" && side === 1) || (id === "ayumi" && side === -1) ? -6 : 0;
        oval(c, wrist, -45 + drop, 3.8, 5, skin);
        line(c, coat, 10, 14 * side, -76, wrist, -50 + drop);
        if (side < 0) line(c, sun, 1, -19, -77, wrist - 5, -51 + drop);
        if (spacesuit) line(c, "#252841", 10, wrist, -53, wrist, -50);
      }
      if (id === "okyou") fill("#513141", "M-15 -77 Q-22 -53 -18 -46 L20 -57 L16 -76 Z");
      line(c, skin, 14, -2, -81, -4, -91);
      if (spacesuit) line(c, "#3b3654", 8, -12, -83, 10, -83);

      // ランドセルのかぶせと二つのびょう
      c.save();
      c.translate(2, -78);
      c.rotate(tilt * .25);
      fill("#15152b", "M-17 2 Q-16 -5 -1 -6 Q14 -6 15 1 L16 32 Q13 38 -15 35 Z");
      fill(shade(c, -6, 33, bag, "#201a33"), "M-14 1 Q-12 -6 5 -5 Q14 -4 14 2 L13 28 Q1 32 -13 29 Z");
      edge("#e69a70ab", "M-15 21 L-15 1 Q-13 -5 3 -5", 1);
      edge("#dbadb055", "M-11 26 Q0 28 12 25", 1.3);
      if (id === "minaho" || id === "sora") {
        line(c, "#d5a36a", .9, 14, 6, 18, 14);
        oval(c, 18, 15, 1.8, 2, "#ffc56b");
      }
      for (const dx of [-9, 10]) oval(c, dx, 22, 1.15, 1.15, "#d69773");
      c.restore();

      c.translate(-4, -101);
      c.rotate(tilt);
      oval(c, -2, 1, 15, 17, "#7a4143");
      const blond = id === "yumi";
      oval(c, 0, -1, 17, 17, blond ? "#b76e47" : hair);
      edge(sun, "M-17 0 A17 17 0 0 1 0 -18");
      if (id === "kakeru" || id === "sou") {
        if (point) {
          fill(hair, "M-18 -3 L-21 -6 L-15 -9 L-18 -12 L-9 -15 L-11 -18 L-4 -17 L1 -22 L1 -17 L9 -19 L7 -13 L19 -6 L14 -6 L19 3 L12 6 L7 5 Z");
          edge(sun, "M-21 -6 L-15 -9 M-18 -12 L-9 -15 M-11 -18 L-4 -17 L1 -22");
        }
        fill(hair, "M-12 5 L16 1 L13 13 L10 11 L7 16 L5 14 L1 17 L-1 15 L-6 17 L-13 10 Z");
        oval(c, -12, 6, 3, 4, skin);
        if (point) {
          line(c, navy, 2, -19, 0, -12, 3);
          line(c, sun, 1, -20, 0, -19, 5);
        }
      } else if (blond) {
        for (const side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          fill("#975448", "M10 -7 C23 -13 26 -4 23 4 Q21 11 26 13 Q14 11 17 2 L13 4 Z");
          edge(sun, "M15 -8 Q26 -10 24 4 Q21 11 26 13");
          edge("#ffda8b", "M20 -6 Q30 -4 26 1 Q24 7 29 9 M19 4 Q17 8 21 10", .9);
          edge("#ad6545", "M15 -6 Q19 -15 24 -12 Q29 -9 25 -8", 2);
          line(c, "#5f3441", 3, 14, -7, 16, -1);
          c.restore();
        }
        edge("#e5aa66", "M-7 -15 Q-7 -29 4 -18 Q10 -22 11 -18", 2);
        edge("#ffd997", "M-15 -5 Q-11 -13 -4 -14 M-9 11 Q-4 16 3 14", 1);
      } else if (id === "minaho") {
        fill(hair, "M1 10 C18 4 11 26 21 31 Q14 31 12 28 Q11 32 5 35 Q8 28 1 10");
        line(c, "#c4675f", 3, 2, 14, 10, 11);
        edge(sun, "M-18 -5 Q-15 -15 -5 -17 M-15 5 L-15 10", 1);
      } else {
        if (id === "ayumi") {
          fill("#322039", "M-16 -4 Q-21 5 -17 18 Q-15 24 -22 28 Q-16 29 -12 25 Q-13 29 -16 32 Q-9 31 -6 27 Q-3 31 3 31 L1 28 Q9 33 19 29 Q15 27 15 24 Q18 26 23 24 Q16 21 18 13 L16 -6 Z");
          edge(sun, "M-16 -6 Q-20 7 -17 16 Q-15 24 -22 28");
        } else {
          fill(hair, "M-17 -3 Q-20 9 -17 17 L-14 21 L-13 16 L-10 20 Q-2 22 8 20 L11 17 L12 19 Q20 13 17 -2 Z");
          edge(sun, "M-17 -3 Q-20 9 -17 17");
        }
        if (id === "sora") edge("#89655d", "M-12 13 Q-15 17 -15 21 M16 6 Q17 13 19 14", 1);
        if (id === "okyou") {
          fill("#743648", "M-23 1 L-19 -5 Q-18 -17 -11 -20 Q-2 -24 10 -21 Q18 -19 19 -8 L23 2 Q1 -5 -23 1");
          edge(sun, "M-23 1 L-19 -5 Q-18 -17 -11 -20 Q-4 -23 5 -22");
          edge("#401f37", "M-22 1 Q-2 -6 22 2", 3);
        }
      }
      if (id === "okyou" || id === "sou") {
        oval(c, -16, 5, 2, 4, skin);
        line(c, navy, 1.6, -22, 1, -15, 4);
        line(c, sun, .9, -22, 1, -21, 5);
      }
      c.restore();
    }

    pupil("kakeru", 215, 356, 1.05, -.04, -.13, "#282640", "#47364e");
    pupil("minaho", 265, 351, .96, -.09, -.18, "#80565b", "#8c3446");
    pupil("sou", 310, 348, 1, .04, -.03, "#231e37", "#284064");
    pupil("okyou", 359, 347, .93, -.04, -.12, "#593448", "#71344f");
    pupil("yumi", 413, 342, 1.05, -.02, .12, "#3c4563", "#815339");
    pupil("sora", 465, 337, .97, .07, -.13, "#70617a", "#304263");
    pupil("ayumi", 513, 333, 1.02, -.06, -.26, "#655175", "#713650");
  }

  function cat(c, x, y, size, gold, t) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    const fur = gold ? "#462535" : "#141832";
    const rim = gold ? "#ffb863" : "#f3a77c";
    c.strokeStyle = fur;
    c.lineWidth = 6;
    c.lineCap = "round";
    c.beginPath();
    const side = gold ? -1 : 1;
    c.moveTo(6 * side, -5);
    c.bezierCurveTo(19 * side, 0, 32 * side, -4, 33 * side, 6 + Math.sin(t * 1.5) * 3);
    c.stroke();
    oval(c, 0, -14, 10, 16, fur);
    oval(c, 0, -5, 13, 7, fur);
    oval(c, -3, -30, 10, 9, fur);
    poly(c, fur, -12, -30, -12, -44, -4, -37, 0, -36, 7, -43, 6, -30);
    line(c, rim, 1.2, -12, -44, -12, -29);
    line(c, rim, 1, -12, -44, -5, -38);
    line(c, rim, 1.3, -7, -23, -10, -10);
    c.restore();
  }

  // おキョウとユミの間で朝日を浴びるリン。耳と長い毛の縁を照らす。
  function rin(c, t) {
    c.save();
    c.translate(383, 349);
    const stripe = "#442436", rim = "#ffc777";
    c.fillStyle = shade(c, -45, 1, "#a5573c", "#743842", "#52283b");
    c.fill(new Path2D(
      "M-13 -45 L-5 -39 Q-2 -40 1 -39 L8 -45 L7 -34 L10 -29 L7 -30 " +
      "L10 -25 L7 -26 Q11 -22 12 -15 L10 -17 Q17 -1 8 1 Q0 4 -11 1 " +
      "Q-17 -2 -12 -15 L-14 -14 L-10 -25 L-14 -24 L-11 -30 L-15 -29 L-12 -35 Z"
    ));
    c.fillStyle = stripe;
    c.fill(new Path2D(
      "M-7 -39 L-4 -32 L-4 -39 L-1 -35 L0 -39 L-2 -40 Z " +
      "M-10 -21 L-1 -28 L9 -22 L-1 -25 Z M-11 -13 L0 -21 L10 -15 L0 -18 Z " +
      "M-12 -5 L0 -14 L12 -7 L0 -10 Z"
    ));
    c.lineCap = "round";
    c.lineWidth = 1.25;
    c.strokeStyle = rim;
    c.stroke(new Path2D("M-14 -29 L-12 -35 L-13 -45 L-6 -40 M1 -39 L8 -45 M-10 -25 L-14 -14"));

    // ふさふさのしっぽだけを根元からゆっくり動かす。
    c.rotate(Math.sin(t * 1.4) * .08);
    c.fillStyle = "#713849";
    c.fill(new Path2D("M-6 -4 Q17 2 24 -8 Q30 -8 27 -2 Q16 11 -6 2 Z"));
    c.strokeStyle = stripe;
    c.lineWidth = 3;
    c.stroke(new Path2D("M5 -1 L4 3 M13 -1 L14 3 M20 -4 L22 0"));
    c.strokeStyle = "#bc6d56";
    c.lineWidth = 1;
    c.stroke(new Path2D("M-5 -4 Q17 2 24 -8"));
    c.restore();
  }

  function element(c, t) {
    const rng = random(1123);
    const pulse = Math.sin(t * 1.4);
    const r = 92 + 1.5 * pulse;
    c.save();
    c.translate(480, 207 + Math.sin(t * .74) * 5);
    light(c, 0, 0, 330, "#67aeff70");
    light(c, 0, 0, 215 + pulse * 10, "#c5f3ffa8");
    // 星の自転に重なるように光が巡る。奥側と手前側を分けて描く。
    function orbit(front) {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.rotate([-.29, .42, -.29][i]);
        const a = [313, 217, 282][i], b = [74, 63, 68][i];
        const start = front ? 0 : Math.PI;
        c.strokeStyle = ["#b9f5ff9e", "#ffdb9b91", "#83ceff68"][i];
        c.lineWidth = i === 0 ? 1.25 : .85;
        c.beginPath();
        c.ellipse(0, 0, a, b, 0, start, start + Math.PI);
        c.stroke();
        for (let j = 0; j < 6; j++) {
          const phi = (t * (.12 + .032 * i) + j * tau / 6 + .7 * i) % tau;
          if ((phi < Math.PI) !== front) continue;
          const x = a * Math.cos(phi), y = b * Math.sin(phi);
          if (j % 3 === 0) star(c, x, y, 5);
          else oval(c, x, y, 2, 2, i === 1 ? "#ffdfa5" : "#b6f7ff");
        }
        c.restore();
      }
    }
    orbit(false);
    for (let i = 0; i < 90; i++) {
      const a = rng() * tau + t * .04, d = 110 + rng() * 270;
      const x = d * Math.cos(a), y = .63 * d * Math.sin(a);
      const s = .6 + rng() ** 4 * 2;
      oval(c, x, y, s, s, i % 5 ? "#d1f6ffc2" : "#ffe8bc");
    }

    // 白い球の縁から光がほどける。表面のゆらぎは経過時間だけで決める。
    light(c, 0, 0, r * 1.62, "#fefffff5");
    const aura = c.createRadialGradient(0, 0, r - 1, 0, 0, r + 28);
    aura.addColorStop(0, "#ffffffed");
    aura.addColorStop(.25, "#d6edffa0");
    aura.addColorStop(1, "#93dfff00");
    oval(c, 0, 0, r + 28, r + 28, aura);
    const sphere = c.createRadialGradient(-28, -33, 8, 0, 0, r);
    sphere.addColorStop(0, "#ffffff");
    sphere.addColorStop(.42, "#fffffa");
    sphere.addColorStop(.76, "#ebf6ff");
    sphere.addColorStop(.95, "#bfdbff");
    sphere.addColorStop(1, "#fdffff");
    oval(c, 0, 0, r, r, sphere);
    c.save();
    c.clip();
    light(c, 42, 60, 82, "#ffdfe77a");
    light(c, -62, 36, 90, "#aeffff77");
    c.restore();
    for (let i = 0; i < 60; i++) {
      const a = rng() * tau + t * .08;
      const length = .3 + rng() * 1.1;
      c.beginPath();
      for (let j = 0; j <= 28; j++) {
        const angle = a + length * j / 28;
        const d = r - i % 15 + 3 * Math.sin(angle * 8 + t + i)
          + 4 * Math.cos(angle * 3 + t * .61 + i * 2);
        c.lineTo(d * Math.cos(angle), d * Math.sin(angle));
      }
      c.strokeStyle = "#ffffff65";
      c.lineWidth = .4 + 1.4 * rng();
      c.stroke();
    }
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.strokeStyle = "#ffffff";
    c.lineWidth = 2.4;
    c.stroke();
    star(c, -.86 * r, -.51 * r, 12 + 2 * pulse);
    star(c, .78 * r, .63 * r, 8 - pulse);
    orbit(true);
    c.restore();
  }

  return function drawEndingArt(ctx, scene, t = 0, reduced = false) {
    const time = reduced ? 1.5 : t;
    ctx.save();
    if (scene === "element") {
      layer(ctx, "stars", c => sky(c, scene));
      element(ctx, time);
    } else {
      const dawn = scene === "home";
      layer(ctx, dawn ? "dawn" : "night", c => horizon(c, dawn));
      water(ctx, time, dawn);
      if (dawn) {
        layer(ctx, "cottage", cottage);
        layer(ctx, "classmates", classmates);
        cat(ctx, 192, 358, 1.04, true, time);
        rin(ctx, time);
        cat(ctx, 534, 334, .96, false, time + 2);
      }
    }
    ctx.restore();
  };
})();
