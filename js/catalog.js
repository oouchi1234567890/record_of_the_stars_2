// 星のきろく2 — 敵機図鑑。戦闘を始めずに機体の描画だけを利用する。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const { renderCatalog, catalogName, catalogArt } = (() => {
  let selected = "gatekeeper";
  const local = (ja, en) => I18n.language === "ja" ? ja : en;
  const drones = {
    scout: ["スカウト", "Scout", "蛇行しながら発砲する。弾を撃ち消しながら編隊の先頭を狙おう。", "Weaves and fires as it approaches. Shoot down its bullets and target the lead drone."],
    shielder: ["シールド機", "Shielder", "厚い装甲でコアに直進する。外周の耐久リングを見ながら早めに集中攻撃しよう。", "Slow and heavily armored. Watch the outer health ring and focus fire before it reaches the core."],
    driller: ["ドリル機", "Driller", "コアへ一気に突進する。接触時の損害が最も大きい。近くに移動して優先的に狙おう。", "Rushes the core and deals the most damage on contact. Move closer so your weapons lock on."],
    splitter: ["分裂機", "Splitter", "撃破すると小型機が2機飛び出す。コアから離れた位置で倒し、拡散弾で追撃しよう。", "Splits into two small drones on destruction. Engage far from the core, then switch to spread shots."],
    mini: ["小型機", "Mini", "分裂機やキャリアから現れる。小さく素早いので、近くに集まったところでEMPを放とう。", "Emerges from a Splitter or Carrier. Use EMP when these fast drones bunch up nearby."],
    sniper: ["スナイパー", "Sniper", "射線を固定し、レーザーを一度放つ。破線が見えたら線と直角に移動しよう。", "Locks its aim before firing one laser. Move perpendicular to the dashed line as soon as it appears."],
    repairer: ["リペアラー", "Repairer", "傷ついた周囲の敵を1機ずつ修復する。黄緑の十字を目印に先に倒そう。", "Repairs one damaged drone at a time. Find the green cross and destroy it first."],
    stealth: ["ステルス", "Stealth", "潜伏すると自動照準から外れる。破線の輪郭を追い、接近されたらEMPで姿を暴こう。", "Drops out of auto-aim while cloaked. Follow the dashed outline and use EMP at close range."],
    carrier: ["キャリア", "Carrier", "小型機はストーリーで最大2機、ほかのモードで最大3機。白い目盛りが残りの機数を示す。放出前に仕留めよう。", "Launches up to two Minis in Story and three in other modes. The white marks show how many remain. Strike before launch."],
    jammer: ["ジャマー", "Jammer", "ピンクの円内では照準が乱れ、弾は機首の方向へ飛ぶ。円外に離れるかEMPで妨害を止めよう。", "Inside its pink field your shots fire straight ahead. Leave the field or use EMP to restore auto-aim."],
    mirror: ["ミラー", "Mirror", "こちらの動きを左右反転して追い、やがてコアへ向かう。赤いセンサーが目印。", "Copies your movement with left and right reversed, then heads for the core. Look for the red sensor."],
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function art(id, large = false) {
    const canvas = element("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = canvas.height = large ? 360 : 100;
    const ctx = canvas.getContext("2d");
    ctx.scale(canvas.width / 100, canvas.height / 100);
    ctx.translate(50, 50);
    if (BOSS_TYPES[id]) {
      const twin = id === "luna" ? { x: 20, y: 0, radius: 28 } : null;
      drawBossHull(ctx, {
        id, x: twin ? -20 : 0, y: 0, radius: twin ? 28 : 43, twin,
        phase: 1, age: 1, angle: id === "ignis" ? -0.34 : 0,
      });
    } else {
      // 生成時の乱数や警告音を避け、描画だけに必要な値を渡す。
      const prototype = SPECIAL_ENEMIES[id] ? SpecialEnemy.prototype : Enemy.prototype;
      const data = ENEMY_CONFIG[id];
      const drone = Object.assign(Object.create(prototype), data, {
        type: id, x: 0, y: 0, maxHp: data.hp, launched: 0, activeTime: 0,
      });
      const zoom = (id === "mini" ? 22 : 34) / drone.radius;
      ctx.scale(zoom, zoom);
      ctx.rotate(-Math.atan2(CORE_CONFIG.y, CORE_CONFIG.x) - 0.38);
      drone.drawModel(ctx, true);
    }
    return canvas;
  }

  function catalogName(id) {
    return BOSS_TYPES[id]?.name || local(drones[id][0], drones[id][1]);
  }

  function renderCatalog(target) {
    if (target) selected = target;
    const page = document.getElementById("catalogPage");
    const index = element("div", "catalog-index");
    const detail = element("article", "catalog-detail");
    detail.setAttribute("aria-live", "polite");
    const groups = [
      [local("通常機", "Standard drones"), Object.keys(drones).filter(id => !SPECIAL_ENEMIES[id])],
      [local("特殊機", "Special drones"), STORY_STAGES.map(stage => stage.special)],
      [local("大型兵器", "Bosses"), STORY_STAGES.map(stage => stage.boss)],
    ];
    const buttons = [];
    let showSelected;
    function select(id, group, stage, name) {
      selected = id;
      for (const button of buttons) button.setAttribute("aria-pressed", button.dataset.enemy === id);
      const boss = BOSS_TYPES[id];
      const data = boss || ENEMY_CONFIG[id];
      const portrait = element("div", "catalog-portrait");
      portrait.append(art(id, true));
      const info = element("div", "catalog-info");
      const location = stage ? group + "　/　" + I18n.t("stage." + stage.id + ".place") : group;
      const hint = boss ? I18n.t("boss." + id + ".hint") : local(drones[id][2], drones[id][3]);
      const attack = boss ? boss.attacks.map(a => I18n.t("boss." + a)).join(" · ")
        : local("コア損害 ", "Core damage ") + data.coreDamage;
      info.append(
        element("div", "catalog-group", location),
        element("h3", "", name),
        element("div", "catalog-stats", local("基礎耐久 ", "Base HP ") + data.hp + "　/　" + attack),
      );
      detail.replaceChildren(portrait, info, element("p", "", hint));
    }

    for (const [group, ids] of groups) {
      const row = element("div", "catalog-row");
      index.append(element("h3", "catalog-group", group), row);
      for (const id of ids) {
        const boss = BOSS_TYPES[id];
        const stage = STORY_STAGES.find(s => s.special === id || s.boss === id);
        const name = catalogName(id);
        const button = element("button");
        const label = boss ? I18n.t("stage." + stage.id + ".place") : name;
        button.type = "button";
        button.dataset.enemy = id;
        button.title = name;
        button.setAttribute("aria-label", boss ? label + " " + name : name);
        button.append(art(id), element("span", "", label));
        const show = () => select(id, group, stage, name);
        if (id === selected) showSelected = show;
        button.addEventListener("click", show);
        row.append(button);
        buttons.push(button);
      }
    }
    page.replaceChildren(index, detail);
    showSelected();
  }

  return { renderCatalog, catalogName, catalogArt: art };
})();
