// main.js — 初期化、キー入力、HUD更新、画面切り替え

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

(function () {
  const canvas = document.getElementById("gameCanvas");
  MemoryLog.load();
  MemoryLog.restore(StorySave.load().data);
  const game = new Game(canvas);
  const modes = setupModes(game, canvas);
  const touch = setupTouchControls(game, canvas);
  let bgmPausedByEscape = false;

  const effectsOption = document.getElementById("reducedEffects");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionKey = "hoshiNoKiroku2ReducedEffects";
  let preference = readSetting(motionKey);
  function applyMotionPreference() {
    game.view.reduced = preference === null ? motionPreference.matches : preference === "true";
    effectsOption.checked = game.view.reduced;
  }
  effectsOption.addEventListener("change", () => {
    preference = String(effectsOption.checked);
    writeSetting(motionKey, preference);
    applyMotionPreference();
  });
  motionPreference.addEventListener("change", applyMotionPreference);
  applyMotionPreference();

  AudioFX.setVolume(loadVolume());
  // ミュート設定が未保存なら、既存の音量を保ったままBGMだけを消音する。
  const muteKey = "hoshiNoKiroku2BgmMuted";
  const muteControls = document.querySelectorAll(".bgm-mute input");
  const syncMute = () => {
    for (const box of muteControls) box.checked = BackgroundMusic.isMuted();
  };
  BackgroundMusic.setMuted(readSetting(muteKey) !== "false");
  BackgroundMusic.setVolume(loadBgmVolume());
  syncMute();
  for (const box of muteControls) {
    box.addEventListener("change", () => {
      const muted = box.checked;
      BackgroundMusic.setMuted(muted);
      syncMute();
      writeSetting(muteKey, muted);
      // 「はじめから」ではパイロット未操作でも、解除すると選択中の曲を試聴できる。
      if (!muted && box.id === "pilotBgmMute") {
        const selected = document.querySelector('#pilotChoices [aria-pressed="true"]');
        if (selected) BackgroundMusic.play(selected.dataset.pilot);
      }
    });
  }

  const voiceSlider = document.getElementById("titleVoice");
  function showVoiceVolume() {
    voiceSlider.value = Math.round(DialogueVoice.getVolume() * 100);
    const percent = voiceSlider.value + "%";
    voiceSlider.nextElementSibling.value = percent;
    voiceSlider.setAttribute("aria-valuetext", percent);
  }
  voiceSlider.addEventListener("input", () => {
    DialogueVoice.setVolume(voiceSlider.value / 100);
    showVoiceVolume();
  });
  showVoiceVolume();

  const screens = {
    title: document.getElementById("titleScreen"),
    game: document.getElementById("gameScreen"),
    paused: document.getElementById("pauseScreen"),
    waveClear: document.getElementById("waveClearScreen"),
    stageClear: document.getElementById("stageClearScreen"),
    storyClear: document.getElementById("storyClearScreen"),
    gameOver: document.getElementById("gameOverScreen"),
    rushClear: document.getElementById("rushClearScreen"),
  };

  // HUD要素
  const waveEl = document.getElementById("waveDisplay");
  const scoreEl = document.getElementById("scoreDisplay");
  const highScoreEl = document.getElementById("highScoreDisplay");
  const livesEl = document.getElementById("livesDisplay");
  const energyFillEl = document.getElementById("energyFill");
  const energyTextEl = document.getElementById("energyText");
  const coreAlert = document.getElementById("coreAlert");
  const coreHpFillEl = document.getElementById("coreHpFill");
  const coreHpTextEl = document.getElementById("coreHpText");
  const enemiesLeftEl = document.getElementById("enemiesLeft");
  const comboEl = document.getElementById("comboText");
  const gravityStatusEl = document.getElementById("gravityStatus");
  const echoButton = document.getElementById("echoButton");
  const echoStatus = document.getElementById("echoStatus");
  const echoTime = document.getElementById("echoTime");
  const echoProgress = document.getElementById("echoProgress");
  const echoHead = document.getElementById("echoHead");
  const echoAttacks = document.getElementById("echoAttacks");
  const bgmVolumeSlider = document.getElementById("bgmVolumeSlider");
  const bgmVolumeValueEl = document.getElementById("bgmVolumeValue");
  const volumeSlider = document.getElementById("battleVolumeSlider");
  const volumeValueEl = document.getElementById("battleVolumeValue");
  const volumeSliders = new Set([bgmVolumeSlider, volumeSlider]);
  const weaponButtons = Array.from(document.querySelectorAll(".weapon-btn"));
  let shownArmory = -1;

  const resumeButton = document.getElementById("resumeButton");
  document.getElementById("pauseArchive").addEventListener("click", () => openArchive());
  const archive = document.getElementById("archiveDialog");
  let suspended = false;
  const waveClearBonusEl = document.getElementById("waveClearBonus");
  const waveClearScoreEl = document.getElementById("waveClearScore");
  const upgradeChoicesEl = document.getElementById("upgradeChoices");
  const gameOverScoreEl = document.getElementById("gameOverScore");
  const gameOverWaveEl = document.getElementById("gameOverWave");
  const gameOverHighScoreEl = document.getElementById("gameOverHighScore");
  const operatorNameDisplay = document.getElementById("operatorNameDisplay");

  window.addEventListener("storage", event => {
    if (event.key !== HIGH_SCORE_KEY) return;
    game.highScore = Math.max(game.highScore, loadHighScore());
    document.getElementById("titleHighScore").textContent = String(game.highScore).padStart(6, "0");
  });

  const title = createTitleScreen({
    start(name, difficulty, mode, { ship, pilot }) {
      suspended = false;
      operatorNameDisplay.textContent = name;
      AudioFX.unlock();
      game.setDifficulty(difficulty);
      game.startNewGame({ mode, name, ship, pilot });
    },
    load(record) {
      suspended = false;
      operatorNameDisplay.textContent = record.name;
      AudioFX.unlock();
      game.loadStory(record);
    },
    resume() {
      if (!suspended) return;
      suspended = false;
      AudioFX.unlock();
      game.setState(GameState.PLAYING);
    },
  });

  window.addEventListener("hoshiLanguageChange", () => {
    shownArmory = -1;
    if (game.state === GameState.WAVE_CLEAR) renderUpgradeChoices();
    syncHud();
  });

  I18n.initialize();

  function syncVolumeControl() {
    const percent = Math.round(AudioFX.getVolume() * 100);
    volumeSlider.value = String(percent);
    volumeValueEl.textContent = `${percent}%`;
    volumeSlider.setAttribute("aria-valuetext", `${percent}%`);
  }

  syncVolumeControl();

  function syncBgmVolumeControl() {
    const percent = Math.round(BackgroundMusic.getVolume() * 100);
    bgmVolumeSlider.value = String(percent);
    bgmVolumeValueEl.textContent = `${percent}%`;
    bgmVolumeSlider.setAttribute("aria-valuetext", `${percent}%`);
  }

  syncBgmVolumeControl();

  function applyVolumeFromSlider() {
    const volume = volumeSlider.valueAsNumber / 100;
    AudioFX.unlock();
    AudioFX.setVolume(volume);
    saveVolume(volume);
    syncVolumeControl();
  }

  volumeSlider.addEventListener("input", applyVolumeFromSlider);
  volumeSlider.addEventListener("change", applyVolumeFromSlider);

  function applyBgmVolumeFromSlider() {
    const volume = bgmVolumeSlider.valueAsNumber / 100;
    BackgroundMusic.setVolume(volume);
    saveBgmVolume(volume);
    syncBgmVolumeControl();
  }

  bgmVolumeSlider.addEventListener("input", applyBgmVolumeFromSlider);
  bgmVolumeSlider.addEventListener("change", applyBgmVolumeFromSlider);

  function returnFocusToBattle(event) {
    const slider = event.currentTarget;
    // スライダーのドラッグ処理が完了してから戦闘画面へフォーカスを戻す
    window.requestAnimationFrame(() => {
      if (game.state !== GameState.PLAYING) return;
      slider.blur();
      canvas.focus({ preventScroll: true });
    });
  }

  // 戦闘中にマウスでミュートを切り替えた後は、スペースキーで射撃できるようにする。
  document.getElementById("bgmMute").addEventListener("click", (event) => {
    if (event.detail > 0) returnFocusToBattle(event);
  });

  for (const slider of volumeSliders) {
    slider.addEventListener("pointerup", returnFocusToBattle);
    slider.addEventListener("pointercancel", returnFocusToBattle);
  }

  function showScreen(state) {
    DialogueVoice.stop();
    if (state !== GameState.TITLE) {
      renderStoryHud(game);
      modes.render();
    }
    if (state === GameState.PLAYING) shownArmory = -1;
    if (state !== GameState.PLAYING) {
      for (const key of Object.keys(game.input)) game.input[key] = false;
    }
    touch.reset();
    for (const key in screens) screens[key].classList.remove("active");
    switch (state) {
      case GameState.TITLE:
        bgmPausedByEscape = false;
        BackgroundMusic.stop();
        screens.title.classList.add("active");
        title.show(game.highScore, suspended);
        break;
      case GameState.PLAYING:
        if (!bgmPausedByEscape) BackgroundMusic.play(game.pilot);
        screens.game.classList.add("active");
        canvas.focus({ preventScroll: true });
        break;
      case GameState.PAUSED:
        screens.game.classList.add("active");
        screens.paused.classList.add("active");
        resumeButton.focus();
        break;
      case GameState.WAVE_CLEAR:
        screens.game.classList.add("active");
        screens.waveClear.classList.add("active");
        renderReportMemories(screens.waveClear, game);
        waveClearBonusEl.textContent = game.lastWaveBonus;
        waveClearScoreEl.textContent = game.score;
        renderUpgradeChoices();
        break;
      case GameState.STAGE_CLEAR:
      case GameState.STORY_CLEAR:
        BackgroundMusic.stop();
        screens.game.classList.add("active");
        screens[state].classList.add("active");
        renderStageReport(game, screens[state]);
        renderReportMemories(screens[state], game);
        screens[state].querySelector("#nextStageButton, .report-home").focus({ preventScroll: true });
        if (state === GameState.STORY_CLEAR) {
          document.getElementById("playEnding").textContent = I18n.t("ending.replay");
          const home = addInlineVoice(document.getElementById("homeVoices"), "home", I18n.t("ending.home"),
            { story: true });
          // 最終戦の直後だけ、結末を閉じて結果に戻ったときに七人の声を流す。
          showEnding(unlockedEnding(), () => {
            if (game.state === GameState.STORY_CLEAR && !archive.open) home.playIfEnabled();
          });
        }
        break;
      case GameState.RUSH_CLEAR:
        BackgroundMusic.stop();
        screens.game.classList.add("active");
        screens.rushClear.classList.add("active");
        document.getElementById("rushRetry").focus({ preventScroll: true });
        break;
      case GameState.GAME_OVER:
        bgmPausedByEscape = false;
        BackgroundMusic.stop();
        screens.game.classList.add("active");
        screens.gameOver.classList.add("active");
        renderReportMemories(screens.gameOver, game);
        gameOverScoreEl.textContent = game.score;
        gameOverWaveEl.textContent = game.story
          ? "STAGE " + game.stageNumber + " / WAVE " + game.waveInStage : game.wave;
        gameOverHighScoreEl.textContent = game.rush ? formatRunTime(game.rush.time) : game.highScore;
        break;
      default:
        break;
    }
  }

  game.onStateChange = showScreen;

  function togglePauseWithBgm(pauseBgm) {
    const enteringPause = game.state === GameState.PLAYING;
    bgmPausedByEscape = enteringPause && pauseBgm;
    game.togglePause();
    if (bgmPausedByEscape) BackgroundMusic.pause();
  }

  function renderUpgradeChoices() {
    upgradeChoicesEl.innerHTML = "";
    game.upgradeChoices.forEach((choice, index) => {
      const button = document.createElement("button");
      button.className = "btn upgrade-btn";
      const name = document.createElement("strong");
      const description = document.createElement("span");
      name.textContent = I18n.t(`upgrades.${choice.id}.name`);
      description.textContent = I18n.t(`upgrades.${choice.id}.desc`);
      button.append(name, description);
      button.addEventListener("click", () => {
        AudioFX.unlock();
        game.chooseUpgrade(index);
      });
      upgradeChoicesEl.appendChild(button);
    });
  }

  // 縦線は発射の時刻。再生時は記録を固定してカーソルだけを進める。
  function syncEcho() {
    const echo = game.echo;
    const { duration, cooldown } = ECHO_CONFIG;
    const state = echo.ghost ? "playing" : echo.ready ? "ready" :
      echo.cooldown > duration - echo.recorded ? "cooldown" : "recording";
    echoButton.disabled = !echo.ready || game.state !== GameState.PLAYING;
    const label = I18n.t("echo." + state);
    if (echoStatus.textContent !== label) {
      echoButton.dataset.state = state;
      echoStatus.textContent = label;
      echoButton.title = I18n.t("instructions.echo");
    }

    let ratio = echo.recorded / duration;
    let text = I18n.t("echo.replay");
    if (state === "recording") {
      text = I18n.t("echo.progress", { seconds: (Math.floor(echo.recorded * 10) / 10).toFixed(1) });
    } else if (state !== "ready") {
      const playing = state === "playing";
      const time = playing ? echo.remaining : echo.cooldown;
      ratio = 1 - time / (playing ? duration : cooldown);
      text = I18n.t("echo.seconds", { seconds: (Math.ceil(time * 10) / 10).toFixed(1) });
    }
    if (echoTime.textContent !== text) echoTime.textContent = text;
    const width = Math.round(184 * ratio);
    echoProgress.setAttribute("width", width);
    echoHead.setAttribute("x", Math.min(182, width));
    let marks = "";
    if (state !== "cooldown") {
      const start = echo.playback?.start ?? echo.time - echo.recorded;
      for (const shot of echo.playback?.attacks ?? echo.attacks) {
        const x = Math.round(182 * (shot.time - start) / duration) + 1;
        const h = shot.weapon === Weapon.EMP ? 8 : shot.weapon === Weapon.SPREAD ? 6 : 4;
        marks += "M" + x + " " + (8 - h) + "v" + (2 * h);
      }
    }
    echoAttacks.setAttribute("d", marks);
  }

  // 毎フレームのHUD更新
  function syncHud() {
    touch.sync();
    syncEcho();
    syncEncounter(game);
    waveEl.textContent = String(game.waveInStage).padStart(2, "0");
    scoreEl.textContent = game.training ? game.training.kills : game.score;
    highScoreEl.textContent = game.rush ? formatRunTime(game.rush.time) : game.highScore;
    livesEl.textContent = game.training ? "∞" : game.player.lives;

    const energyRatio = game.player.energy / game.player.energyMax;
    energyFillEl.style.width = Math.round(energyRatio * 100) + "%";
    energyFillEl.classList.toggle("low", energyRatio < 0.2);
    energyTextEl.textContent =
      Math.round(game.player.energy) +
      " / " +
      Math.round(game.player.energyMax);

    const coreRatio = game.coreHp / CORE_CONFIG.maxHp;
    coreHpFillEl.style.width = Math.round(coreRatio * 100) + "%";
    coreHpFillEl.classList.toggle("low", coreRatio <= 0.25);
    coreAlert.hidden = coreRatio > 0.25;
    coreHpTextEl.textContent = game.coreHp + " / " + CORE_CONFIG.maxHp;

    enemiesLeftEl.textContent = game.enemyManager.remainingCount;

    if (game.combo >= 2) {
      comboEl.textContent = I18n.t("status.combo", {
        count: game.combo,
        multiplier: game.getComboMultiplier().toFixed(1),
      });
    } else {
      comboEl.textContent = "—";
    }

    if (game.gravityCooldown > 0) {
      gravityStatusEl.textContent = I18n.t("status.gravityCooldown", {
        seconds: game.gravityCooldown.toFixed(1),
      });
      gravityStatusEl.classList.add("cooldown");
    } else {
      gravityStatusEl.textContent = I18n.t("status.gravityReady");
      gravityStatusEl.classList.remove("cooldown");
    }

    if (game.armory !== shownArmory) {
      renderLoadout(game, weaponButtons);
      for (const button of weaponButtons) {
        button.dataset.name = button.querySelector("span").textContent.replace(/^\[\d\]\s*/, "");
        if (button.dataset.weapon === Weapon.MISSILE) button.dataset.short = I18n.t("touch.missile");
      }
      shownArmory = game.armory;
    }
    syncSupport(game);
    for (const button of weaponButtons) {
      const selected = button.dataset.weapon === game.player.weapon;
      if (button.getAttribute("aria-pressed") !== String(selected)) {
        button.classList.toggle("active", selected);
        button.setAttribute("aria-pressed", String(selected));
      }
    }
  }

  // 設定、パイロット選択、戦闘、一時停止の各画面で音量を同期する。
  for (const [id, battleSlider] of [
    ["titleBgm", bgmVolumeSlider], ["pilotBgm", bgmVolumeSlider],
    ["pauseBgm", bgmVolumeSlider], ["titleSfx", volumeSlider],
  ]) {
    const slider = document.getElementById(id);
    const output = slider.nextElementSibling;
    const sync = () => {
      slider.value = battleSlider.value;
      output.value = slider.value + "%";
      slider.setAttribute("aria-valuetext", output.value);
    };
    slider.addEventListener("input", () => {
      battleSlider.value = slider.value;
      battleSlider.dispatchEvent(new Event("input"));
    });
    battleSlider.addEventListener("input", sync);
    battleSlider.addEventListener("change", sync);
    sync();
  }
  showScreen(GameState.TITLE);

  // タブ移動やウィンドウ切替で keyup が届かなくても移動・連射を止める。
  function pauseAway() {
    if (game.state === GameState.PLAYING) togglePauseWithBgm(true);
  }
  window.addEventListener("blur", pauseAway);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseAway();
  });

  // --- キーボード操作 ---
  const preventScrollKeys = new Set([
    "Space",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
  ]);

  window.addEventListener("keydown", (event) => {
    if (game.state === GameState.TITLE || archive.open || endingOpen() || event.isComposing) return;
    if (event.target.closest?.(".bgm-mute") && event.code === "Space") {
      if (event.repeat) event.preventDefault();
      return;
    }
    if (event.target.closest?.("#trainingBar") && event.code !== "Escape") return;
    if (event.repeat && ["Escape", "KeyP", "KeyR"].includes(event.code)) return;
    // 音量スライダーの矢印キー操作を自機移動として扱わない
    if (volumeSliders.has(event.target) && event.code.startsWith("Arrow")) return;

    if (preventScrollKeys.has(event.code) && game.state === GameState.PLAYING) {
      event.preventDefault();
    }

    if (game.state === GameState.PLAYING && !game.enemyManager.boss?.dead) {
      if (event.code === "ArrowLeft" || event.code === "KeyA") game.input.left = true;
      if (event.code === "ArrowRight" || event.code === "KeyD") game.input.right = true;
      if (event.code === "ArrowUp" || event.code === "KeyW") game.input.up = true;
      if (event.code === "ArrowDown" || event.code === "KeyS") game.input.down = true;
      // 通常攻撃（長押し可）
      if (event.code === "Space") game.input.fire = true;
      // ダッシュ
      if (event.code === "ShiftLeft" || event.code === "ShiftRight")
        game.tryDash();
      // 武器切替
      if (/^Digit[1-6]$/.test(event.code) && !event.repeat) {
        const weapon = weaponButtons[Number(event.code.slice(-1)) - 1].dataset.weapon;
        if (!game.setWeapon(weapon)) AudioFX.warning();
      }
      // 重力フィールド
      if (event.code === "KeyE") game.deployGravityField();
      if (event.code === "KeyQ" && !event.repeat) game.activateEcho();
    }

    // 一時停止：Esc または P
    if (event.code === "Escape" || event.code === "KeyP") {
      if (game.state === GameState.PLAYING || game.state === GameState.PAUSED) {
        togglePauseWithBgm(event.code === "Escape");
      }
    }

    if (event.code === "KeyR") {
      if (
        game.state === GameState.GAME_OVER ||
        game.state === GameState.PAUSED
      ) {
        retry();
      }
    }
  });

  window.addEventListener("keyup", (event) => {
    if (volumeSliders.has(event.target) && event.code.startsWith("Arrow")) return;

    if (event.code === "ArrowLeft" || event.code === "KeyA")
      game.input.left = false;
    if (event.code === "ArrowRight" || event.code === "KeyD")
      game.input.right = false;
    if (event.code === "ArrowUp" || event.code === "KeyW")
      game.input.up = false;
    if (event.code === "ArrowDown" || event.code === "KeyS")
      game.input.down = false;
    if (event.code === "Space") game.input.fire = false;
  });

  // --- ボタン操作 ---
  echoButton.addEventListener("click", () => {
    game.activateEcho();
    canvas.focus({ preventScroll: true });
  });
  document
    .getElementById("pauseButton")
    .addEventListener("click", () => togglePauseWithBgm(false));
  resumeButton.addEventListener("click", () => togglePauseWithBgm(false));
  screens.paused.querySelector(".pause-actions").addEventListener("keydown", (event) => {
    // 射撃を押したまま一時停止しても、キーリピートで再開させない。
    if (event.repeat && event.code === "Space") event.preventDefault();
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    if (event.repeat) return;
    const next = event.key === "ArrowLeft" ? event.target.previousElementSibling : event.target.nextElementSibling;
    next?.focus();
  });
  document
    .getElementById("pauseToTitleButton")
    .addEventListener("click", () => {
      // 同じページ内では停止時の Game をそのまま再開できる。
      suspended = game.mode;
      game.goToTitle();
    });
  function retry() {
    bgmPausedByEscape = false;
    game.restart();
  }
  document.getElementById("retryButton").addEventListener("click", retry);
  document.getElementById("rushRetry").addEventListener("click", retry);
  document.getElementById("playEnding").addEventListener("click", () => showEnding());
  for (const button of document.querySelectorAll(".retry-save")) {
    button.addEventListener("click", () => {
      game.saved = StorySave.write(game.checkpoint);
      renderStoryHud(game);
      const report = screens[game.state];
      if (report?.classList.contains("debrief")) renderStageReport(game, report);
    });
  }
  document.getElementById("nextStageButton").addEventListener("click", () => game.startNextStage());
  for (const button of document.querySelectorAll(".report-home")) {
    button.addEventListener("click", () => game.goToTitle());
  }
  document
    .getElementById("gameOverToTitleButton")
    .addEventListener("click", () => game.goToTitle());
  for (const button of weaponButtons) {
    button.addEventListener("click", () => {
      if (game.state === GameState.PLAYING) {
        game.setWeapon(button.dataset.weapon);
        canvas.focus({ preventScroll: true });
      }
    });
  }

  // --- ゲームループ ---
  let previousTime = 0;

  function gameLoop(timestamp) {
    const deltaTime = Math.min((timestamp - previousTime) / 1000, 0.05);
    previousTime = timestamp;

    if (game.state !== GameState.TITLE && !endingOpen()) {
      game.advanceFrame(deltaTime);
      game.draw();
      syncHud();
    }

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame((timestamp) => {
    previousTime = timestamp;
    requestAnimationFrame(gameLoop);
  });
})();
