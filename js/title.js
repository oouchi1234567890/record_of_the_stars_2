// 星のきろく2 — タイトルメニューと任務前の設定
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function createTitleScreen({ start, resume }) {
  const root = document.getElementById("titleScreen");
  const menu = root.querySelector(".title-menu");
  const buttons = Array.from(menu.querySelectorAll("button"));
  const continueButton = document.getElementById("continueButton");
  const dialog = document.getElementById("titleDialog");
  const form = document.getElementById("titleForm");
  const name = document.getElementById("operatorNameInput");
  const difficulty = document.getElementById("difficultySelect");
  const intro = document.getElementById("previousIntro");
  const fullscreen = document.getElementById("fullscreenButton");
  let selected = document.getElementById("newGameButton");

  name.value = localStorage.getItem(OPERATOR_NAME_KEY) || "";
  difficulty.value = loadDifficulty();
  name.addEventListener("change", () => {
    localStorage.setItem(OPERATOR_NAME_KEY, name.value.trim());
  });
  difficulty.addEventListener("change", () => saveDifficulty(difficulty.value));

  function select(button) {
    selected.classList.remove("selected");
    selected = button;
    selected.classList.add("selected");
  }

  function show(score, canResume) {
    document.getElementById("titleHighScore").textContent = String(score).padStart(6, "0");
    continueButton.hidden = !canResume;
    select(canResume ? continueButton : document.getElementById("newGameButton"));
  }

  function openPanel(panel, kicker, key) {
    dialog.dataset.view = panel;
    document.getElementById("panelKicker").textContent = kicker;
    document.getElementById("panelTitle").textContent = I18n.t(key);
    for (const section of form.querySelectorAll("[data-panel]")) {
      section.hidden = !section.dataset.panel.split(" ").includes(panel);
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function launch(story) {
    localStorage.setItem(OPERATOR_NAME_KEY, name.value.trim());
    start(name.value.trim() || "GUEST", difficulty.value, story);
  }

  for (const button of buttons) {
    button.addEventListener("pointerenter", () => select(button));
    button.addEventListener("focus", () => select(button));
  }

  continueButton.addEventListener("click", resume);
  document.getElementById("newGameButton").addEventListener("click", () => {
    openPanel("mission", "PROLOGUE   /   2188", "story.heading");
  });
  document.getElementById("endlessButton").addEventListener("click", () => launch(false));
  document.getElementById("archiveButton").addEventListener("click", () => {
    openPanel("archive", "STELLAR ARCHIVE", "menu.archive");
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
    dialog.close();
    if (dialog.dataset.view === "mission") launch(true);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => intro.pause());
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.id === "panelTitle" && !event.repeat &&
        dialog.dataset.view === "mission") {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  intro.closest("details").addEventListener("toggle", (event) => {
    if (!event.target.open) intro.pause();
  });

  // モーダル内のフォーム操作や日本語入力には干渉しない。
  window.addEventListener("keydown", (event) => {
    if (!root.classList.contains("active") || dialog.open || event.isComposing) return;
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
