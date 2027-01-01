// 星のきろく2 — 出撃機体と追加武装の案内
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const SHIP_KEY = "hoshiNoKiroku2Ship";
const PILOT_KEY = "hoshiNoKiroku2Pilot";

// 出撃画面は横幅300換算で、設定画の見出しを除いた正面の顔を並べる。
const PILOT_CROPS = {
  kakeru: [28, 26, 74],
  minaho: [33, 26, 70],
  sou: [36, 26, 67],
  okyou: [33, 26, 71],
  yumi: [24, 26, 72],
  ayumi: [11, 25, 138],
  sora: [36, 26, 63],
};

function pilotLabel(id) {
  const pilot = FAMILY[id];
  return I18n.t("hangar.pilotName", { name: translated(pilot.name), age: pilot.age });
}

function gearHint(weapon) {
  const key = { laser: "unlockLaser", missile: "unlockMissile", bit: "unlockBit" };
  return I18n.t("hangar." + key[weapon]);
}

function createHangar() {
  const pilots = document.getElementById("pilotChoices");
  const choices = document.getElementById("shipChoices");
  const guide = document.getElementById("armoryGuide");
  const selector = document.getElementById("hangar");
  const t = key => I18n.t("hangar." + key);
  let pilot;
  let ship;

  function node(tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  }

  function selectPilot(id, preview = true) {
    pilot = id;
    for (const button of pilots.children) {
      const selected = button.dataset.pilot === id;
      button.setAttribute("aria-pressed", selected);
      button.tabIndex = selected ? 0 : -1;
    }
    document.getElementById("pilotName").textContent = pilotLabel(id);
    document.getElementById("pilotRole").textContent = translated(FAMILY[id].role);
    document.getElementById("pilotTheme").textContent = translated(FAMILY[id].theme);
    document.getElementById("launchPilot").replaceChildren(portrait(id), translated(FAMILY[id].name));
    if (preview) BackgroundMusic.play(id);
  }

  function select(id) {
    ship = id;
    const spec = SHIP_TYPES[id];
    selector.style.setProperty("--ship-color", spec.color);
    for (const button of choices.children) {
      button.setAttribute("aria-pressed", button.dataset.ship === id);
    }
    const stats = document.getElementById("shipStats");
    stats.replaceChildren();
    for (const key of ["speed", "rate", "energy"]) {
      const value = key === "energy" ? spec.energy : Math.round(spec[key] * 100) + "%";
      const stat = node("span", t(key));
      stat.append(node("b", String(value)));
      stats.append(stat);
    }
    document.getElementById("shipSpecial").textContent = t(id + "Info");
  }

  function open(story) {
    const savedPilot = readSetting(PILOT_KEY);
    pilots.replaceChildren();
    for (const id of PILOT_IDS) {
      const button = node("button");
      button.type = "button";
      button.dataset.pilot = id;
      button.setAttribute("aria-label", pilotLabel(id));
      button.append(portrait(id, PILOT_CROPS[id]), node("span", translated(FAMILY[id].name)));
      button.addEventListener("click", () => selectPilot(id));
      pilots.append(button);
    }
    selectPilot(PILOT_IDS.includes(savedPilot) ? savedPilot : PILOT_IDS[0], !story);

    const saved = readSetting(SHIP_KEY);
    choices.replaceChildren();
    for (const [id, spec] of Object.entries(SHIP_TYPES)) {
      const button = node("button");
      button.type = "button";
      button.dataset.ship = id;
      button.style.setProperty("--accent", spec.color);
      const canvas = node("canvas");
      canvas.width = 450;
      canvas.height = 324;
      canvas.setAttribute("aria-hidden", "true");
      const ctx = canvas.getContext("2d");
      ctx.translate(canvas.width / 2, canvas.height * 0.47);
      ctx.scale(canvas.height / 34, canvas.height / 34);
      drawShip(ctx, id, { preview: true, reduced: true });
      button.append(canvas, node("b", spec.name), node("span", t(id)));
      button.addEventListener("click", () => select(id));
      choices.append(button);
    }
    select(Object.hasOwn(SHIP_TYPES, saved) ? saved : "shin");
    const level = armoryLevel(story);
    document.getElementById("gearCount").textContent = story
      ? I18n.t("hangar.progress", { n: MemoryLog.count }) : t("free");
    guide.replaceChildren();
    ADVANCED_WEAPONS.forEach((weapon, index) => {
      const row = node("div");
      const ready = index < level;
      row.className = ready ? "equipped" : "locked";
      row.append(node("b", I18n.t("weapon." + weapon)), node("span", t(weapon)),
        node("small", ready ? "✓ " + t("active") : gearHint(weapon)));
      guide.append(row);
    });
  }

  function moveSelection(group, event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const buttons = Array.from(group.children);
    const current = buttons.findIndex(button => button.getAttribute("aria-pressed") === "true");
    const next = buttons[(current + step + buttons.length) % buttons.length];
    next.click();
    next.focus();
  }

  // 出撃画面を開いた直後は、見出しにフォーカスがあっても左右で選べる。
  document.getElementById("panelTitle").addEventListener("keydown", event => {
    if (!pilots.closest("[hidden]")) moveSelection(pilots, event);
  });
  for (const group of [pilots, choices]) {
    group.addEventListener("keydown", event => moveSelection(group, event));
  }
  return {
    open,
    confirmSelection() {
      writeSetting(SHIP_KEY, ship);
      writeSetting(PILOT_KEY, pilot);
      return { ship, pilot };
    },
  };
}

function renderLoadout(game, buttons) {
  const photo = document.getElementById("pilotPortrait");
  if (photo.dataset.pilotId !== game.pilot) {
    photo.dataset.pilotId = game.pilot;
    photo.replaceChildren(portrait(game.pilot));
  }
  document.getElementById("pilotDisplay").textContent = pilotLabel(game.pilot);
  const display = document.getElementById("shipDisplay");
  const spec = SHIP_TYPES[game.player.ship];
  display.style.color = spec.color;
  display.textContent = spec.name;
  for (const button of buttons) {
    const weapon = button.dataset.weapon;
    const index = ADVANCED_WEAPONS.indexOf(weapon);
    if (index < 0) continue;
    button.disabled = !game.canEquip(weapon);
    button.querySelector("em").textContent = button.disabled
      ? I18n.t("hangar.required", { n: [1, 3, 6][index] })
      : I18n.t("weapon.price", { cost: ENERGY_CONFIG.costs[weapon] });
    button.title = button.disabled ? gearHint(weapon) : I18n.t("instructions." + weapon);
  }
}

function syncSupport(game) {
  const status = document.getElementById("supportStatus");
  const active = [];
  if (game.barrier > 0) active.push(I18n.t("hangar.shield", { s: game.barrier.toFixed(1) }));
  if (game.player.bitTime > 0) active.push(I18n.t("hangar.bits", { s: game.player.bitTime.toFixed(1) }));
  const fallback = game.player.ship === "miho" ? I18n.t("hangar.help")
    : game.player.ship === "kakeru" ? I18n.t("hangar.boost") : "";
  const text = active.join("　") || fallback;
  if (status.textContent !== text) {
    status.textContent = text;
    status.hidden = !text;
    status.classList.toggle("support-on", active.length > 0);
  }
}
