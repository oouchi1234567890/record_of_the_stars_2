// 星のきろく2 — 結末の再生と図鑑の上映室
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const { showEnding, endingOpen, renderEndingGallery } = (() => {
  const el = id => document.getElementById(id);
  const dialog = el("endingDialog");
  const canvas = el("endingCanvas");
  const ctx = canvas.getContext("2d");
  const next = el("endingNext");
  const prev = el("endingPrev");
  const auto = el("endingAuto");
  const script = dialog.querySelector(".ending-script");
  const t = key => I18n.t("ending." + key);
  let frames, index, clock, autoplay, animation, started, previous, reduced;
  let onReturn;
  const label = key => key.toUpperCase() + " END";

  function setAuto(active) {
    autoplay = active;
    auto.textContent = t(active ? "pause" : "auto");
    auto.setAttribute("aria-pressed", String(active));
    started = clock;
  }

  function displayFrame(n) {
    const speaker = el("endingSpeaker");
    const keepFocus = speaker.contains(document.activeElement);
    DialogueVoice.stop();
    index = n;
    started = clock;
    const [scene, id, ...line] = frames[n];
    const last = n === frames.length - 1;
    // 操作中のボタンが非表示や無効になっても、矢印キーを受け取れるようにする。
    if ((last && document.activeElement === auto) || (n === 0 && document.activeElement === prev)) {
      next.focus({ preventScroll: true });
    }
    prev.disabled = n === 0;
    next.textContent = t("back");
    if (!last) next.textContent = I18n.t("book.next") + "　›";
    if (last) setAuto(false);
    auto.hidden = last;
    speaker.textContent = last ? "FIN　·　© 2026 Shinsuke Oouchi" :
      speakerName(id);
    el("endingText").textContent = translated(line);
    const key = endingClip(dialog.dataset.ending, n);
    if (key) {
      const name = key === "common_01" ? t("reply") : key === "true_final" ? t("eight") : speakerName(id);
      const cue = clipCue(key, name, script, {
        story: true,
        onStart: () => setAuto(!last),
        onFinish(ended) {
          if (ended && autoplay && !last && dialog.open) displayFrame(n + 1);
          else setAuto(false);
        },
      });
      speaker.append(cue.control);
      cue.playIfEnabled();
      if (keepFocus) cue.control.focus({ preventScroll: true });
    } else if (keepFocus) {
      next.focus({ preventScroll: true });
    }
    el("endingCount").textContent = (index + 1) + " / " + frames.length;
    el("endingTrack").firstElementChild.style.width = (index + 1) * 100 / frames.length + "%";
    drawEndingArt(ctx, scene, clock, reduced);
  }

  function animate(now) {
    if (!dialog.open) return;
    clock += clamp((now - previous) / 1000, 0, 0.1);
    previous = now;
    // ボイスが0%のときだけ、音声の終了を待たずに字幕を6秒ごとに送る。
    if (autoplay && !DialogueVoice.getVolume() && clock - started >= 6) displayFrame(index + 1);
    else if (!reduced) drawEndingArt(ctx, frames[index][0], clock, false);
    animation = requestAnimationFrame(animate);
  }

  function showEnding(kind = unlockedEnding(), afterClose) {
    const available = unlockedEnding();
    if (dialog.open || !available || (kind !== "normal" && kind !== available)) return;
    frames = ENDINGS[kind].frames;
    onReturn = afterClose;
    dialog.dataset.ending = kind;
    el("endingKind").textContent = label(kind);
    el("endingTitle").textContent = translated(ENDINGS[kind].title);
    clock = 0;
    reduced = el("reducedEffects").checked;
    previous = performance.now();
    setAuto(false);
    displayFrame(0);
    dialog.showModal();
    next.focus({ preventScroll: true });
    animation = requestAnimationFrame(animate);
  }

  prev.addEventListener("click", () => displayFrame(index - 1));
  next.addEventListener("click", () => {
    if (index === frames.length - 1) dialog.close();
    else displayFrame(index + 1);
  });
  auto.addEventListener("click", () => {
    const voice = el("endingSpeaker").querySelector(".voice-key");
    if (voice && !voice.disabled) voice.click();
    else setAuto(!autoplay);
  });
  el("endingClose").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    cancelAnimationFrame(animation);
    if (script.classList.contains("voice-playing")) DialogueVoice.stop();
    const callback = onReturn;
    onReturn = null;
    callback?.();
  });
  dialog.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.repeat && ["Space", "Enter", "ArrowLeft", "ArrowRight"].includes(event.code)) {
      event.preventDefault();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      if (event.key === "ArrowLeft") prev.click();
      else if (index < frames.length - 1) next.click();
    }
  });

  function renderEndingGallery() {
    const page = el("endingsPage");
    const available = unlockedEnding();
    page.replaceChildren();
    for (const [kind, ending] of Object.entries(ENDINGS)) {
      const card = document.createElement("button");
      const art = document.createElement("canvas");
      art.width = 960;
      art.height = 540;
      art.setAttribute("aria-hidden", "true");
      drawEndingArt(art.getContext("2d"), ending.cover, 0, true);
      card.type = "button";
      card.dataset.ending = kind;
      card.disabled = !available || (kind === "true" && kind !== available);
      const tag = document.createElement("span");
      tag.textContent = label(kind);
      const title = document.createElement("strong");
      title.textContent = card.disabled ? "—　—　—" : translated(ending.title);
      const info = document.createElement("small");
      info.textContent = !card.disabled ? t(kind + "Seen") : available
        ? I18n.t("ending.remaining", { n: CHRONICLE.length - MemoryLog.count }) : t(kind + "Lock");
      card.append(art, tag, title, info);
      if (!card.disabled) {
        const watch = document.createElement("b");
        watch.textContent = t("play") + "　›";
        card.append(watch);
        card.addEventListener("click", () => showEnding(kind));
      }
      page.append(card);
    }
    if (available) {
      const home = document.createElement("p");
      home.className = "inline-voice";
      home.textContent = t("home");
      addInlineVoice(home, "home", t("home"));
      page.append(home);
    }
  }

  return { showEnding, endingOpen: () => dialog.open, renderEndingGallery };
})();
