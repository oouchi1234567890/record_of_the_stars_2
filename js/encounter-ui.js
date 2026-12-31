// 星のきろく2 — 出撃中の敵情報とボスの戦闘表示
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const syncEncounter = (() => {
  const byId = id => document.getElementById(id);
  const hud = byId("bossHud");
  const warning = byId("bossWarning");
  const signal = byId("bossSignal");
  let previousManager, previousLanguage, previousBoss;

  function renderTypes(list, types) {
    list.replaceChildren();
    for (const type of types) {
      const item = document.createElement("li");
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.style.backgroundColor = list.id === "enemyRoster" ? BattleArt.color(type) : ENEMY_CONFIG[type].color;
      const text = document.createElement("span");
      text.dataset.i18n = "enemy." + type;
      text.textContent = I18n.t(text.dataset.i18n);
      item.append(dot, text);
      list.appendChild(item);
    }
  }
  renderTypes(byId("specialList"), Object.keys(SPECIAL_ENEMIES));

  return game => {
    const manager = game.enemyManager;
    const boss = manager.boss;
    const playing = game.state === GameState.PLAYING;
    if (manager !== previousManager || boss !== previousBoss || I18n.language !== previousLanguage) {
      previousManager = manager;
      previousBoss = boss;
      previousLanguage = I18n.language;
      hud.hidden = byId("bossGuide").hidden = !boss;
      byId("flightRoute").hidden = byId("enemyGuide").hidden = !!boss;
      if (boss) {
        hud.style.setProperty("--hull", boss.color);
        byId("bossName").textContent = byId("incomingName").textContent = boss.name;
        byId("bossHint").textContent = I18n.t("boss." + boss.id + ".hint");
      } else {
        const types = [...new Set(manager.spawnEvents.map(e => e.type))].filter(type => type !== "boss");
        types.sort((a, b) => Number(!!SPECIAL_ENEMIES[b]) - Number(!!SPECIAL_ENEMIES[a]));
        renderTypes(byId("enemyRoster"), types.slice(0, 4));
      }
    }
    const jammed = playing && game.isJammed(game.player.x, game.player.y);
    byId("jamAlert").hidden = !jammed;
    warning.hidden = !playing || !boss || boss.mode !== "intro";
    if (!boss) return;

    hud.dataset.phase = boss.phase;
    hud.classList.toggle("exposed", boss.exposed && !boss.dead);
    byId("bossPhase").textContent = "PHASE 0" + boss.phase;
    byId("bossHp").textContent = boss.hp + " / " + boss.maxHp;
    byId("bossFill").style.width = 100 * boss.hp / boss.maxHp + "%";

    const key = boss.dead ? "down" : boss.mode === "intro" ? "warning" :
      boss.exposed ? "open" : boss.mode === "attack" ? boss.attack : boss.mode;
    const text = I18n.t("boss." + key, { attack: I18n.t("boss." + boss.attack) });
    if (signal.textContent !== text) {
      signal.textContent = text;
      signal.dataset.mode = key;
    }
  };
})();
