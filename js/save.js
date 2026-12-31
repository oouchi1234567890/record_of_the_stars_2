// save.js — 星のきろく2 の設定とストーリー進行
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function readSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSetting(key, value) {
  try {
    localStorage.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

const StorySave = (() => {
  const key = "hoshiNoKiroku2Story";
  const version = 1;

  // 戦闘中のオブジェクトや派生能力値を取り込まず、必要な項目だけを返す。
  function normalize(record) {
    if (!record || record.version !== version) return null;
    const { name, difficulty, wave, score, coreHp, lives, weapon, upgrades, complete } = record;
    const lastWave = STORY_STAGES.length * WAVES_PER_STAGE;
    // 過去のセーブは保存当時の機体を保ち、操縦する子はカケルにする。
    const { echoCooldown = 0, ship = "shin", pilot = PILOT_IDS[0] } = record;
    if (
      !PILOT_IDS.includes(pilot) ||
      typeof ship !== "string" || !Object.hasOwn(SHIP_TYPES, ship) ||
      !Number.isFinite(echoCooldown) || echoCooldown < 0 || echoCooldown > ECHO_CONFIG.cooldown ||
      typeof name !== "string" || !name.trim() || name.length > 16 ||
      !Object.values(Difficulty).includes(difficulty) ||
      !Number.isInteger(wave) || wave < 1 || wave > lastWave ||
      !Number.isSafeInteger(score) || score < 0 ||
      !Number.isInteger(coreHp) || coreHp < 1 || coreHp > CORE_CONFIG.maxHp ||
      !Number.isInteger(lives) || lives < 1 || lives > PLAYER_CONFIG.initialLives ||
      !Object.values(Weapon).includes(weapon) ||
      typeof complete !== "boolean" || (complete && wave !== lastWave)
    ) return null;

    // ステージ最終ウェーブでは強化を選択しない。重複した強化IDは有効。
    const cleared = wave - 1;
    const expected = cleared - Math.floor(cleared / WAVES_PER_STAGE);
    if (!Array.isArray(upgrades) || upgrades.length !== expected) return null;
    for (const id of upgrades) {
      if (!UPGRADE_POOL.some((option) => option.id === id)) return null;
    }
    return { version, name, ship, pilot, difficulty, wave, score, coreHp, lives, weapon, upgrades: [...upgrades], complete, echoCooldown };
  }

  // 未保存 (null) と一時的な読み取り失敗 (undefined) を区別する。
  function readSlot() {
    try {
      return localStorage.getItem(key);
    } catch {
      return undefined;
    }
  }

  function load(raw = readSlot()) {
    if (raw === undefined) return { status: "unavailable", data: null };
    if (raw === null) return { status: "empty", data: null };
    let record;
    try {
      record = JSON.parse(raw);
    } catch {
      return { status: "invalid", data: null };
    }
    if (Number.isInteger(record?.version) && record.version !== version) {
      return { status: "incompatible", data: null };
    }
    const data = normalize(record);
    return { status: data ? "ok" : "invalid", data };
  }

  // 出撃時に確認した記録を保持する。タイトルに戻った際の一覧更新では変更しない。
  let expected;
  let changed = false;
  function begin(slot) {
    expected = slot ?? null;
    changed = false;
  }

  function write(checkpoint) {
    const data = normalize(checkpoint);
    if (!data) return false;
    const current = readSlot();
    if (current === undefined) return false;
    changed = expected !== undefined && current !== expected;
    if (changed) return false;
    // 保存に失敗した場合は比較元を維持し、同じ記録から再試行できるようにする。
    const raw = JSON.stringify(data);
    if (!writeSetting(key, raw)) return false;
    if (expected !== undefined) expected = raw;
    return true;
  }

  return Object.freeze({ load, write, begin, readSlot, get changed() { return changed; } });
})();
