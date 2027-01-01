// 星のきろく2 — タイトル表示に必要なファイルの読み込み状況
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

(() => {
  const copy = {
    ja: ["星のきろく2", "読み込み中…", "起動準備中…", "読み込めませんでした", "再読み込み", "MB"],
    en: ["Hoshi no Kiroku 2", "Loading…", "Getting ready…", "Could not load the game", "Reload", "MB"],
    fr: ["Hoshi no Kiroku 2", "Chargement…", "Préparation…", "Échec du chargement", "Réessayer", "Mo"],
    es: ["Hoshi no Kiroku 2", "Cargando…", "Preparando el juego…", "No se pudo cargar el juego", "Reintentar", "MB"],
  };
  let lang = "ja";
  try {
    const saved = localStorage.getItem("hoshiNoKiroku2Language");
    if (Object.hasOwn(copy, saved)) lang = saved;
  } catch (_) { /* 保存が無効な場合はゲームと同じく日本語を使う。 */ }

  const [title, loading, preparing, failure, retryLabel, unit] = copy[lang];
  const sizes = JSON.parse(document.getElementById("startupSizes").textContent);
  const screen = document.getElementById("startupScreen");
  const message = document.getElementById("startupMessage");
  const percent = document.getElementById("startupPercent");
  const bar = document.getElementById("startupBar");
  const amount = document.getElementById("startupBytes");
  const retry = document.getElementById("startupRetry");
  const total = Object.values(sizes).reduce((a, b) => a + b, 0);
  const received = new Map();
  const mb = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const format = bytes => mb.format(bytes / 1e6) + " " + unit;
  const start = performance.now();
  let loaded = 0;
  let failed = false;
  screen.lang = lang;
  document.getElementById("startupTitle").textContent = title;
  message.textContent = loading;
  retry.textContent = retryLabel;
  retry.addEventListener("click", () => location.reload());
  screen.addEventListener("cancel", event => event.preventDefault());
  // タイトルメニューのショートカットが先に反応しないようにする。
  const guardKeys = event => event.stopImmediatePropagation();
  window.addEventListener("keydown", guardKeys, true);
  screen.showModal();
  bar.max = total;

  function fail() {
    if (failed) return;
    failed = true;
    message.textContent = failure;
    retry.hidden = false;
    retry.focus();
  }

  // 圧縮前のファイルサイズに揃え、同一ファイルの重複通知を除外する。
  function report(path, bytes = sizes[path]) {
    if (failed || !Object.hasOwn(sizes, path)) return;
    const before = received.get(path) || 0;
    const after = Math.min(bytes, sizes[path]);
    if (after <= before) return;
    received.set(path, after);
    loaded += after - before;
    bar.value = loaded;
    percent.textContent = Math.floor(loaded * 100 / total) + (lang === "fr" ? " %" : "%");
    amount.textContent = format(loaded) + " / " + format(total);
    if (loaded === total) message.textContent = preparing;
  }

  // ブラウザが読み込むCSS・スクリプトは完了時に加算する。再取得はしない。
  function onResource(event) {
    const node = event.target;
    const url = node.getAttribute?.("src") || node.getAttribute?.("href");
    if (!url) return;
    const path = url.split("?")[0];
    if (!Object.hasOwn(sizes, path)) return;
    if (event.type === "error") fail();
    else report(path);
  }
  document.addEventListener("load", onResource, true);
  document.addEventListener("error", onResource, true);
  report("js/startup.js");

  const parsed = new Promise(resolve => document.addEventListener("DOMContentLoaded", resolve, { once: true }));
  async function loadArtwork(path) {
    let objectUrl;
    try {
      // file: では fetch が制限されるため、通常の img の読込完了を使用する。
      if (location.protocol === "https:" || location.protocol === "http:") {
        const response = await fetch(path, { priority: "high" });
        if (!response.ok) throw new Error(path);
        let blob;
        if (response.body?.getReader) {
          const reader = response.body.getReader();
          const chunks = [];
          let count = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            count += value.byteLength;
            report(path, count);
          }
          blob = new Blob(chunks, { type: "image/png" });
        } else {
          blob = await response.blob();
        }
        objectUrl = URL.createObjectURL(blob);
      }
      await parsed;
      const image = document.querySelector('img[data-src="' + path + '"]');
      image.src = objectUrl || path;
      await image.decode();
      report(path);
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }
  async function loadDocument() {
    await parsed;
    report("index.html");
    await document.fonts.load('500 16px "Hoshi Maru"');
    report("assets/fonts/hoshi-maru-medium.woff2");
  }
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const images = Object.keys(sizes).filter(path => path.endsWith(".png"));
  Promise.all([loadDocument(), ...images.map(loadArtwork)]).then(async () => {
    if (failed || loaded !== total) return fail();
    // キャッシュから一瞬で開く場合も完了表示を確認できるようにする。
    await wait(Math.max(160, 560 - (performance.now() - start)));
    document.removeEventListener("load", onResource, true);
    document.removeEventListener("error", onResource, true);
    window.removeEventListener("keydown", guardKeys, true);
    screen.close();
    screen.remove();
  }).catch(fail);
})();
