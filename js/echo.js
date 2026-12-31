// 星のきろく2 — 直近の航跡と実際に発射された攻撃を記録する。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

// 1/60 秒などを積み重ねたときの境界の丸め誤差を吸収する。
const ECHO_EPSILON = 1e-8;

class EchoReplay {
  constructor(player, cooldown = 0) {
    this.time = 0;
    this.cooldown = cooldown;
    this.frames = [this.pose(player)];
    this.attacks = [];
    this.playback = null;
    this.ghost = null;
  }

  get recorded() {
    return this.time + ECHO_EPSILON >= ECHO_CONFIG.duration ? ECHO_CONFIG.duration : this.time;
  }

  get ready() {
    return this.recorded === ECHO_CONFIG.duration && this.cooldown === 0;
  }

  get remaining() {
    return this.playback ? this.playback.end - this.time : 0;
  }

  pose(player) {
    return {
      time: this.time, ship: player.ship, bitTime: player.bitTime,
      x: player.x, y: player.y, facing: { ...player.facing },
      thrust: player.thrust, dashing: player.isDashing,
    };
  }

  recordAttack(attack) {
    this.attacks.push({ ...attack, time: this.time });
  }

  activate() {
    if (!this.ready) return false;
    this.cooldown = ECHO_CONFIG.cooldown;
    // 再生中も実機の記録は続ける。再生開始時点の履歴を別に保持する。
    this.playback = {
      frames: this.frames.slice(), attacks: this.attacks.slice(),
      start: this.time - ECHO_CONFIG.duration,
      end: this.time + ECHO_CONFIG.duration, nextAttack: 0, lastFlash: -Infinity,
    };
    this.moveGhost(this.time - ECHO_CONFIG.duration);
    return true;
  }

  moveGhost(time) {
    // 記録時と再生時でフレームレートが異なる場合も同じ時刻の位置を使う。
    const { frames, lastFlash } = this.playback;
    while (frames.length > 1 && frames[1].time <= time + ECHO_EPSILON) frames.shift();
    const [a, b] = frames;
    const ratio = b ? clamp((time - a.time) / (b.time - a.time), 0, 1) : 0;
    this.ghost = {
      ...a,
      x: b ? a.x + (b.x - a.x) * ratio : a.x,
      y: b ? a.y + (b.y - a.y) * ratio : a.y,
      shotGlow: Math.max(0, 1 - (time - lastFlash) / 0.075),
    };
  }

  update(dt, player, fire) {
    if (dt <= 0) return;
    this.time += dt;
    this.cooldown = this.cooldown <= dt + ECHO_EPSILON ? 0 : this.cooldown - dt;
    const cutoff = this.time - ECHO_CONFIG.duration;
    this.frames.push(this.pose(player));
    // 先頭の補間に必要な1点だけ、記録範囲の直前に残す。
    while (this.frames.length > 1 && this.frames[1].time <= cutoff) this.frames.shift();
    while (this.attacks.length && this.attacks[0].time < cutoff - ECHO_EPSILON) this.attacks.shift();

    const replay = this.playback;
    if (!replay) return;
    // 現在の8秒前が再生位置。フレームをまたいだ攻撃も一度ずつ処理する。
    while (replay.nextAttack < replay.attacks.length &&
           replay.attacks[replay.nextAttack].time <= cutoff + ECHO_EPSILON) {
      const attack = replay.attacks[replay.nextAttack++];
      if (attack.weapon !== Weapon.EMP && attack.weapon !== Weapon.BIT) replay.lastFlash = attack.time;
      fire(attack);
    }
    if (this.remaining <= ECHO_EPSILON) {
      this.playback = null;
      this.ghost = null;
    } else {
      this.moveGhost(cutoff);
    }
  }
}
