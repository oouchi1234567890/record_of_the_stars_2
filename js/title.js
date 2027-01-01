// 星のきろく2 — タイトルメニューと任務前の設定
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function createTitleScreen({ start, resume, load }) {
  const root = document.getElementById("titleScreen");
  const menu = root.querySelector(".title-menu");
  const buttons = Array.from(menu.querySelectorAll("button"));
  const continueButton = document.getElementById("continueButton");
  const dialog = document.getElementById("titleDialog");
  const form = document.getElementById("titleForm");
  const name = document.getElementById("operatorNameInput");
  const difficulty = document.getElementById("difficultySelect");
  const archive = document.getElementById("archiveDialog");
  const fullscreen = document.getElementById("fullscreenButton");
  const hangar = createHangar();
  const modes = ["mission", "endless", "rush", "training"];
  const replace = document.getElementById("replaceSave");
  const warning = document.getElementById("saveWarning");
  const resumeEndless = document.getElementById("resumeEndless");
  const loadPrologue = document.getElementById("loadPrologue");
  const loadButton = document.getElementById("loadButton");
  let selected = document.getElementById("newGameButton");
  let suspended = false;
  let record = null;
  let slot;

  const savedName = readSetting(OPERATOR_NAME_KEY) || "";
  name.value = savedName.length <= name.maxLength ? savedName : "";
  difficulty.value = loadDifficulty();
  name.addEventListener("change", () => {
    writeSetting(OPERATOR_NAME_KEY, name.value.trim());
  });
  difficulty.addEventListener("change", () => saveDifficulty(difficulty.value));

  function select(button) {
    selected.classList.remove("selected");
    selected = button;
    selected.classList.add("selected");
  }

  function refresh() {
    slot = StorySave.readSlot();
    const { status, data } = StorySave.load(slot);
    record = data;
    warning.hidden = status === "ok" || status === "empty";
    warning.textContent = warning.hidden ? "" : I18n.t("save." + status);
    continueButton.hidden = !suspended && !record;
    continueButton.textContent = I18n.t(!suspended && record?.complete ? "save.results" : "menu.resume");
    if (selected.hidden) select(document.getElementById("newGameButton"));
    return status;
  }

  function show(score, pausedMode) {
    resetStoryVoice();
    suspended = pausedMode;
    document.getElementById("titleHighScore").textContent = String(score).padStart(6, "0");
    refresh();
    select(continueButton.hidden ? document.getElementById("newGameButton") : continueButton);
  }
  window.addEventListener("hoshiLanguageChange", refresh);
  // 出撃準備中でも、別タブで保存先が更新されたら古い上書き確認を無効にする。
  function syncSlot() {
    if (slot === StorySave.readSlot()) return true;
    const status = refresh();
    if (dialog.open) {
      if (dialog.dataset.view === "mission") prepareOverwrite(status);
      if (dialog.dataset.view === "load") {
        if (record) showLoad();
        else dialog.close();
      }
    }
    return false;
  }
  window.addEventListener("storage", () => {
    if (root.classList.contains("active")) syncSlot();
  });

  function prepareOverwrite(status) {
    replace.checked = false;
    replace.required = !["empty", "unavailable"].includes(status);
    document.getElementById("overwriteLabel").hidden = !replace.required;
  }

  function openPanel(panel, kicker, key) {
    prepareOverwrite(panel === "mission" ? refresh() : "empty");
    if (modes.includes(panel)) hangar.open(panel === "mission");
    if (panel === "mission") {
      renderRoute(document.getElementById("titleRoute"), 1);
      renderTransmission(document.getElementById("prologueCall"), PROLOGUE_CALL);
    }
    dialog.dataset.view = panel;
    dialog.classList.toggle("quick-launch", modes.includes(panel) && panel !== "mission");
    document.getElementById("panelKicker").textContent = kicker;
    document.getElementById("panelTitle").textContent = I18n.t(key);
    for (const section of form.querySelectorAll("[data-panel]")) {
      section.hidden = !section.dataset.panel.split(" ").includes(panel);
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function launch(mode) {
    DialogueVoice.stop();
    writeSetting(OPERATOR_NAME_KEY, name.value.trim());
    start(name.value.trim() || "ORBIT", difficulty.value, mode, hangar.confirmSelection());
  }

  for (const button of buttons) {
    button.addEventListener("pointerenter", () => select(button));
    button.addEventListener("focus", () => select(button));
  }

  continueButton.addEventListener("click", () => {
    resetStoryVoice();
    refresh();
    if (suspended === "story") {
      // 同じページで中断した戦闘は、保存地点を読み直さずその瞬間から再開する。
      renderTransmission(loadPrologue, PROLOGUE_CALL);
      loadButton.textContent = I18n.t("action.resume");
      resumeEndless.hidden = true;
      openPanel("resume", "STORY  /  PAUSE", "menu.resume");
      return;
    }
    if (suspended && !record) {
      resume();
      return;
    }
    if (record) showLoad();
  });

  function showLoad() {
    renderLoadRecord(record);
    renderTransmission(loadPrologue, record.complete ? null : PROLOGUE_CALL, 0, false);
    resumeEndless.hidden = !suspended;
    if (suspended) resumeEndless.textContent = I18n.t("menu.suspended", {
      mode: I18n.t("menu." + suspended),
    });
    openPanel("load", record.complete ? "ALL STAGES CLEAR" : "STORY  /  AUTO SAVE",
      record.complete ? "save.results" : "menu.resume");
  }
  loadButton.addEventListener("click", () => {
    if (dialog.dataset.view === "resume") {
      dialog.close();
      resume();
      return;
    }
    if (!syncSlot() || !record) return;
    dialog.close();
    if (!record.complete) {
      StorySave.begin(slot);
      load(record);
    } else {
      MemoryLog.restore(record);
      showEnding();
    }
  });
  resumeEndless.addEventListener("click", () => {
    dialog.close();
    resume();
  });
  document.getElementById("newGameButton").addEventListener("click", () => {
    resetStoryVoice();
    openPanel("mission", "PROLOGUE   /   2188", "story.heading");
  });
  document.getElementById("endlessButton").addEventListener("click", () => {
    openPanel("endless", "ENDLESS   /   2188", "menu.endless");
  });
  document.getElementById("bossRushButton").addEventListener("click", () => {
    openPanel("rush", "BOSS RUSH   /   01 — 06", "menu.rush");
  });
  document.getElementById("trainingButton").addEventListener("click", () => {
    openPanel("training", "TRAINING   /   SIMULATOR", "menu.training");
  });
  document.getElementById("archiveButton").addEventListener("click", () => {
    openArchive();
  });
  document.getElementById("settingsButton").addEventListener("click", () => {
    openPanel("settings", "SYSTEM", "menu.settings");
  });
  document.getElementById("controlsButton").addEventListener("click", () => {
    openPanel("controls", "FLIGHT MANUAL", "instructions.title");
  });
  document.getElementById("closePanel").addEventListener("click", () => dialog.close());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const panel = dialog.dataset.view;
    if (panel === "mission") {
      if (!syncSlot()) {
        replace.reportValidity();
        return;
      }
      StorySave.begin(slot);
    }
    dialog.close();
    if (modes.includes(panel)) launch(panel === "mission" ? "story" : panel);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    // 出撃直後にも close が届く。タイトルに戻ったときだけ試聴を終了する。
    if (!root.classList.contains("active") || dialog.open || endingOpen()) return;
    resetStoryVoice();
    BackgroundMusic.stop();
    refresh();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.id === "panelTitle" && !event.repeat) {
      event.preventDefault();
      if (modes.includes(dialog.dataset.view)) form.requestSubmit();
      if (["load", "resume"].includes(dialog.dataset.view)) loadButton.click();
    }
  });

  // モーダル内のフォーム操作や日本語入力には干渉しない。
  window.addEventListener("keydown", (event) => {
    if (!root.classList.contains("active") || dialog.open || archive.open || endingOpen() || event.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) {
      event.preventDefault();
      const items = buttons.filter((button) => !button.hidden);
      const index = (items.indexOf(selected) + step + items.length) % items.length;
      select(items[index]);
      selected.focus();
    } else if (event.key === "Enter" && !event.repeat &&
               (event.target === document.body || menu.contains(event.target))) {
      event.preventDefault();
      selected.click();
    }
  });

  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.hidden = true;
    }
  });
  document.addEventListener("fullscreenchange", () => {
    fullscreen.setAttribute("aria-pressed", String(Boolean(document.fullscreenElement)));
  });

  return { show };
}
