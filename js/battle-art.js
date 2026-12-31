// 星のきろく2 — 戦闘専用の輪郭。格納庫・図鑑の機体イラストとは独立して描く。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const BattleArt = (() => {
  const turn = 2 * Math.PI;
  // 元の外装の左右幅の半分・機首・後端。噴射炎は寸法に含めない。
  const ships = {
    shin:   { half: 13,    nose: -14,    tail: 9,    color: "#528fff" },
    miho:   { half: 13.5,  nose: -13.75, tail: 9.5,  color: "#36f6cf" },
    kakeru: { half: 11.25, nose: -14,    tail: 9.75, color: "#ffbd43" },
  };
  const colors = {
    scout: "#ff565d", mini: "#ff8670", driller: "#ff375c", splitter: "#e080ff",
    shielder: "#b396ff", sniper: "#ff5282", carrier: "#ffac47", mirror: "#ff486e",
  };

  function color(type) {
    return colors[type] || ENEMY_CONFIG[type].color;
  }

  // 数値なら半径、配列なら外周の頂点列。閉じたパスの内側には光彩も描かない。
  function trace(ctx, shape) {
    if (typeof shape === "number") {
      ctx.moveTo(shape, 0);
      ctx.arc(0, 0, shape, 0, turn);
    } else {
      ctx.moveTo(shape[0], shape[1]);
      for (let i = 2; i < shape.length; i += 2) ctx.lineTo(shape[i], shape[i + 1]);
    }
    ctx.closePath();
  }

  function outline(ctx, shape, tint, width, reduced) {
    ctx.save();
    ctx.lineJoin = "round";
    // 外側だけをクリップし、明るい雲の上でも細い暗縁が残るようにする。
    ctx.save();
    ctx.beginPath();
    ctx.rect(-96, -96, 192, 192);
    trace(ctx, shape);
    ctx.clip("evenodd");
    ctx.beginPath();
    trace(ctx, shape);
    ctx.lineWidth = width + 2;
    ctx.strokeStyle = "#020a20b8";
    if (!reduced) {
      ctx.shadowColor = tint;
      ctx.shadowBlur = width * 3.8;
    }
    ctx.stroke();
    ctx.restore();
    ctx.lineWidth = width;
    ctx.strokeStyle = tint;
    ctx.stroke();
    ctx.lineWidth = width * .48;
    ctx.strokeStyle = "#ffffff58";
    ctx.stroke();
    ctx.restore();
  }

  function ship(ctx, pilot, reduced, echo = false) {
    const { half, nose, tail, color } = ships[pilot.ship];
    const tint = echo ? "#6dffae" : color;
    const width = 2.4;
    const inset = width / 2 - .3;
    const edge = half - inset;
    if (!reduced && pilot.thrust > .01) {
      ctx.save();
      const end = tail + 4 + 9 * pilot.thrust;
      const trail = ctx.createLinearGradient(0, tail, 0, end);
      trail.addColorStop(0, tint);
      trail.addColorStop(1, tint + "00");
      ctx.globalAlpha *= pilot.thrust;
      ctx.strokeStyle = trail;
      ctx.shadowColor = tint;
      ctx.shadowBlur = 5;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, tail);
      ctx.lineTo(0, end);
      ctx.stroke();
      ctx.restore();
    }
    const flash = !reduced && pilot.shotGlow > .65;
    outline(ctx, [0, nose + inset, edge, tail - inset, -edge, tail - inset],
      flash ? "#dcfbff" : tint, width, reduced);
  }

  // 通常機と特殊機は従来どおり半径12の座標系を使う。
  function drone(ctx, enemy, reduced) {
    const heading = Math.atan2(CORE_CONFIG.y - enemy.y, CORE_CONFIG.x - enemy.x);
    const tint = enemy.hitTimer > 0 && !reduced ? "#fff7e7" : color(enemy.type);
    const width = 2.6;
    ctx.save();
    switch (enemy.type) {
      case "shielder": {
        const side = 12.125;
        const box = [-side,-side, side,-side, side,side, -side,side];
        // 耐久が減った分だけ四辺の明るさを落とす。
        if (enemy.hp < enemy.maxHp) {
          outline(ctx, box, "#665680", width, true);
          const perimeter = 8 * side;
          ctx.setLineDash([perimeter * enemy.hp / enemy.maxHp, perimeter]);
        }
        outline(ctx, box, tint, width, reduced);
        break;
      }
      case "driller":
        ctx.rotate(heading);
        outline(ctx, [16,0, -11,-8, -11,8], tint, width, reduced);
        break;
      case "splitter":
        if (!reduced) ctx.rotate(enemy.spin);
        ctx.setLineDash([18, 6.6]);
        ctx.lineDashOffset = 9;
        outline(ctx, [13.15,-4, -3,13.1, -10.15,-11.8], tint, width, reduced);
        break;
      case "sniper":
        ctx.rotate(enemy.beam?.angle ?? heading);
        outline(ctx, [-10,0, -5,-8, 12,-5, 12,5, -5,8], tint, width, reduced);
        break;
      case "repairer":
        outline(ctx, [-4,-11, 4,-11, 4,-4, 11,-4, 11,4, 4,4,
          4,11, -4,11, -4,4, -11,4, -11,-4, -4,-4], tint, width, reduced);
        break;
      case "stealth":
        ctx.rotate(heading);
        if (enemy.cloaked) {
          ctx.globalAlpha *= .68;
          ctx.setLineDash([4, 3]);
        }
        outline(ctx, [12,0, -8,-11, -8,11], tint, enemy.cloaked ? 1.6 : width, reduced);
        break;
      case "carrier":
        ctx.rotate(heading);
        outline(ctx, [-10,-8, 11.1,-8, 11.1,8, -10,8], tint, width, reduced);
        // 後辺の白い目盛りが残りの小型機数。
        ctx.beginPath();
        for (let i = enemy.launched; i < enemy.miniCapacity; i++) {
          const y = (i - (enemy.miniCapacity - 1) / 2) * 5;
          ctx.moveTo(-10, y - 1.5);
          ctx.lineTo(-10, y + 1.5);
        }
        ctx.strokeStyle = "#fff9da";
        ctx.lineWidth = width;
        ctx.stroke();
        break;
      case "jammer":
        ctx.scale(1, .84);
        outline(ctx, 10.5, enemy.jamming ? "#ffc2ef" : tint, 2.5, reduced);
        break;
      case "mirror":
        ctx.rotate(enemy.lastPilot?.angle ?? heading);
        outline(ctx, [12,0, -9,-11, -9,11], tint, width, reduced);
        break;
      default: // スカウトと分裂後の小型機
        ctx.rotate(heading + Math.PI / 2);
        outline(ctx, [0,-12, 11,9, -11,9], tint, width, reduced);
    }
    ctx.restore();
  }

  function boss(ctx, unit, reduced) {
    const tint = !reduced && unit.hitTimer > 0 ? "#ffffff" : unit.phase === 2 ? "#ff547c" : unit.color;
    for (const body of unit.bodies) {
      ctx.save();
      ctx.translate(body.x, body.y);
      ctx.scale(body.radius / 64, body.radius / 64);
      switch (unit.id) {
        case "gatekeeper":
          ctx.rotate(unit.angle);
          outline(ctx, [64,0, 32,56.3, -32,56.3, -64,0, -32,-56.3, 32,-56.3], tint, 3.4, reduced);
          break;
        case "ignis":
          ctx.rotate(unit.angle);
          outline(ctx, [65,0, -46.8,-50, -46.8,50], tint, 3.4, reduced);
          break;
        case "zero":
          outline(ctx, [0,-64, 61.2,0, 0,64, -61.2,0], tint, 3.4, reduced);
          break;
        case "graviton":
          ctx.scale(1, 1.0125);
          if (!reduced) ctx.rotate(unit.age * .47);
          ctx.setLineDash([118, turn * 62 / 3 - 118]);
          outline(ctx, 62, tint, 4, reduced);
          break;
        case "orbital":
          ctx.scale(1, .976);
          outline(ctx, 62, tint, 3.4, reduced);
          break;
        case "luna":
          outline(ctx, 61.5, tint, 3.4, reduced);
          break;
      }
      ctx.restore();
    }
  }

  function bit(ctx, tint, reduced) {
    outline(ctx, [9,0, -3,-6, -6,0, -3,6], tint, 1.8, reduced);
  }

  return { ship, drone, boss, bit, color };
})();
