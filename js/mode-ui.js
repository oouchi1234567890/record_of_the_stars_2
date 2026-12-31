// 星のきろく2 — ボスラッシュと訓練中の表示・操作
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function setupModes(game, canvas) {
  const el = id => document.getElementById(id);
  const controls = el("trainingBar");
  const ship = el("trainingShip");
  const target = el("trainingTarget");
  const energy = el("trainingEnergy");

  for (const [key, spec] of Object.entries(SHIP_TYPES)) {
    ship.add(new Option(spec.name, key));
  }

  function targets() {
    target.replaceChildren(new Option(I18n.t("training.formation"), "formation"));
    for (const field of ["special", "boss"]) {
      const group = document.createElement("optgroup");
      group.label = I18n.t("training." + field);
      for (const stage of STORY_STAGES) {
        const key = stage[field];
        group.append(new Option(catalogName(key), key));
      }
      target.append(group);
    }
  }

  function reset() {
    if (game.training && game.state === GameState.PLAYING) game.resetDrill(ship.value, target.value);
  }
  target.addEventListener("change", reset);
  ship.addEventListener("change", reset);
  el("trainingReset").addEventListener("click", reset);
  energy.addEventListener("change", () => {
    if (!game.training) return;
    game.training.infinite = energy.checked;
    canvas.focus({ preventScroll: true });
  });
  targets();
  window.addEventListener("hoshiLanguageChange", targets);

  function render() {
    const { training, rush, state } = game;
    el("gameScreen").dataset.mode = game.mode;
    el("roundLabel").textContent = rush ? "BOSS" : training ? "DRILL" : "WAVE";
    el("scoreLabel").textContent = training ? "KILLS" : "SCORE";
    el("highLabel").textContent = rush ? "TIME" : "HIGH";
    el("highLabel").parentElement.hidden = !!training;
    controls.hidden = !training;
    if (training) {
      ship.value = game.player.ship;
      target.value = training.target;
      energy.checked = training.infinite;
      for (const control of controls.querySelectorAll("button, input, select")) {
        control.disabled = state !== GameState.PLAYING;
      }
    }
    if (training || rush) {
      el("flightBar").hidden = el("pauseStory").hidden = false;
      el("pauseStory").textContent = I18n.t(rush ? "rush.pause" : "training.pause");
      el("waveLimit").hidden = !rush;
      if (rush) el("waveLimit").textContent = " / 06";
      el("stageNumber").textContent = rush ? "BOSS RUSH" : "TRAINING";
      el("stageName").textContent = stageText(game.stageNumber, "place");
      renderRoute(el("flightRoute"), game.stageNumber);
      const status = el("saveState");
      status.classList.remove("failed");
      status.textContent = rush
        ? I18n.t("rush.best") + "　" + (rush.best ? formatRunTime(rush.best) : "—")
        : I18n.t("training.safe");
    }
    if (state === GameState.WAVE_CLEAR) {
      const screen = el("waveClearScreen");
      screen.querySelector("h2").textContent = rush ? "BOSS " + game.wave + " / 6　CLEAR" : "WAVE CLEAR";
      screen.querySelector(".rush-next").hidden = !rush;
      const supply = game.storyResupply();
      screen.querySelector(".upgrade-caption").textContent = supply
        ? I18n.t("waveClear.resupply", supply) : I18n.t(rush ? "rush.upgrade" : "waveClear.caption");
      if (rush) {
        screen.querySelector(".rush-next [data-i18n]").textContent =
          I18n.t(rush.restoreLives ? "rush.restore" : "rush.repair");
        renderRoute(screen.querySelector(".route"), game.wave + 1);
        el("rushNext").textContent = "NEXT　/　" + catalogName(STORY_STAGES[game.wave].boss);
      }
    }
    if (state === GameState.GAME_OVER) {
      const coreLost = game.coreHp <= 0;
      el("gameOverTitle").textContent = coreLost ? "CORE LOST" : "MISSION FAILED";
      el("elementLoss").hidden = !(game.story && coreLost);
      el("gameOverWave").previousElementSibling.textContent = I18n.t(rush ? "rush.round" : "gameOver.wave");
      el("gameOverHighScore").previousElementSibling.textContent = I18n.t(rush ? "rush.clock" : "gameOver.highScore");
      if (rush) el("retryButton").textContent = I18n.t("rush.retry");
    }
    if (state === GameState.RUSH_CLEAR) {
      el("rushResult").textContent = formatRunTime(rush.time);
      const times = el("rushTimes");
      times.replaceChildren();
      rush.splits.forEach((finish, i) => {
        const row = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = "0" + (i + 1) + "　" + catalogName(STORY_STAGES[i].boss);
        const time = document.createElement("b");
        time.textContent = formatRunTime(finish - (rush.splits[i - 1] || 0));
        row.append(name, time);
        times.append(row);
      });
      const note = rush.record ? rush.saved ? "rush.faster" : "rush.failed" : "rush.best";
      el("rushBest").textContent = I18n.t("difficulty." + game.difficulty) + "　/　" +
        I18n.t(note) + "　" + formatRunTime(rush.best) + "　/　SCORE " + game.score;
    }
  }

  return { render };
}
