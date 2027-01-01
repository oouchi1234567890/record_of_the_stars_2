// 星のきろく2 — 敵機図鑑。戦闘を始めずに機体の描画だけを利用する。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const { renderCatalog, catalogName, catalogArt } = (() => {
  let selected = "gatekeeper";
  const local = (...labels) => translated(labels);
  const drones = {
    scout: [
      ["スカウト", "Scout", "Éclaireur", "Explorador"],
      ["蛇行しながら発砲する。弾を撃ち消しながら編隊の先頭を狙おう。", "Weaves and fires as it approaches. Shoot down its bullets and target the lead drone.", "Il s’approche en zigzaguant et tire. Intercepte ses tirs et vise le drone de tête.", "Se acerca en zigzag mientras dispara. Destruye sus proyectiles y apunta al dron que va al frente."],
    ],
    shielder: [
      ["シールド機", "Shielder", "Blindé", "Blindado"],
      ["紫の正方形の明るい部分が残りの耐久を示す。コアに直進するので、早めに集中攻撃しよう。", "The bright part of the purple square shows remaining HP. Focus fire before it reaches the core.", "La partie lumineuse du carré violet indique les PV restants. Concentre tes tirs sur lui avant qu’il atteigne le cœur.", "La zona brillante del cuadrado morado indica cuántos PV le quedan. Concentra tus disparos en él antes de que llegue al núcleo."],
    ],
    driller: [
      ["ドリル機", "Driller", "Foreur", "Taladro"],
      ["コアへ一気に突進する。接触時の損害が最も大きい。近くに移動して優先的に狙おう。", "Rushes the core and deals the most damage on contact. Move closer so your weapons lock on.", "Il fonce sur le cœur. C’est le drone qui fait le plus de dégâts au contact. Rapproche-toi pour que tes armes le prennent pour cible.", "Embiste el núcleo y causa el mayor daño por contacto. Acércate para que tus armas fijen el blanco."],
    ],
    splitter: [
      ["分裂機", "Splitter", "Diviseur", "Divisor"],
      ["撃破すると小型機が2機飛び出す。コアから離れた位置で倒し、拡散弾で追撃しよう。", "Splits into two small drones on destruction. Engage far from the core, then switch to spread shots.", "Une fois détruit, il libère deux petits drones. Attaque-le loin du cœur, puis passe au tir en éventail.", "Al caer, libera dos drones pequeños. Derríbalo lejos del núcleo y cambia al disparo en abanico."],
    ],
    mini: [
      ["小型機", "Mini", "Mini", "Mini"],
      ["分裂機やキャリアから現れる。小さく素早いので、近くに集まったところでEMPを放とう。", "Emerges from a Splitter or Carrier. Use EMP when these fast drones bunch up nearby.", "Il sort d’un diviseur ou d’un porte-drones. Ces petits drones sont rapides. Utilise l’EMP quand ils se regroupent près de toi.", "Sale de un Divisor o de un Portador. Usa el EMP cuando varios de estos drones veloces se agrupen cerca de ti."],
    ],
    sniper: [
      ["スナイパー", "Sniper", "Sniper", "Tirador"],
      ["射線を固定し、レーザーを一度放つ。破線が見えたら線と直角に移動しよう。", "Locks its aim before firing one laser. Move perpendicular to the dashed line as soon as it appears.", "Il verrouille sa cible avant de tirer un seul rayon laser. Dès que la ligne pointillée apparaît, déplace-toi perpendiculairement à celle-ci.", "Fija la mira antes de lanzar un único rayo láser. En cuanto aparezca la línea discontinua, muévete en dirección perpendicular a ella."],
    ],
    repairer: [
      ["リペアラー", "Repairer", "Réparateur", "Reparador"],
      ["傷ついた周囲の敵を1機ずつ修復する。黄緑の十字を目印に先に倒そう。", "Repairs one damaged drone at a time. Find the green cross and destroy it first.", "Il répare les drones endommagés un par un. Repère sa croix verte et détruis-le en priorité.", "Repara los drones dañados de uno en uno. Busca la cruz verde y derríbalo primero."],
    ],
    stealth: [
      ["ステルス", "Stealth", "Furtif", "Furtivo"],
      ["潜伏すると自動照準から外れる。破線の輪郭を追い、接近されたらEMPで姿を暴こう。", "Drops out of auto-aim while cloaked. Follow the dashed outline and use EMP at close range.", "Il échappe à la visée automatique quand il se camoufle. Suis son contour en pointillé et utilise l’EMP de près pour le révéler.", "Cuando se camufla, la mira automática lo pierde de vista. Sigue su contorno discontinuo y usa el EMP de cerca."],
    ],
    carrier: [
      ["キャリア", "Carrier", "Porte-drones", "Portador"],
      ["小型機はストーリーで最大2機、ほかのモードで最大3機。白い目盛りが残りの機数を示す。放出前に仕留めよう。", "Launches up to two Minis in Story and three in other modes. The white marks show how many remain. Strike before launch.", "Il libère jusqu’à deux Minis dans l’histoire et trois dans les autres modes. Les marques blanches indiquent combien il en reste. Frappe avant le décollage !", "Lanza hasta dos Minis en el modo historia y tres en los demás modos. Las marcas blancas indican cuántos le quedan. Derríbalo antes de que los suelte."],
    ],
    jammer: [
      ["ジャマー", "Jammer", "Brouilleur", "Inhibidor"],
      ["ピンクの円内では照準が乱れ、弾は機首の方向へ飛ぶ。円外に離れるかEMPで妨害を止めよう。", "Inside its pink field your shots fire straight ahead. Leave the field or use EMP to restore auto-aim.", "Dans son champ rose, tes tirs partent droit devant toi. Sors du champ ou utilise l’EMP pour rétablir la visée automatique.", "Dentro del campo rosa, tus disparos salen de frente. Sal de él o usa el EMP para recuperar la mira automática."],
    ],
    mirror: [
      ["ミラー", "Mirror", "Miroir", "Espejo"],
      ["赤みの強いピンクの三角形が目印。こちらの動きを左右反転して追い、やがてコアへ向かう。", "Look for a rose-red triangle. It mirrors your movement left to right, then heads for the core.", "Repère le triangle rose vif. Il reproduit tes mouvements en inversant la gauche et la droite, puis se dirige vers le cœur.", "Busca el triángulo de color rosa intenso. Imita tus movimientos invirtiendo la izquierda y la derecha. Después se dirige al núcleo."],
    ],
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
    return BOSS_TYPES[id]?.name || translated(drones[id][0]);
  }

  function renderCatalog(target) {
    if (target) selected = target;
    const page = document.getElementById("catalogPage");
    const index = element("div", "catalog-index");
    const detail = element("article", "catalog-detail");
    detail.setAttribute("aria-live", "polite");
    const groups = [
      [local("通常機", "Standard drones", "Drones classiques", "Drones normales"), Object.keys(drones).filter(id => !SPECIAL_ENEMIES[id])],
      [local("特殊機", "Special drones", "Drones spéciaux", "Drones especiales"), STORY_STAGES.map(stage => stage.special)],
      [local("大型兵器", "Bosses", "Boss", "Jefes"), STORY_STAGES.map(stage => stage.boss)],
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
      const hint = boss ? I18n.t("boss." + id + ".hint") : translated(drones[id][1]);
      const attack = boss ? boss.attacks.map(a => I18n.t("boss." + a)).join(" · ")
        : local("コア損害 ", "Core damage ", "Dégâts au cœur ", "Daño al núcleo ") + data.coreDamage;
      info.append(
        element("div", "catalog-group", location),
        element("h3", "", name),
        element("div", "catalog-stats", local("基礎耐久 ", "Base HP ", "PV de base ", "PV base ") + data.hp + "　/　" + attack),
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
