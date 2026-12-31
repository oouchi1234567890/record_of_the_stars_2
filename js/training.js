// 星のきろく2 — 同じ出現条件で武器と機体を試す訓練場
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

class TrainingSession {
  constructor(target = "formation", infinite = true) {
    this.target = target;
    this.infinite = Boolean(infinite);
    this.kills = 0;
  }

  set target(value) {
    const index = STORY_STAGES.findIndex(stage => stage.special === value || stage.boss === value);
    this._target = index < 0 ? "formation" : value;
    this._stage = Math.max(0, index) + 1;
  }

  get target() { return this._target; }
  get stageNumber() { return this._stage; }

  createManager(scaling) {
    const wave = 1 + (this.stageNumber - 1) * 2;
    if (this.target === STORY_STAGES[this.stageNumber - 1].boss) {
      return new EnemyManager(wave, scaling, buildStoryWave(this.stageNumber * WAVES_PER_STAGE));
    }

    // 射線を比較できるように出現位置と時刻を固定。後半の編隊はECHOの記録完了後に出現。
    const events = [];
    const left = { x: 92, y: 126 };
    const right = { x: CANVAS_WIDTH - left.x, y: left.y };
    if (this.target === "formation") {
      addVFormation(events, 0, left, "scout", 5);
      events.push({ delay: 1.5, type: "shielder", ...right });
      events.push({ delay: 3, type: "splitter", x: CANVAS_WIDTH / 2, y: 40 });
      events.push({ delay: 5.5, type: "driller", x: 60, y: 370 });
      addVFormation(events, 8.5, right, "scout", 5);
    } else {
      for (const [delay, origin] of [[0, left], [4, right], [8.5, left]]) {
        events.push({ delay, type: this.target, ...origin });
        // 修復の対象を射線の手前に配置する。
        if (this.target === "repairer") {
          const offset = origin === left ? 48 : -48;
          events.push({ delay, type: "shielder", x: origin.x + offset, y: origin.y + 45 });
        }
      }
    }
    return new EnemyManager(wave, scaling, events);
  }

  refillEnergy(player) {
    if (this.infinite) player.energy = player.energyMax;
  }
}
