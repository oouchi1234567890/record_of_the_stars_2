// 星のきろく2 — 選択した言語の台詞を常に1本だけ再生する。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const DialogueVoice = (() => {
  const key = "hoshiNoKiroku2VoiceVolume";
  const saved = readSetting(key);
  let volume = saved === null || !Number.isFinite(Number(saved)) ? 0.7 : clamp(Number(saved), 0, 1);
  let track, setLevel;
  let current = null;

  function finish(ended, failed = false) {
    if (!current) return;
    const { done } = current;
    current = null;
    track.pause();
    BackgroundMusic.setDucked(false);
    // 連続再生は自然に終わった場合だけ次へ。操作や読込エラーでは進めない。
    done(ended, failed);
  }

  function stop() {
    finish(false);
  }

  function play(file, done, offset = 0) {
    stop();
    if (!volume || document.hidden || typeof Audio === "undefined") {
      done(false);
      return;
    }
    if (!track) {
      track = new Audio();
      setLevel = mediaVolumeControl(track);
      track.onplaying = () => {
        if (current && !track.paused) BackgroundMusic.setDucked(true);
      };
      track.onended = () => { if (track.ended) finish(true); };
      track.onerror = () => { if (track.error) finish(false, true); };
      track.onpause = () => { if (track.paused && !track.ended) stop(); };
    }
    const clip = { done };
    current = clip;
    try {
      track.src = file;
      if (!setLevel(volume * volume)) return finish(false, true);
      if (offset) track.currentTime = offset;
      // 早送りで中断された古い play() の失敗は現在の台詞に影響させない。
      track.play().catch(() => { if (current === clip) finish(false, true); });
    } catch {
      finish(false, true);
    }
  }

  function setVolume(value) {
    volume = clamp(Number(value) || 0, 0, 1);
    writeSetting(key, volume);
    if (current && (!volume || !setLevel(volume * volume))) stop();
  }

  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", stop);
  return { play, stop, setVolume, getVolume: () => volume };
})();
