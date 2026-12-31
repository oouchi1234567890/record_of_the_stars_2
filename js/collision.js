// collision.js — 円同士の当たり判定とベクトル系ユーティリティ

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function distance(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
}

// a, b は { x, y, radius } を持つオブジェクト
function circlesCollide(a, b) {
  const r = a.radius + b.radius;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy <= r * r;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// 表示した線分の最短距離で判定する。予告線には当たり判定がない。
function beamHits(beam, target) {
  if (!beam.active) return false;
  const dx = Math.cos(beam.angle);
  const dy = Math.sin(beam.angle);
  const t = clamp((target.x - beam.x) * dx + (target.y - beam.y) * dy, 0, beam.length);
  return distance(beam.x + dx * t, beam.y + dy * t, target.x, target.y)
    <= beam.width / 2 + target.radius;
}

// (ax, ay) から (bx, by) への単位ベクトル。距離0のときは (0, -1) を返す
function unitVector(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d === 0) return { x: 0, y: -1 };
  return { x: dx / d, y: dy / d };
}
