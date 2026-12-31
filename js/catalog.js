// 星のきろく2 — 敵機図鑑。戦闘を始めずに機体の描画だけを利用する。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const { renderCatalog, catalogName, catalogArt } = (() => {
  let selected = "gatekeeper";
  const local = (ja, en) => I18n.language === "ja" ? ja : en;
  const drones = {
    scout: ["スカウト", "Scout", "蛇行しながら発砲する。弾を撃ち消しながら編隊の先頭を狙おう。", "Weaves and fires as it approaches. Shoot down its bullets and target the lead drone."],
    shielder: ["シールド機", "Shielder", "紫の正方形の明るい部分が残りの耐久を示す。コアに直進するので、早めに集中攻撃しよう。", "The bright part of the purple square shows remaining HP. Focus fire before it reaches the core."],
    driller: ["ドリル機", "Driller", "コアへ一気に突進する。接触時の損害が最も大きい。近くに移動して優先的に狙おう。", "Rushes the core and deals the most damage on contact. Move closer so your weapons lock on."],
    splitter: ["分裂機", "Splitter", "撃破すると小型機が2機飛び出す。コアから離れた位置で倒し、拡散弾で追撃しよう。", "Splits into two small drones on destruction. Engage far from the core, then switch to spread shots."],
    mini: ["小型機", "Mini", "分裂機やキャリアから現れる。小さく素早いので、近くに集まったところでEMPを放とう。", "Emerges from a Splitter or Carrier. Use EMP when these fast drones bunch up nearby."],
    sniper: ["スナイパー", "Sniper", "射線を固定し、レーザーを一度放つ。破線が見えたら線と直角に移動しよう。", "Locks its aim before firing one laser. Move perpendicular to the dashed line as soon as it appears."],
    repairer: ["リペアラー", "Repairer", "傷ついた周囲の敵を1機ずつ修復する。黄緑の十字を目印に先に倒そう。", "Repairs one damaged drone at a time. Find the green cross and destroy it first."],
    stealth: ["ステルス", "Stealth", "潜伏すると自動照準から外れる。破線の輪郭を追い、接近されたらEMPで姿を暴こう。", "Drops out of auto-aim while cloaked. Follow the dashed outline and use EMP at close range."],
    carrier: ["キャリア", "Carrier", "小型機はストーリーで最大2機、ほかのモードで最大3機。白い目盛りが残りの機数を示す。放出前に仕留めよう。", "Launches up to two Minis in Story and three in other modes. The white marks show how many remain. Strike before launch."],
    jammer: ["ジャマー", "Jammer", "ピンクの円内では照準が乱れ、弾は機首の方向へ飛ぶ。円外に離れるかEMPで妨害を止めよう。", "Inside its pink field your shots fire straight ahead. Leave the field or use EMP to restore auto-aim."],
    mirror: ["ミラー", "Mirror", "赤みの強いピンクの三角形が目印。こちらの動きを左右反転して追い、やがてコアへ向かう。", "Look for a rose-red triangle. It mirrors your movement left to right, then heads for the core."],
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
    // 戦闘と同じ輪郭を静止した状態で描く。実体を作らず、出現音や乱数を発生させない。
    const reduced = document.getElementById("reducedEffects").checked;
    const boss = BOSS_TYPES[id];
    if (boss) {
      const bodies = id === "luna"
        ? [{ x: -19, y: 0, radius: 24 }, { x: 19, y: 0, radius: 24 }]
        : [{ x: 0, y: 0, radius: 42 }];
      BattleArt.boss(ctx, {
        id, bodies, color: boss.color, phase: 1, age: 0, angle: id === "ignis" ? -0.34 : 0,
      }, reduced);
    } else {
      // 左下からコアに向かう姿。戦闘用の機体座標は半径12を基準とする。
      const zoom = (id === "mini" ? 22 : 34) / 12;
      ctx.scale(zoom, zoom);
      const hp = ENEMY_CONFIG[id].hp;
      BattleArt.drone(ctx, {
        type: id, x: 0, y: CANVAS_HEIGHT, hp, maxHp: hp, spin: 0,
        miniCapacity: 2, launched: 0,
      }, reduced);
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
