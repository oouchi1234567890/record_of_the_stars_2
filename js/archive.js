// 星のきろく2 — 通信再生と記録図鑑
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const { openArchive, resetStoryVoice, renderTransmission, renderReportMemories, portrait, clipCue, addInlineVoice } = (() => {
  const dialog = document.getElementById("archiveDialog");
  const sheet = document.getElementById("sheetDialog");
  const tabs = dialog.querySelectorAll("[data-book]");
  const list = dialog.querySelector(".record-list");
  const detail = dialog.querySelector(".record-detail");
  const people = dialog.querySelector(".people-list");
  const profile = dialog.querySelector(".profile");
  const t = (key, params) => I18n.t("book." + key, params);
  const code = id => "No. " + String(id).padStart(3, "0");
  const imagePath = id => "assets/images/orbits/" + (FAMILY[id].file || id) + ".jpeg";
  const isFragment = id => id % 3 === 2;
  let selectedPerson = PILOT_IDS[0];
  let selectedEntry = 0;
  let displayedCount = 0;

  function element(tag, style, text) {
    const el = document.createElement(tag);
    if (style) el.className = style;
    if (text) el.textContent = text;
    return el;
  }

  function button(style, text, action) {
    const el = element("button", style, text);
    el.type = "button";
    el.addEventListener("click", action);
    return el;
  }

  function markVoice(control, active) {
    const label = active ? t("stopVoice") : control.dataset.label;
    control.title = control.disabled ? t("voiceOff") : label;
    control.setAttribute("aria-label", control.title);
    control.setAttribute("aria-pressed", String(active));
    if (control.classList.contains("voice-all")) control.textContent = label;
  }

  // 画面切替で現在の音を止めても、プレイヤーが選んだ読み上げ状態は保つ。
  let followVoice = false;
  function setStoryVoice(control) {
    followVoice = Boolean(control && DialogueVoice.getVolume());
    for (const key of document.querySelectorAll(".story-voice")) markVoice(key, followVoice && key === control);
  }

  function resetStoryVoice() {
    DialogueVoice.stop();
    setStoryVoice(null);
  }
  window.addEventListener("hoshiLanguageChange", resetStoryVoice);

  function voiceControl(label, play, all = false) {
    const control = button(all ? "voice-key voice-all" : "voice-key", "", () => {
      const playing = control.getAttribute("aria-pressed") === "true";
      DialogueVoice.stop();
      if (playing) {
        setStoryVoice(null);
        return;
      }
      if (control.classList.contains("story-voice")) {
        setStoryVoice(control);
      } else if (control.closest("#titleDialog .signal-quote")) {
        setStoryVoice(document.querySelector("#prologueCall .story-voice"));
      }
      play();
    });
    control.dataset.label = label;
    control.disabled = !DialogueVoice.getVolume();
    markVoice(control, false);
    return control;
  }

  // 後半は地の文も含む台本の行番号。file:// でも再生できるよう相対パスにする。
  function dialogueCue(id, index, row, options) {
    const scene = id ? CHRONICLE[id - 1] : PROLOGUE_CALL;
    const speaker = scene.lines[index][0];
    const prefix = id ? String(id).padStart(3, "0") : "pro";
    const key = prefix + "_" + String(index + 1).padStart(2, "0");
    return clipCue(key, speakerName(speaker), row, options);
  }

  function clipCue(key, name, row, { offset = 0, story = false, onStart, onFinish } = {}) {
    const control = voiceControl(t(onFinish ? "playFrom" : "playVoice", { name }), play);
    const cue = { row, name, control, play, playIfEnabled, onStart, onFinish };
    if (story) control.classList.add("story-voice");
    function play() {
      if (control.disabled) return;
      row.querySelector(".voice-error")?.remove();
      markVoice(control, true);
      row.classList.add("voice-playing");
      cue.onStart?.();
      const file = "assets/voice/" + I18n.language + "/" + key + ".mp3";
      DialogueVoice.play(file, (ended, failed) => {
        if (failed && story) setStoryVoice(null);
        // 自然に読み終わった後も、次の台詞に進む前に停止できる。
        markVoice(control, story && followVoice);
        row.classList.remove("voice-playing");
        if (failed) {
          const note = element("small", "voice-error", t("voiceError"));
          note.setAttribute("role", "status");
          (row.querySelector(":scope > div, :scope > [data-i18n]") || row).append(note);
        }
        cue.onFinish?.(ended);
      }, offset);
    }
    function playIfEnabled() {
      if (story && followVoice) {
        setStoryVoice(control);
        play();
      }
    }
    return cue;
  }

  function addInlineVoice(row, key, name, options) {
    row.querySelector(".voice-error")?.remove();
    row.querySelector(".voice-key")?.remove();
    const cue = clipCue(key, name, row, options);
    row.append(cue.control);
    return cue;
  }

  function addQuoteControl(quote) {
    // 導入と資料02は3行目の「ほかの星の人たちが…」からを引用している。
    quote.querySelector(".voice-error")?.remove();
    quote.querySelector("button")?.remove();
    const offset = { ja: 2.6, en: 1.8, fr: 2.1, es: 2.25 }[I18n.language];
    quote.append(dialogueCue(0, 2, quote, { offset }).control);
  }

  // 図鑑や絵日記の途中から再生しても、同じ記録の末尾まで順に読む。
  function linkVoices(cues, playAll = false) {
    const control = playAll ? voiceControl(t("playAll"), cues[0].play, true) : null;
    cues.forEach((cue, index) => {
      if (index + 1 < cues.length) {
        cue.control.dataset.label = t("playFrom", { name: cue.name });
        markVoice(cue.control, false);
      }
      cue.onStart = () => {
        if (control) markVoice(control, true);
        cue.row.scrollIntoView({ block: "nearest" });
      };
      cue.onFinish = ended => {
        const next = cues[index + 1];
        if (!ended || !next || !dialog.open || !next.row.isConnected ||
            next.row.closest("[hidden], details:not([open])")) {
          if (control) markVoice(control, false);
          return;
        }
        if (document.activeElement === cue.control) next.control.focus({ preventScroll: true });
        next.play();
      };
    });
    return control;
  }

  // 設定画はそのまま保持し、用途に合わせて顔の表示範囲だけを変える。
  function portrait(id, crop = FAMILY[id]?.portrait) {
    const frame = element("span", "family-portrait");
    if (id === "voice" || id === "element") {
      frame.classList.add(id === "voice" ? "lyra-signal" : "element-light");
      return frame;
    }
    const [x, y, size] = crop;
    const img = element("img");
    img.alt = "";
    img.draggable = false;
    img.src = imagePath(id);
    img.style.width = 300 / size * 100 + "%";
    img.style.left = -x / size * 100 + "%";
    img.style.top = -y / size * 100 + "%";
    frame.append(img);
    return frame;
  }

  function renderLine(row, [id, ja, en, fr, es, photo]) {
    const message = element("div");
    message.append(element("b", "", speakerName(id)), element("div", "", translated([ja, en, fr, es])));
    const picture = photo === "cats" ? element("span", "cat-group") : portrait(photo || id);
    if (photo === "cats") picture.append(...CAT_IDS.map(id => portrait(id)));
    row.classList.toggle("quiet-scene", id === "scene");
    row.replaceChildren(picture, message);
  }

  // 会話を読み終えなくても、出撃や次のウェーブにはいつでも進める。
  function renderTransmission(el, scene, id, playFirst = true) {
    el.hidden = !scene;
    el.replaceChildren();
    if (!scene) return;
    let index = 0;
    const body = element("div", "radio-body");
    body.setAttribute("aria-live", "polite");
    const heading = element("div", "radio-heading",
      (id ? code(id) : t("prologue")) + "　" + translated(scene.title));
    const controls = element("div", "radio-controls");
    const previous = button("line-prev", "‹ " + t("previous"), () => showLine(index - 1));
    const next = button("line-next", t("next") + " ›", () => showLine(index + 1));
    const count = element("span");
    const voice = element("span", "voice-slot");
    if (scene === PROLOGUE_CALL) {
      const quote = el.parentElement.querySelector(".signal-quote");
      if (quote) addQuoteControl(quote);
    }
    controls.append(voice, previous, count, next);
    el.append(heading, body, controls);

    function advanceLine(ended) {
      // 自然に読み終わったときだけ進める。停止・手動送り・画面を閉じたときは進めない。
      if (!ended || !followVoice || next.disabled || !voice.isConnected) return;
      if (!voice.closest("[hidden], dialog:not([open])")) showLine(index + 1);
    }

    function showLine(n, play = true) {
      DialogueVoice.stop();
      index = n;
      renderLine(body, scene.lines[index]);
      count.textContent = (index + 1) + " / " + scene.lines.length;
      previous.disabled = index === 0;
      next.disabled = index === scene.lines.length - 1;
      const keepFocus = voice.contains(document.activeElement);
      const cue = dialogueCue(id, index, body, { story: true, onFinish: advanceLine });
      voice.replaceChildren(cue.control);
      if (play) cue.playIfEnabled();
      if (keepFocus) cue.control.focus({ preventScroll: true });
    }
    showLine(0, playFirst);
  }

  function renderReportMemories(screen, game) {
    const el = screen.querySelector(".transmission");
    screen.scrollTop = 0;
    const id = game.story && chapterEntry(game.stageNumber, game.waveInStage);
    // 最終通信の1行目は直後に開く結末で再生する。背後のリザルトでは手動再生のみ。
    if (el) renderTransmission(el, id && CHRONICLE[id - 1], id, game.state !== GameState.STORY_CLEAR);
    const links = screen.querySelector(".recovered");
    links.replaceChildren();
    if (game.armory > game.initialArmory) {
      const weapons = ADVANCED_WEAPONS.slice(game.initialArmory, game.armory)
        .map(key => I18n.t("weapon." + key));
      links.append(element("span", "gear-unlock", I18n.t("hangar.unlocked") + "　" + weapons.join(" / ")));
    }
    for (const key of game.newMemories.filter(isFragment)) {
      const label = t("received") + "　" + code(key) + "　" + translated(CHRONICLE[key - 1].title);
      links.append(button("", label + "　›", () => openArchive(key)));
    }
    if (game.state === GameState.STORY_CLEAR) {
      links.append(button("", I18n.t("menu.archive") + "　›", () => openArchive(id)));
    }
    if (game.mode === "endless" && game.newMemories.length && unlockedEnding() === "true") {
      links.append(button("", I18n.t("ending.available") + "　›", () => showEnding("true")));
    }
    if (!MemoryLog.saved && !game.rush) {
      links.append(button("memory-retry", t("retry") + "　›", () => openArchive()));
    }
    links.hidden = !links.childElementCount;
  }

  function updateProgress() {
    displayedCount = MemoryLog.count;
    const percent = Math.round(MemoryLog.count / CHRONICLE.length * 100) + "%";
    document.getElementById("collectionCount").textContent = MemoryLog.count + " / " + CHRONICLE.length;
    document.getElementById("collectionPercent").textContent = percent;
    dialog.querySelector(".collection-meter div").style.width = percent;
    document.getElementById("memoryWarning").hidden = MemoryLog.saved;
  }

  function selectEntry(id) {
    DialogueVoice.stop();
    selectedEntry = id;
    const number = Math.ceil(id / 3) || 1;
    const stage = STORY_STAGES[number - 1];
    for (const row of list.querySelectorAll("button")) {
      row.setAttribute("aria-pressed", Number(row.dataset.entry || 0) === id);
    }
    const location = id ? stageCode(number) + "　/　" + stageText(number, "place") : "PROLOGUE　/　2188";
    const heading = element("header", "record-banner");
    heading.style.backgroundImage =
      'linear-gradient(90deg, #07172a 0%, #07172aa8 55%, #07172a30), url("assets/images/orbits/' + stage.id + '.png")';
    heading.append(element("span", "archive-code", location));
    detail.replaceChildren(heading);
    detail.scrollTop = 0;
    if (id && !MemoryLog.has(id)) {
      const hint = isFragment(id) ? t("special", { name: catalogName(stage.special) })
        : id % 3 === 0 ? t("last", { boss: BOSS_TYPES[stage.boss].name }) : t("first");
      heading.append(element("h3", "", code(id) + "　" + t(isFragment(id) ? "unknown" : "locked")));
      detail.append(element("p", "record-hint", hint));
      const target = isFragment(id) ? stage.special : id % 3 === 0 ? stage.boss : null;
      if (target) {
        const link = button("record-target", "", () => {
          switchBook("catalog", target);
          dialog.querySelector('[data-enemy="' + target + '"]').focus();
        });
        link.append(catalogArt(target, true), element("b", "", catalogName(target)),
          element("span", "", t("tactics") + "　›"));
        detail.append(link);
      }
      return;
    }
    const scene = id ? CHRONICLE[id - 1] : PROLOGUE_CALL;
    heading.append(element("h3", "", translated(scene.title)));
    const cues = [];
    for (const [index, line] of scene.lines.entries()) {
      const row = element("div", "log-line");
      renderLine(row, line);
      const cue = dialogueCue(id, index, row);
      cues.push(cue);
      row.append(cue.control);
      detail.append(row);
    }
    if (cues.length) heading.append(linkVoices(cues, true));
    if (!id) detail.append(element("p", "record-hint", t("help")));
  }

  function renderMemories() {
    list.replaceChildren(button("record-row prologue", t("prologue"), () => selectEntry(0)));
    CHRONICLE.forEach((scene, i) => {
      const id = i + 1;
      if (i % 3 === 0) {
        const number = i / 3 + 1;
        list.append(element("div", "record-group", stageCode(number) + "　" + stageText(number, "place")));
      }
      const row = button("record-row", "", () => selectEntry(id));
      const unlocked = MemoryLog.has(id);
      row.dataset.entry = id;
      row.classList.toggle("waiting", !unlocked);
      const kind = isFragment(id) ? "fragment" : "call";
      row.append(element("span", "", code(id)),
        element("span", "", unlocked ? translated(scene.title) : t(kind)));
      if (!unlocked) {
        const lock = element("span", "record-lock");
        lock.setAttribute("aria-label", t(isFragment(id) ? "unknown" : "locked"));
        row.append(lock);
      }
      list.append(row);
    });
    selectEntry(selectedEntry);
    const active = list.querySelector('[aria-pressed="true"]');
    list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight) / 2;
  }

  function showSheet() {
    const img = sheet.querySelector("img");
    img.alt = translated(FAMILY[selectedPerson].name);
    img.src = imagePath(selectedPerson);
    document.getElementById("sheetName").textContent = img.alt;
    sheet.showModal();
  }

  function selectPerson(id) {
    selectedPerson = id;
    for (const item of people.children) item.setAttribute("aria-pressed", item.dataset.person === id);
    const person = FAMILY[id];
    const text = element("div", "profile-text");
    const role = person.age ? t("age", { age: person.age }) + "　·　" + translated(person.role)
      : translated(person.role);
    text.append(element("span", "profile-role", role),
      element("h3", "", translated(person.name)), element("p", "", translated(person.bio)),
      button("show-sheet", t("sheet") + "　↗", showSheet));
    profile.replaceChildren(portrait(id), text);
  }

  function renderPeople() {
    people.replaceChildren();
    for (const [id, person] of Object.entries(FAMILY)) {
      const tile = button("family-tile", "", () => selectPerson(id));
      tile.dataset.person = id;
      if (CAT_IDS.includes(id)) tile.classList.add("cat-tile");
      const name = element("span", "", translated(person.name));
      tile.append(portrait(id), name);
      people.append(tile);
    }
    selectPerson(selectedPerson);
  }

  const quote = dialog.querySelector(".signal-quote");
  for (const file of dialog.querySelectorAll("#filesPage details")) {
    file.addEventListener("toggle", () => {
      if (!file.open && file.querySelector(".voice-playing")) DialogueVoice.stop();
    });
  }
  dialog.addEventListener("close", () => { if (!dialog.open) DialogueVoice.stop(); });

  function switchBook(book, target) {
    DialogueVoice.stop();
    for (const tab of tabs) {
      const active = tab.dataset.book === book;
      tab.setAttribute("aria-pressed", active);
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
    if (book === "memories") renderMemories();
    if (book === "people") renderPeople();
    if (book === "catalog") renderCatalog(target);
    if (book === "endings") renderEndingGallery();
    if (book === "files") {
      addQuoteControl(quote);
      linkVoices([
        addInlineVoice(document.getElementById("diaryBoy"), "diary_01", speakerName("kakeru")),
        addInlineVoice(document.getElementById("diaryMinaho"), "diary_02", speakerName("minaho")),
      ]);
    }
    dialog.scrollTop = 0;
  }

  function openArchive(id) {
    MemoryLog.load();
    selectedEntry = id ?? CHRONICLE.reduce((last, _, i) => MemoryLog.has(i + 1) ? i + 1 : last, 0);
    updateProgress();
    dialog.showModal();
    switchBook("memories");
  }

  // 他のタブで記録を得た場合、MemoryLog が取り込んだ内容を表示中のページにも反映する。
  window.addEventListener("storage", () => {
    if (!dialog.open || displayedCount === MemoryLog.count) return;
    updateProgress();
    if (!document.getElementById("memoryPage").hidden) renderMemories();
    if (!document.getElementById("endingsPage").hidden) renderEndingGallery();
  });

  for (const tab of tabs) tab.addEventListener("click", () => switchBook(tab.dataset.book));
  for (const modal of [dialog, sheet]) {
    modal.querySelector(".close-book").addEventListener("click", () => modal.close());
    modal.addEventListener("click", event => {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
    });
  }
  document.getElementById("retryMemory").addEventListener("click", () => {
    if (MemoryLog.retry()) {
      for (const notice of document.querySelectorAll(".memory-retry")) {
        const links = notice.parentElement;
        notice.remove();
        links.hidden = !links.childElementCount;
      }
    }
    updateProgress();
  });

  return { openArchive, resetStoryVoice, renderTransmission, renderReportMemories, portrait, clipCue, addInlineVoice };
})();
