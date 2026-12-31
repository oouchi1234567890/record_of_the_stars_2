// 星のきろく2 — 全6機を相手にする独立したタイムアタック
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

class BossRush {
  constructor(difficulty) {
    this.difficulty = difficulty;
    this.elapsed = 0;
    this.splits = [];
    this.upgrades = ["fireRate", "fireRate", "energyRegen", "energyMax"];
    this.key = "hoshiNoKiroku2Rush." + difficulty;
    this.best = this.readBest();
    this.record = false;
    this.saved = false;
  }

  readBest() {
    const saved = Number(readSetting(this.key));
    return Number.isSafeInteger(saved) && saved > 0 ? saved : 0;
  }

  // 一時停止と強化画面を除いた、実際に戦っていた時間をミリ秒で記録する。
  get time() { return Math.round(this.elapsed * 1000); }

  finishBoss() {
    this.splits.push(this.time);
    if (this.splits.length !== STORY_STAGES.length) return false;
    // 出撃中に別のタブで短縮したベストを遅いタイムで上書きしない。
    const latest = this.readBest();
    if (latest && (!this.best || latest < this.best)) this.best = latest;
    if (this.time > 0 && (!this.best || this.time < this.best)) {
      this.record = true;
      this.best = this.time;
      this.saved = writeSetting(this.key, String(this.time));
    }
    return true;
  }

  get restoreLives() {
    return this.difficulty === Difficulty.EASY ||
      (this.difficulty === Difficulty.NORMAL && this.splits.length === STORY_STAGES.length - 1);
  }

  nextRound(game, choice) {
    this.upgrades.push(choice.id);
    game.beginWave({
      wave: game.wave + 1, difficulty: game.difficulty, score: game.score,
      ship: game.player.ship, weapon: game.player.weapon, upgrades: this.upgrades,
      coreHp: Math.min(CORE_CONFIG.maxHp, game.coreHp + 20),
      lives: this.restoreLives ? PLAYER_CONFIG.initialLives
        : Math.min(PLAYER_CONFIG.initialLives, game.player.lives + 1),
    });
  }
}

function formatRunTime(ms) {
  const two = n => String(Math.floor(n)).padStart(2, "0");
  return two(ms / 60000) + ":" + two(ms / 1000 % 60) + "." + two(ms / 10 % 100);
}
