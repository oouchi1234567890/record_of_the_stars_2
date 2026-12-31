// game.js — 星のきろく のゲーム進行管理
// 防衛コア・重力フィールド・EMP・コンボ・選択式アップグレードを含む

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.state = GameState.TITLE;
    this.newMemories = [];
    this.armory = ADVANCED_WEAPONS.length;
    this.difficulty = loadDifficulty();
    this.score = 0;
    this.highScore = loadHighScore();
    this.wave = 1;
    this.mode = "endless";
    this.pilot = PILOT_IDS[0];
    this.rush = null;
    this.training = null;
    this.checkpoint = null;
    this.saved = false;

    this.ordnance = new Ordnance();
    this.barrier = 0;
    this.player = new Player();
    this.echo = new EchoReplay(this.player);
    this.projectiles = new ProjectileManager();
    this.enemyManager = new EnemyManager(this.wave, this.getScaling());

    this.coreHp = CORE_CONFIG.maxHp;

    this.input = {
      up: false,
      down: false,
      left: false,
      right: false,
      fire: false,
      target: null,
      stick: null,
      touchMissile: false,
      tapMissile: false,
      touchFire: false,
      tapFire: false,
    };

    // 重力フィールド（同時に1つだけ展開できる）
    this.gravityField = null; // { x, y, timer }
    this.gravityCooldown = 0;
    this.gravityCooldownMax = GRAVITY_FIELD_CONFIG.cooldown;

    // コンボ
    this.combo = 0;
    this.comboTimer = 0;

    this.view = new BattleView();

    // ウェーブクリア時のアップグレード候補
    this.upgradeChoices = [];
    this.lastWaveBonus = 0;

    this.onStateChange = null;
  }

  getScaling() {
    return (
      DIFFICULTY_SETTINGS[this.difficulty] ||
      DIFFICULTY_SETTINGS[DEFAULT_DIFFICULTY]
    );
  }

  setDifficulty(difficulty) {
    this.difficulty = difficulty;
    saveDifficulty(difficulty);
  }

  setState(state) {
    this.state = state;
    if (this.onStateChange) this.onStateChange(state);
  }

  get story() { return this.mode === "story"; }

  get stageNumber() {
    if (this.rush) return this.wave;
    if (this.training) return this.training.stageNumber;
    return Math.floor((this.wave - 1) / WAVES_PER_STAGE) + 1;
  }

  get waveInStage() {
    return this.story ? (this.wave - 1) % WAVES_PER_STAGE + 1 : this.wave;
  }

  startNewGame({
    story = false, mode = story ? "story" : "endless", name = "ORBIT", ship = "shin", pilot = PILOT_IDS[0],
    target = "formation", infinite = true,
  } = {}) {
    this.mode = mode;
    this.pilot = PILOT_IDS.includes(pilot) ? pilot : PILOT_IDS[0];
    this.rush = mode === "rush" ? new BossRush(this.difficulty) : null;
    this.training = mode === "training" ? new TrainingSession(target, infinite) : null;
    this.saved = false;
    this.checkpoint = null;
    this.beginWave({
      version: 1, name, ship, pilot: this.pilot, difficulty: this.difficulty, wave: 1, score: 0,
      coreHp: CORE_CONFIG.maxHp, lives: PLAYER_CONFIG.initialLives,
      weapon: Weapon.NORMAL, upgrades: this.rush?.upgrades || [], complete: false,
    }, this.story);
  }

  // 自動再出現時は撃破数を引き継ぐ。手動リセットや機体・標的の変更では最初から。
  resetDrill(ship = this.player.ship, target = this.training?.target, repeat = false) {
    if (!this.training) return;
    this.training.target = target;
    if (!repeat) this.training.kills = 0;
    this.beginWave({
      wave: repeat ? this.wave + 1 : 1, difficulty: this.difficulty, score: 0,
      coreHp: CORE_CONFIG.maxHp, lives: PLAYER_CONFIG.initialLives,
      ship, weapon: this.player.weapon, upgrades: [],
    });
  }

  // 出撃・再挑戦・ロードで同じ初期化を使い、一時効果や強化の二重適用を防ぐ。
  beginWave(record, save = false) {
    this.score = record.score;
    this.wave = record.wave;
    this.difficulty = record.difficulty;
    this.coreHp = record.coreHp;
    this.player.reset(record.ship);
    this.player.lives = record.lives;
    this.player.weapon = record.weapon;
    this.echo = new EchoReplay(this.player, record.echoCooldown);
    this.gravityCooldownMax = GRAVITY_FIELD_CONFIG.cooldown;
    for (const id of record.upgrades) {
      UPGRADE_POOL.find((upgrade) => upgrade.id === id).apply(this);
    }
    this.projectiles.reset();
    // 編隊は毎回変化するが、敵の耐久・速度補正はステージごとに2段階ずつ上げる。
    if (this.training) {
      this.enemyManager = this.training.createManager(this.getScaling());
    } else if (this.story || this.rush) {
      const wave = this.rush ? this.wave * WAVES_PER_STAGE : this.wave;
      this.enemyManager = new EnemyManager(
        1 + (this.stageNumber - 1) * 2, this.getScaling(), buildStoryWave(wave),
      );
    } else {
      this.enemyManager = new EnemyManager(this.wave, this.getScaling());
    }
    this.gravityField = null;
    this.gravityCooldown = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.resetView();
    this.upgradeChoices = [];
    this.lastWaveBonus = 0;
    if (this.story) {
      this.checkpoint = record;
      if (save) this.saved = StorySave.write(record);
    }
    this.setState(GameState.PLAYING);
  }

  loadStory(record) {
    MemoryLog.restore(record);
    if (record.complete) return;
    this.mode = "story";
    this.pilot = PILOT_IDS.includes(record.pilot) ? record.pilot : PILOT_IDS[0];
    this.training = this.rush = null;
    this.saved = true;
    this.beginWave(record);
  }

  restart() {
    if (this.training) this.resetDrill();
    else if (!this.story) this.startNewGame({ mode: this.mode, ship: this.player.ship, pilot: this.pilot });
    else if (!this.checkpoint.complete) this.beginWave(this.checkpoint);
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
    } else if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
    }
  }

  goToTitle() {
    this.setState(GameState.TITLE);
  }

  // ウェーブクリア画面で選ばれたアップグレードを適用して次のウェーブへ
  chooseUpgrade(index) {
    const choice = this.upgradeChoices[index];
    if (!choice || this.state !== GameState.WAVE_CLEAR) return;
    if (this.rush) return this.rush.nextRound(this, choice);
    if (this.story) {
      this.beginWave({
        ...this.nextRecord(),
        ...this.storyResupply(),
        upgrades: [...this.checkpoint.upgrades, choice.id],
      }, true);
      return;
    }
    choice.apply(this);
    this.startNextWave();
  }

  // 追い込まれた状態のまま次のチェックポイントが固定されるのを軽減する。
  // 実際の補給は強化選択時の一度だけ。再挑戦やロード時はセーブ値をそのまま使う。
  storyResupply() {
    if (!this.story) return null;
    const easy = this.difficulty === Difficulty.EASY;
    const beforeBoss = this.waveInStage === WAVES_PER_STAGE - 1;
    if (!easy && !(beforeBoss && this.difficulty === Difficulty.NORMAL)) return null;
    const coreHp = Math.max(this.coreHp, easy ? 40 : 25);
    const lives = Math.max(this.player.lives, 2);
    return coreHp === this.coreHp && lives === this.player.lives ? null : { coreHp, lives };
  }

  nextRecord() {
    return {
      ...this.checkpoint,
      wave: this.wave + 1,
      weapon: this.player.weapon,
      score: this.score,
      coreHp: this.coreHp,
      lives: this.player.lives,
      echoCooldown: this.echo.cooldown,
    };
  }

  startNextStage() {
    if (this.state === GameState.STAGE_CLEAR) this.beginWave(this.checkpoint);
  }

  resetView() {
    this.ordnance = new Ordnance();
    this.barrier = 0;
    this.player.bitTime = this.player.bitCooldown = 0;
    this.newMemories = [];
    this.armory = armoryLevel(this.story, this.player.weapon);
    this.initialArmory = this.armory;
    // エンドレスも5ウェーブごとに航路を巡る。敵の生成と難易度は独立。
    const index = (this.stageNumber - 1) % STORY_STAGES.length;
    this.view.reset(STORY_STAGES[index].id);
  }

  startNextWave() {
    this.wave += 1;
    this.resetView();
    this.echo = new EchoReplay(this.player, this.echo.cooldown);
    this.projectiles.reset();
    this.enemyManager = new EnemyManager(this.wave, this.getScaling());
    this.gravityField = null;
    this.combo = 0;
    this.comboTimer = 0;
    this.player.energy = this.player.energyMax;
    this.setState(GameState.PLAYING);
  }

  getComboMultiplier() {
    for (const tier of COMBO_CONFIG.tiers) {
      if (this.combo >= tier.count) return tier.multiplier;
    }
    return 1.0;
  }

  addScore(points) {
    if (this.training) return;
    this.score += Math.round(points);
    if (this.rush) return;
    if (this.score > this.highScore) {
      this.highScore = Math.max(this.score, loadHighScore());
      if (this.score === this.highScore) saveHighScore(this.highScore);
    }
  }

  registerKill(enemy) {
    this.combo += 1;
    this.comboTimer = COMBO_CONFIG.window;
    this.addScore(enemy.score * this.getComboMultiplier());
  }

  // ===== プレイヤーの行動 =====

  activateEcho() {
    if (this.state !== GameState.PLAYING || this.enemyManager.boss?.dead) return false;
    if (!this.echo.activate()) {
      AudioFX.warning();
      return false;
    }
    AudioFX.echo();
    return true;
  }

  tryFire(now, frameMs = 0, weapon = this.player.weapon) {
    if (!this.canEquip(weapon)) return;
    const p = this.player;
    if (!p.canFire(now) || (weapon === Weapon.BIT && p.bitTime > 0)) return;
    const cost = ENERGY_CONFIG.costs[weapon];
    if (p.energy < cost) {
      AudioFX.warning();
      return;
    }

    p.spendEnergy(cost);
    // 連射間隔の端数だけ次のフレームに繰り越す。入力を離した時間は貯めない。
    const late = now - p.lastFireTime - p.lastDelay;
    p.lastFireTime = late <= frameMs ? now - late : now;
    const delay = weapon === Weapon.LASER ? 2.5 : weapon === Weapon.MISSILE ? 4 : 1;
    p.lastDelay = p.fireInterval * delay;
    if (weapon === Weapon.BIT) {
      p.bitTime = BIT_CONFIG.duration;
      p.bitCooldown = 0;
      AudioFX.bit();
      return;
    }
    if (weapon === Weapon.EMP) {
      this.echo.recordAttack({ weapon, x: p.x, y: p.y });
      this.fireEmp();
      return;
    }

    p.flashShot();
    const origin = p.getNosePosition();

    // 照準：最も近い画面内の敵。いなければ機体の向き
    const target = this.findNearestEnemy(p.x, p.y);
    const speed = PROJECTILE_CONFIG.player.speed * p.bulletSpeedMult;
    let angle;
    if (target) {
      angle = weapon === Weapon.NORMAL || weapon === Weapon.SPREAD
        ? this.aimShot(origin, target, speed)
        : Math.atan2(target.y - origin.y, target.x - origin.x);
    } else {
      angle = Math.atan2(p.facing.y, p.facing.x);
    }

    const attack = {
      weapon, ...origin, angle, speed,
    };
    this.echo.recordAttack(attack);
    this.fireVolley(attack);
    if (weapon === Weapon.LASER) AudioFX.laser();
    else if (weapon === Weapon.MISSILE) AudioFX.missile();
    else if (weapon === Weapon.SPREAD) AudioFX.spread();
    else AudioFX.shoot();
  }

  // コアへ直進する高速機は、現在位置に向けて撃ち続けても横からは命中しない。
  // 弾の進行方向に直交する敵の速度成分だけを補正する。
  aimShot(origin, target, speed) {
    const angle = Math.atan2(target.y - origin.y, target.x - origin.x);
    if (target.type !== "driller" || target.isStunned) return angle;
    const direction = Math.atan2(CORE_CONFIG.y - target.y, CORE_CONFIG.x - target.x);
    const lead = Math.asin(clamp(Math.sin(direction - angle) * target.speed / speed, -1, 1));
    // 遠距離の迎撃には機体の位置取りや弾速強化も必要。補正範囲を約0.16秒分に抑える。
    const range = Math.max(1, distance(origin.x, origin.y, target.x, target.y));
    return angle + lead * Math.min(1, 0.16 * speed / range);
  }

  // 再生弾は当時の照準と弾速を使い、実機のエネルギーや連射間隔に干渉しない。
  fireVolley(attack, echo = false) {
    const { weapon, x, y, angle, speed } = attack;
    if (weapon === Weapon.LASER) return this.ordnance.laser(this, attack, echo);
    if (weapon === Weapon.MISSILE) return this.ordnance.missiles(this, attack, echo);
    const spread = weapon === Weapon.SPREAD ? 1 : 0;
    for (let i = -spread; i <= spread; i++) {
      this.projectiles.firePlayerShot(x, y, angle + i * PROJECTILE_CONFIG.spreadAngle, speed, echo, weapon);
    }
  }

  // ビットは武器の切替後も作動。ECHOには実際に撃った弾の発射位置と方向を残す。
  updateBits(dt) {
    const p = this.player;
    if (p.bitTime <= 0) return;
    p.bitTime = Math.max(0, p.bitTime - dt);
    p.bitCooldown = Math.max(0, p.bitCooldown - dt);
    if (!p.bitTime || p.bitCooldown > 0 || this.isJammed(p.x, p.y)) return;
    for (const origin of bitPositions(p)) {
      const target = this.findNearestEnemy(origin.x, origin.y);
      if (!target) continue;
      const angle = this.aimShot(origin, target, BIT_CONFIG.speed);
      const attack = { weapon: Weapon.BIT, ...origin, angle, speed: BIT_CONFIG.speed };
      this.echo.recordAttack(attack);
      this.fireVolley(attack);
      p.bitCooldown = BIT_CONFIG.interval;
    }
  }

  fireEmp({ x, y } = this.player, echo = false) {
    this.view.emp(x, y, echo);
    this.projectiles.clearEnemyShotsWithin(x, y, EMP_CONFIG.radius);
    for (const enemy of this.enemyManager.aliveEnemies) {
      if (enemy.dead || (enemy.isBoss && !enemy.isOnScreen())) continue;
      const inRange = enemy.isBoss
        ? enemy.bodies.some(body => distance(body.x, body.y, x, y) <= EMP_CONFIG.radius + body.radius)
        : distance(enemy.x, enemy.y, x, y) <= EMP_CONFIG.radius;
      if (inRange) {
        if (enemy.hit(EMP_CONFIG.damage, { x, y, echo, emp: true })) {
          this.destroyEnemy(enemy);
        } else {
          if (!enemy.isBoss) enemy.stun(EMP_CONFIG.stunDuration);
        }
      }
    }
    AudioFX.emp();
  }

  tryDash() {
    if (this.player.startDash()) {
      AudioFX.dash();
    } else if (this.player.energy < this.player.dashCost) {
      AudioFX.warning();
    }
  }

  deployGravityField() {
    if (this.gravityCooldown > 0) {
      AudioFX.warning();
      return;
    }
    this.gravityField = {
      x: this.player.x,
      y: this.player.y,
      timer: GRAVITY_FIELD_CONFIG.duration,
    };
    this.gravityCooldown = this.gravityCooldownMax;
    if (this.player.ship === "miho") {
      this.barrier = SUPPORT_CONFIG.barrier;
      this.coreHp = Math.min(CORE_CONFIG.maxHp, this.coreHp + SUPPORT_CONFIG.repair);
    }
    AudioFX.gravity();
  }

  canEquip(weapon) {
    return Object.values(Weapon).includes(weapon) && ADVANCED_WEAPONS.indexOf(weapon) < this.armory;
  }

  setWeapon(weapon) {
    if (!this.canEquip(weapon)) return false;
    this.player.weapon = weapon;
    return true;
  }

  isJammed(x, y) {
    return this.enemyManager.enemies.some(enemy =>
      !enemy.dead && enemy.jamming && distance(enemy.x, enemy.y, x, y) <= enemy.jamRadius);
  }

  findNearestEnemy(x, y) {
    if (this.isJammed(x, y)) return null;
    let nearest = null;
    let best = Infinity;
    for (const enemy of this.enemyManager.aliveEnemies) {
      if (enemy.cloaked || !enemy.isOnScreen()) continue;
      for (const target of enemy.isBoss ? enemy.bodies : [enemy]) {
        const d = distance(target.x, target.y, x, y);
        if (d < best) {
          best = d;
          nearest = target;
        }
      }
    }
    return nearest;
  }

  touchesEnemy(object, enemy) {
    if (!enemy.isBoss) return circlesCollide(object, enemy);
    return enemy.isOnScreen() && enemy.bodies.some(body => circlesCollide(object, body));
  }

  // ===== 敵・コア関連 =====

  remember(id) {
    if (id && MemoryLog.unlock(id)) {
      this.newMemories.push(id);
      this.armory = Math.max(this.armory, armoryLevel(this.story));
    }
  }

  destroyEnemy(enemy, awardScore = true) {
    if (this.training) this.training.kills++;
    else if (!this.rush) this.remember(fragmentEntry(enemy.type));
    enemy.dead = true;
    this.view.burst(enemy.x, enemy.y, enemy.color);
    if (awardScore) this.registerKill(enemy);

    if (enemy.isBoss) {
      enemy.debrisTime = 0.95;
      this.projectiles.reset();
      for (const other of this.enemyManager.enemies) other.dead = true;
      for (const body of enemy.bodies) this.view.shatter(body, enemy.color);
    }

    // 分裂機：撃破時に小型機2体へ分かれる
    if (enemy.type === "splitter") {
      for (const offset of [-16, 16]) {
        this.enemyManager.addEnemy(
          new Enemy(
            "mini",
            enemy.x + offset,
            enemy.y + Math.abs(offset) * 0.4,
            this.enemyManager.wave,
            this.getScaling(),
          ),
        );
      }
    }
    AudioFX.explode();
  }

  onEnemyReachedCore(enemy) {
    if (this.training || this.barrier > 0) {
      this.view.burst(enemy.x, enemy.y, "#79ffcb", "clash");
      AudioFX.shotClash();
      return;
    }
    this.coreHp = Math.max(0, this.coreHp - enemy.coreDamage);
    this.view.burst(enemy.x, enemy.y, "#ff955f", "core");
    AudioFX.coreDamage();
    if (this.coreHp <= 0) {
      this.gameOver();
    }
  }

  gameOver() {
    AudioFX.gameOver();
    this.setState(GameState.GAME_OVER);
  }

  // ===== メインループ =====

  // 実時間から戦闘時間への変換はここだけで行う。ボスラッシュの記録は実時間のまま。
  advanceFrame(seconds) {
    if (this.state !== GameState.PLAYING || seconds <= 0) return;
    if (!this.story) return this.update(seconds);

    const elapsed = seconds * STORY_BATTLE_SPEED;
    // 加速中も移動・連射・当たり判定を最大1/60秒ずつ進め、画面は1回だけ描画する。
    const steps = Math.ceil(elapsed * 60);
    for (let i = 0; i < steps && this.state === GameState.PLAYING; i++) {
      this.update(elapsed / steps);
    }
  }

  update(deltaTime) {
    if (this.state !== GameState.PLAYING) return;
    this.view.update(deltaTime);
    this.ordnance.update(deltaTime);
    this.barrier = Math.max(0, this.barrier - deltaTime);

    // プレイヤー
    const boss = this.enemyManager.boss;
    if (boss?.dead) {
      // 撃破後は敵弾も入力も受け付けず、爆発が終わってから結果を表示する。
      boss.debrisTime -= deltaTime;
      if (boss.debrisTime <= 0) this.completeWave();
      return;
    }
    if (this.rush) this.rush.elapsed += deltaTime;
    this.player.update(deltaTime, this.input, boss?.gravity);
    this.echo.update(deltaTime, this.player, (attack) => {
      if (boss?.dead) return;
      if (attack.weapon === Weapon.EMP) this.fireEmp(attack, true);
      else this.fireVolley(attack, true);
    });
    const now = this.player.flightTime * 1000;
    const input = this.input;
    // 連射中のミサイルは次に撃てるときに優先。装備を変えず同じ発射タイマーを使う。
    if (!boss?.dead && this.player.canFire(now)) {
      if ((input.touchMissile || input.tapMissile) && this.canEquip(Weapon.MISSILE)) {
        this.tryFire(now, deltaTime * 1000, Weapon.MISSILE);
      } else if (input.fire || input.touchFire || input.tapFire) {
        this.tryFire(now, deltaTime * 1000);
      }
      input.tapMissile = false;
    }
    input.tapFire = false;
    if (boss?.dead) return;
    this.updateBits(deltaTime);
    this.training?.refillEnergy(this.player);

    // 重力フィールド
    if (this.gravityCooldown > 0) {
      this.gravityCooldown = Math.max(0, this.gravityCooldown - deltaTime);
    }
    if (this.gravityField) {
      this.gravityField.timer -= deltaTime;
      if (this.gravityField.timer <= 0) this.gravityField = null;
    }

    // コンボ猶予
    if (this.comboTimer > 0) {
      this.comboTimer -= deltaTime;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    // 敵・弾
    this.enemyManager.update(deltaTime, this);
    if (this.state !== GameState.PLAYING) return; // コア破壊で終了した場合

    const fields = this.gravityField ? [this.gravityField] : [];
    this.projectiles.update(deltaTime, fields);

    this.handleCollisions();
    if (this.state !== GameState.PLAYING || boss?.dead) return;

    // ウェーブクリア判定
    if (this.enemyManager.remainingCount === 0) {
      this.completeWave();
      return;
    }

    // 残機0判定
    if (this.player.lives <= 0) {
      this.gameOver();
    }
  }

  completeWave() {
    if (this.state !== GameState.PLAYING) return;
    if (this.training) return this.resetDrill(undefined, undefined, true);
    if (this.story) this.remember(chapterEntry(this.stageNumber, this.waveInStage));
    // コア残存耐久ボーナス
    this.lastWaveBonus = this.coreHp * CORE_HP_BONUS_RATE;
    this.addScore(this.lastWaveBonus);

    if (this.rush && this.rush.finishBoss()) {
      AudioFX.waveClear();
      this.setState(GameState.RUSH_CLEAR);
      return;
    }

    // 最終ウェーブは結果画面を開く前に保存。最終地点に第7ステージは作らない。
    if (this.story && this.waveInStage === WAVES_PER_STAGE) {
      const complete = this.stageNumber === STORY_STAGES.length;
      this.checkpoint = complete
        ? { ...this.nextRecord(), wave: this.wave, complete: true }
        : { ...this.nextRecord(), coreHp: CORE_CONFIG.maxHp, lives: PLAYER_CONFIG.initialLives };
      this.saved = StorySave.write(this.checkpoint);
      AudioFX.waveClear();
      this.setState(complete ? GameState.STORY_CLEAR : GameState.STAGE_CLEAR);
      return;
    }

    // アップグレード候補を3つ抽選
    const pool = UPGRADE_POOL.filter(option => !option.available || option.available(this));
    this.upgradeChoices = [];
    for (let i = 0; i < 3 && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      this.upgradeChoices.push(pool.splice(idx, 1)[0]);
    }

    AudioFX.waveClear();
    this.setState(GameState.WAVE_CLEAR);
  }

  handleCollisions() {
    const alive = this.enemyManager.aliveEnemies;

    for (const { shot, target, kind, time } of this.projectiles.impacts(alive, this.player, this.barrier)) {
      if (shot.dead || target.dead) continue;
      shot.dead = true;
      // 弱点と着弾演出には、弾の終点ではなく最初に触れた位置を使う。
      const { x, y } = positionAt(shot, time);
      if (kind === "enemy") {
        if (target.hit(shot.damage, { x, y, echo: shot.echo, impactTime: time })) {
          this.destroyEnemy(target);
          if (target.isBoss) return;
        } else {
          AudioFX.hitEnemy();
        }
      } else if (kind === "clash" || kind === "shield") {
        if (kind === "clash") target.dead = true;
        this.view.burst(x, y, kind === "shield" ? "#79ffcb" : "#dbeafe", "clash");
        AudioFX.shotClash();
      } else if (kind === "player") {
        this.hitPlayer();
      } else if (kind === "core") {
        if (!this.training) this.coreHp = Math.max(0, this.coreHp - shot.damage);
        this.view.burst(x, y, "#ffb17b", "core");
        AudioFX.enemyShotHitCore();
        if (this.coreHp <= 0) this.gameOver();
      }
      if (this.state === GameState.GAME_OVER) break;
    }
    this.projectiles.removeSpent();
    if (this.state === GameState.GAME_OVER) return;

    // 敵 × 自機（体当たり）。無敵時間中は判定しない
    if (!this.player.isInvincible) {
      for (const enemy of alive) {
        if (enemy.dead) continue;
        if (this.touchesEnemy(this.player, enemy)) {
          if (!enemy.isBoss && enemy.hit(1)) {
            // 体当たりで壊した敵にはスコアを与えない
            this.destroyEnemy(enemy, false);
          }
          this.hitPlayer();
          break;
        }
      }
    }
  }

  hitPlayer() {
    const wasHit = this.player.hit();
    if (wasHit) {
      if (this.training) this.player.lives = PLAYER_CONFIG.initialLives;
      this.view.burst(this.player.x, this.player.y, "#90ebff", "pilot");
      this.combo = 0;
      this.comboTimer = 0;
      AudioFX.playerHit();
      if (this.player.lives <= 0) {
        this.gameOver();
      }
    }
  }

  // ===== 描画 =====

  draw() {
    if (this.state !== GameState.TITLE) this.view.draw(this.ctx, this);
  }
}

// ===== localStorage =====

function loadHighScore() {
  const score = Number(readSetting(HIGH_SCORE_KEY));
  return Number.isSafeInteger(score) && score > 0 ? score : 0;
}

function saveHighScore(value) {
  writeSetting(HIGH_SCORE_KEY, value);
}

function loadDifficulty() {
  const saved = readSetting(DIFFICULTY_KEY);
  return Object.values(Difficulty).includes(saved) ? saved : DEFAULT_DIFFICULTY;
}

function saveDifficulty(value) {
  writeSetting(DIFFICULTY_KEY, value);
}

function loadVolume() {
  const saved = readSetting(VOLUME_KEY);
  if (saved === null) return 0;
  const v = Number(saved);
  return Number.isFinite(v) ? clamp(v, 0, 1) : 0;
}

function saveVolume(value) {
  writeSetting(VOLUME_KEY, value);
}

function loadBgmVolume() {
  const saved = readSetting(BGM_VOLUME_KEY);
  if (saved === null) return 0.2;
  const v = Number(saved);
  return Number.isFinite(v) ? clamp(v, 0, 1) : 0;
}

function saveBgmVolume(value) {
  writeSetting(BGM_VOLUME_KEY, value);
}
