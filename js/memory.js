// 星のきろく2 — 航路のセーブと独立して、獲得済みの記録だけを蓄積する。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const MemoryLog = (() => {
  const key = "hoshiNoKiroku2Memory";
  const version = 1;
  const ids = new Set();
  let saved = true;

  function validId(id) {
    return Number.isInteger(id) && id >= 1 && id <= STORY_STAGES.length * 3;
  }

  function decode(raw) {
    if (raw === null) return new Set();
    try {
      const data = JSON.parse(raw);
      if (data?.version !== version || !Array.isArray(data.ids) ||
          !data.ids.every(validId)) return null;
      return new Set(data.ids);
    } catch {
      return null;
    }
  }

  // 書き込む直前にも他のタブの記録を取り込む。破損・未対応のデータは上書きしない。
  function merge(additions, persist = true) {
    let stored;
    try {
      stored = decode(localStorage.getItem(key));
    } catch {
      stored = null;
    }
    if (stored) for (const id of stored) ids.add(id);
    const before = ids.size;
    for (const id of additions) ids.add(id);
    saved = stored !== null && stored.size === ids.size;
    if (persist && stored !== null && !saved) {
      const data = { version, ids: [...ids].sort((a, b) => a - b) };
      saved = writeSetting(key, JSON.stringify(data));
    }
    return ids.size > before;
  }

  function load() {
    merge([], false);
    return saved;
  }

  function retry() {
    merge([]);
    return saved;
  }

  function unlock(id) {
    return validId(id) && !ids.has(id) && merge([id]);
  }

  // StorySaveが検証したウェーブ開始時点の記録から、クリア済みの通信のみを復元する。
  // 特殊機を撃破したかどうかは、進行度だけでは判定できない。
  function restore(record) {
    const lastWave = STORY_STAGES.length * WAVES_PER_STAGE;
    if (record?.version !== 1 || !Number.isInteger(record.wave) ||
        record.wave < 1 || record.wave > lastWave || typeof record.complete !== "boolean" ||
        (record.complete && record.wave !== lastWave)) return false;
    const cleared = record.complete ? record.wave : record.wave - 1;
    const earned = [];
    for (let stage = 0; stage < STORY_STAGES.length; stage++) {
      if (cleared >= stage * WAVES_PER_STAGE + 1) earned.push(stage * 3 + 1);
      if (cleared >= (stage + 1) * WAVES_PER_STAGE) earned.push(stage * 3 + 3);
    }
    return merge(earned);
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", event => {
      // 同時に保存した場合にもイベントの内容と現在の保存内容の両方を残す。
      if (event.key === key && event.newValue !== null) merge(decode(event.newValue) || []);
    });
  }

  return Object.freeze({
    load, restore, unlock, retry,
    has: id => ids.has(id),
    get count() { return ids.size; },
    get saved() { return saved; },
  });
})();
