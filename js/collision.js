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

// 1フレーム内に二つの円が初めて接触する時点 (0〜1)。相対移動で
// |始点の差 + t × 移動量の差|² = 半径の和² を解く。接触しなければ Infinity。
function contactTime(a, b) {
  // 発射直後でまだ移動していない弾には、発射前の相手の動きを含めない。
  if (a.prevX === undefined) return circlesCollide(a, b) ? 0 : Infinity;
  const x = a.prevX - (b.prevX ?? b.x);
  const y = a.prevY - (b.prevY ?? b.y);
  const radius = a.radius + b.radius;
  const outside = x * x + y * y - radius * radius;
  if (outside <= 0) return 0;
  const dx = a.x - b.x - x;
  const dy = a.y - b.y - y;
  const toward = -(x * dx + y * dy);
  if (toward <= 0) return Infinity;
  const discriminant = toward * toward - (dx * dx + dy * dy) * outside;
  if (discriminant < 0) return Infinity;
  const t = outside / (toward + Math.sqrt(discriminant));
  return t <= 1 ? t : Infinity;
}

function positionAt(body, time) {
  return {
    x: body.x + ((body.prevX ?? body.x) - body.x) * (1 - time),
    y: body.y + ((body.prevY ?? body.y) - body.y) * (1 - time),
  };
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
