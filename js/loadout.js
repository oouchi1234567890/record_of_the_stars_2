// 星のきろく2 — 機体の基礎性能と記録図鑑による武装解放
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const SHIP_TYPES = Object.freeze({
  shin: { name: "SHIN-01", color: "#7ce7ff", speed: 1, rate: 1, energy: ENERGY_CONFIG.max },
  miho: { name: "MIHO-02", color: "#69f6c1", speed: 0.9, rate: 1, energy: ENERGY_CONFIG.max },
  kakeru: { name: "KAKERU-03", color: "#ffb05c", speed: 1.2, rate: 1.25, energy: 80 },
});

const SUPPORT_CONFIG = { repair: 6, barrier: 3, radius: CORE_CONFIG.radius + 14 };
const BIT_CONFIG = { duration: 6, radius: 37, interval: 0.55, speed: 510 };
const ADVANCED_WEAPONS = [Weapon.LASER, Weapon.MISSILE, Weapon.BIT];

// 断片を取り逃しても地球・月のクリア通信で追いつく。エンドレスは全装備で出撃可能。
function armoryLevel(story, equipped = Weapon.NORMAL, log = MemoryLog) {
  if (!story) return ADVANCED_WEAPONS.length;
  const collected = log.count >= 6 || log.has(6) ? 3
    : log.count >= 3 || log.has(3) ? 2 : log.count >= 1 ? 1 : 0;
  // 図鑑への書き込みだけに失敗した場合も、セーブ中の装備を再使用できる。
  return Math.max(collected, ADVANCED_WEAPONS.indexOf(equipped) + 1);
}

function bitPositions(pilot) {
  const angle = (BIT_CONFIG.duration - pilot.bitTime) * 2.8;
  const dx = Math.cos(angle) * BIT_CONFIG.radius;
  const dy = Math.sin(angle) * BIT_CONFIG.radius;
  return [
    { x: pilot.x + dx, y: pilot.y + dy },
    { x: pilot.x - dx, y: pilot.y - dy },
  ];
}
