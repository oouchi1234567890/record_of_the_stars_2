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
    // ECHO実装前のバージョン1には再充填時間がない。
    const { echoCooldown = 0, ship = "shin" } = record;
    if (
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
    return { version, name, ship, difficulty, wave, score, coreHp, lives, weapon, upgrades: [...upgrades], complete, echoCooldown };
  }

  function load() {
    let raw;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return { status: "unavailable", data: null };
    }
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

  function write(checkpoint) {
    const data = normalize(checkpoint);
    // 先に既存データを消さず、一度の書き込みで置き換える。
    return data !== null && writeSetting(key, JSON.stringify(data));
  }

  return Object.freeze({ load, write });
})();
