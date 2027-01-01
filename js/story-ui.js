// 星のきろく2 — 航路、セーブ内容、ステージリザルトの表示
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function stageText(number, field) {
  return I18n.t("stage." + STORY_STAGES[number - 1].id + "." + field);
}

function stageCode(number) {
  return "STAGE " + String(number).padStart(2, "0");
}

function renderRoute(list, current, complete = false) {
  list.replaceChildren();
  STORY_STAGES.forEach(({ id }, index) => {
    const item = document.createElement("li");
    const number = index + 1;
    item.className = id;
    if (number < current || complete) item.classList.add("passed");
    else if (number === current) item.setAttribute("aria-current", "step");
    item.textContent = stageText(number, "place");
    item.title = stageCode(number) + " · " + stageText(number, "name");
    list.appendChild(item);
  });
}

function renderLoadRecord(record) {
  const stage = Math.floor((record.wave - 1) / WAVES_PER_STAGE) + 1;
  const wave = (record.wave - 1) % WAVES_PER_STAGE + 1;
  renderRoute(document.getElementById("titleRoute"), stage, record.complete);
  document.getElementById("loadStage").textContent =
    stageCode(stage) + "   ·   " + stageText(stage, "name") + "   /   WAVE " + wave;
  document.getElementById("loadOperator").textContent =
    record.name + "   /   " + pilotLabel(record.pilot) + "   /   " + SHIP_TYPES[record.ship].name +
    "   /   " + I18n.t("difficulty." + record.difficulty) +
    "   /   " + I18n.t("weapon." + record.weapon);
  document.getElementById("loadStats").textContent = I18n.t("save.stats", {
    score: record.score, lives: record.lives, core: record.coreHp, count: record.upgrades.length,
  });
  document.getElementById("loadBrief").textContent =
    record.complete ? I18n.t("stage.final") :
    wave === WAVES_PER_STAGE ? I18n.t("boss.load", { boss: BOSS_TYPES[STORY_STAGES[stage - 1].boss].name })
      + "　" + I18n.t("boss." + STORY_STAGES[stage - 1].boss + ".hint") :
    stageText(stage, "brief");
  const brief = document.getElementById("loadBrief");
  brief.classList.toggle("inline-voice", record.complete);
  if (record.complete) addInlineVoice(brief, "home", I18n.t("ending.home"), { story: true });
  document.getElementById("loadNote").textContent =
    record.complete ? "" : I18n.t("save.restartNote");
  document.getElementById("loadButton").textContent =
    I18n.t(record.complete ? "ending.play" : "save.load");
}

function renderSaveStatus(el, game) {
  el.classList.toggle("failed", !game.saved);
  el.textContent = I18n.t(game.saved ? "save.saved" : StorySave.changed ? "save.changed" : "save.failed");
}

function renderStoryHud(game) {
  const bar = document.getElementById("flightBar");
  const limit = document.getElementById("waveLimit");
  const pause = document.getElementById("pauseStory");
  const retry = document.getElementById("retryButton");
  bar.hidden = limit.hidden = pause.hidden = !game.story;
  document.getElementById("retrySave").hidden = !game.story || game.saved;
  retry.textContent = I18n.t(game.story ? "save.retryWave" : "action.retry");
  if (!game.story) return;
  limit.textContent = " / " + String(WAVES_PER_STAGE).padStart(2, "0");
  document.getElementById("stageNumber").textContent = stageCode(game.stageNumber);
  document.getElementById("stageName").textContent = stageText(game.stageNumber, "name");
  renderRoute(document.getElementById("flightRoute"), game.stageNumber,
    game.state === GameState.STORY_CLEAR);
  renderSaveStatus(document.getElementById("saveState"), game);
  pause.textContent = I18n.t(game.saved ? "save.pause" : StorySave.changed ? "save.changed" : "save.failureNote");
}

function renderStageReport(game, screen) {
  const last = game.state === GameState.STORY_CLEAR;
  screen.querySelector(".report-score").textContent =
    I18n.t("stage.score", { score: game.score, bonus: game.lastWaveBonus });
  renderRoute(screen.querySelector(".route"), game.stageNumber + 1, last);
  renderSaveStatus(screen.querySelector(".save-status"), game);
  screen.querySelector(".retry-save").hidden = game.saved;
  if (last) return;
  const next = game.stageNumber + 1;
  document.getElementById("clearedNumber").textContent = stageCode(game.stageNumber) + "  CLEAR";
  document.getElementById("clearedName").textContent = stageText(game.stageNumber, "name");
  document.getElementById("nextLocation").textContent =
    "NEXT   /   " + stageCode(next) + "   ·   " + stageText(next, "name");
  document.getElementById("stageMessage").textContent = stageText(next, "brief");
}
