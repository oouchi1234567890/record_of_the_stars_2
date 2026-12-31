// i18n.js — 星のきろく 日本語・英語表示の切り替え

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const I18n = (function () {
  const STORAGE_KEY = "hoshiNoKiroku2Language";
  const DEFAULT_LANGUAGE = "ja";
  const SUPPORTED_LANGUAGES = new Set(["ja", "en"]);

  const translations = {
    ja: {
      "enemy.sniper": "スナイパー：破線を避ける",
      "enemy.repairer": "リペアラー：周囲の敵を修復",
      "enemy.stealth": "ステルス：潜伏中は照準外",
      "enemy.carrier": "キャリア：小型機を放出",
      "enemy.jammer": "ジャマー：自動照準を妨害",
      "enemy.mirror": "ミラー：左右逆に動きを模倣",
      "enemy.jammed": "照準妨害中　機首の方向へ射撃",
      "boss.warning": "大型機接近",
      "boss.guide": "攻略情報",
      "boss.open": "弱点露出　ダメージ ×2",
      "boss.down": "撃破",
      "boss.shift": "第2段階　装甲切替中",
      "boss.aim": "予告　{attack}",
      "boss.sweep": "回転レーザー",
      "boss.twins": "交差射撃",
      "boss.rush": "高速突進",
      "boss.heat": "広域熱線",
      "boss.pull": "重力収束",
      "boss.ring": "衝撃環",
      "boss.trace": "航跡スキャン",
      "boss.gatekeeper.hint": "回転光線はダッシュで抜けよう。EMPは装甲にも2倍のダメージ。",
      "boss.luna.hint": "左右で耐久を共有。1秒以内に反対の機体も撃つとダメージ2倍。",
      "boss.ignis.hint": "突進と熱線をかわそう。背後からの攻撃はダメージ2倍。",
      "boss.graviton.hint": "引力に注意。吸引中に重力フィールドを展開するとダメージ2倍。",
      "boss.orbital.hint": "衝撃環の切れ目へ移動しよう。最初の環の隙間から撃つとダメージ2倍。",
      "boss.zero.hint": "過去の航跡を狙う光線に注意。ECHOの攻撃は常にダメージ2倍。",
      "boss.weak": "黄色の結晶には全攻撃が2倍。",
      "boss.load": "第5波　{boss}",
      "manual.special": "新型ドローンとボス戦",
      "manual.boss": "各ステージの第5波はボス戦です。赤い破線は攻撃の予告です。EMPは敵弾を消去できますが、大型機の主砲は止められません。",
      "instructions.echo": "ECHOで直近8秒の移動と攻撃を再生（再使用まで30秒）",
      "archive.echo": "04　記憶再生実験「ECHO」",
      "archive.echoLog": "左舷に、私と同じ識別番号の機影が現れた。私が右へ旋回しても、その機体は左を守っていた。8秒前に私が放った弾が、もう一度、窓の外を走った。",
      "archive.echoTip": "クリスタルは直近8秒の航跡と攻撃を記録します。Qキーで再生すると、緑の機体が当時と同じ方向へ攻撃します。波形の縦線は発射のタイミングです。発動から30秒で再使用できます。",
      "echo.recording": "記録中",
      "echo.ready": "発動可能",
      "echo.playing": "再生中",
      "echo.cooldown": "再充填中",
      "echo.replay": "直近8秒を再生",
      "echo.seconds": "残り {seconds}秒",
      "echo.progress": "{seconds} / 8秒",
      "menu.reduceEffects": "戦闘中の動きと発光を抑える",
      "mission.critical": "危険",
      "save.load": "記録から出撃",
      "save.replace": "現在のストーリー記録を上書きして始める",
      "save.hint": "ストーリーは全6ステージ。各ウェーブの開始地点を自動で保存します。",
      "save.resumeEndless": "中断中のエンドレスに戻る",
      "save.pause": "このまま再開するか、次回は保存済みのウェーブの最初から出撃できます。",
      "save.retry": "保存を再試行",
      "save.failureNote": "保存できませんでした。ページを閉じると、未保存の進行が失われます。",
      "save.retryWave": "このウェーブをやり直す",
      "save.results": "クリア記録",
      "save.saved": "自動保存済み",
      "save.failed": "保存できませんでした",
      "save.invalid": "記録が破損しています。新しく始めるときに上書きできます。",
      "save.incompatible": "このバージョンでは記録を読み込めません。",
      "save.unavailable": "ブラウザの保存領域を利用できません。",
      "save.restartNote": "このウェーブの開始時点から再開します。",
      "save.stats": "得点 {score}　 残機 {lives}　 コア {core}　 強化 {count}回",
      "stage.repair": "コア耐久と残機を全回復。機体の強化は引き継ぎます。",
      "stage.next": "次のステージへ",
      "stage.allClear": "全航路、防衛完了",
      "stage.final": "地球の書き換えは停止した。記憶庫の奥から、あの波の音がもう一度聞こえた。",
      "stage.score": "累計 {score} 点　／　今回のコアボーナス +{bonus}",
      "stage.earth.place": "地球",
      "stage.earth.name": "再び灯る光",
      "stage.earth.brief": "帰還信号を追うドローンから、軌道ステーションのコアを守れ。",
      "stage.moon.place": "月",
      "stage.moon.name": "月の裏側",
      "stage.moon.brief": "月の裏側で中継信号を検出。左右から交互に迫る縦列を迎撃せよ。",
      "stage.mars.place": "火星",
      "stage.mars.name": "赤い星の記憶",
      "stage.mars.brief": "火星の極冠に記憶の断片が眠る。側面から突入する高速機に備えよ。",
      "stage.jupiter.place": "木星",
      "stage.jupiter.name": "巨大惑星の鼓動",
      "stage.jupiter.brief": "衛星の間を渡る信号を追え。分裂機を遠くで仕留め、挟撃を防げ。",
      "stage.saturn.place": "土星",
      "stage.saturn.name": "忘れられた環",
      "stage.saturn.brief": "環の中から四方に広がる機影を確認。下方からの奇襲に注意せよ。",
      "stage.archive.place": "記憶庫",
      "stage.archive.name": "星の記憶庫",
      "stage.archive.brief": "太陽系の外縁で記憶庫に接続。混成部隊を退け、復元信号を止めろ。",
      "page.title": "星のきろく2 ― 消えた星からの応答 ―",
      "title.name": "星のきろく",
      "title.subtitle": "消えた星からの応答",
      "title.orbit": "地球軌道",
      "title.highScore": "最高スコア",
      "title.operatorName": "オペレーター名",
      "title.difficulty": "難易度",
      "menu.new": "はじめから",
      "menu.endless": "エンドレス",
      "menu.resume": "つづきから",
      "menu.archive": "星の記録",
      "menu.settings": "設定",
      "menu.settingsNote": "名前と難易度は次の出撃から反映されます。音量は戦闘中も変更できます。",
      "menu.select": "選択",
      "menu.confirm": "決定",
      "action.start": "出撃する",
      "action.back": "タイトルに戻る",
      "instructions.title": "操作方法",
      "instructions.goal": "中央のコアを守り抜こう。自機の残機かコアの耐久がゼロになると任務は終了します。攻撃とダッシュには共通のエネルギーを使います。",
      "instructions.move": "移動",
      "instructions.fire": "攻撃（自動照準・長押しで連射）",
      "instructions.dash": "ダッシュ・一時無敵",
      "instructions.weapon": "通常弾 / 拡散弾 / EMP",
      "instructions.gravity": "重力フィールドで敵弾をそらす",
      "instructions.pause": "一時停止・再開",
      "instructions.retry": "やり直し（一時停止・ゲームオーバー時）",
      "story.heading": "再び灯る光",
      "story.body1": "軌道ステーションを守り抜いてから一年。あの日のクリスタルから、波の音が聞こえた。遠い昔に消えた星の記憶だった。",
      "story.signal": "「記録の復元を開始する。対象、第三惑星、地球。」",
      "story.objective": "このままでは地球が失われた星の姿に書き換わる。Qキーで「ECHO」を起動し、8秒前の自分と一緒に中央のコアを守れ。",
      "story.contact": "受信記録 01　「聞こえますか。あなたの星にも、海はありますか？」",
      "archive.memory": "01　青い海の記憶",
      "archive.sea": "夜になると、子どもたちは窓を少しだけ開けて眠りました。遠くの波が、小石をさらっては返す音を聞くために。",
      "archive.sea2": "私たちの海を、あなたに見せることはもうできません。だから、せめてこの音を残します。",
      "archive.signal": "02　復元信号の解析報告",
      "archive.report": "西暦2188年。クリスタルの解析完了から72時間後、地球内部の巨大な人工構造体が起動した。月、火星、木星の衛星、そして太陽系の外からも、同じ信号が届いた。",
      "archive.risk": "星の記憶庫「ステラ・アーカイブ」は、地球上にかつての海や大気を再現しようとしている。記憶を消さずに、復元だけを止める方法を探さなければ。",
      "archive.first": "03　前作の記録映像「星のきろく」",
      "archive.recap": "西暦2187年。地下で見つかったクリスタルが軌道ステーションのコアと共鳴した。採掘ドローンを呼び寄せたのは、古代の装置が放つ帰還信号だった。",
      "difficulty.easy": "イージー",
      "difficulty.normal": "ノーマル",
      "difficulty.hard": "ハード",
      "action.pause": "一時停止",
      "action.resume": "再開",
      "action.toTitle": "タイトルへ戻る",
      "action.retry": "もう一度",
      "intro.unsupported": "お使いのブラウザは動画再生に対応していません。",
      "hud.lives": "残機",
      "hud.bgm": "BGM",
      "hud.volume": "効果音",
      "pause.heading": "PAUSE（一時停止中）",
      "waveClear.coreBonus": "コア残存ボーナス：",
      "waveClear.currentScore": "現在の得点：",
      "waveClear.caption": "強化を1つ選択して次のウェーブへ",
      "gameOver.wave": "到達ウェーブ：",
      "gameOver.finalScore": "最終得点：",
      "gameOver.highScore": "ハイスコア：",
      "mission.title": "ミッション情報",
      "mission.operator": "オペレーター：",
      "mission.coreHp": "防衛コア耐久",
      "mission.enemiesLeft": "残りの敵の数",
      "mission.enemyUnit": "機",
      "mission.combo": "コンボ",
      "mission.gravity": "重力フィールド",
      "mission.enemyTypes": "敵の種類",
      "enemy.scout": "スカウト：曲線移動・射撃",
      "enemy.shielder": "シールド機：高耐久・低速",
      "enemy.driller": "ドリル機：コアへ直進",
      "enemy.splitter": "分裂機：撃破時に分裂",
      "weapon.label": "武器切替",
      "weapon.normal": "[1] 通常弾",
      "weapon.spread": "[2] 拡散弾",
      "weapon.emp": "[3] EMP",
      "weapon.cost2": "消費2",
      "weapon.cost8": "消費8",
      "weapon.cost30": "消費30",
      "weapon.hint": "[Shift] ダッシュ 消費15　[E] 重力フィールド",
      "status.combo": "{count}連続 ×{multiplier}",
      "status.gravityCooldown": "再充填中 {seconds}秒",
      "status.gravityReady": "展開可能 [E]",
      "upgrades.bulletSpeed.name": "弾速強化",
      "upgrades.bulletSpeed.desc": "通常弾・拡散弾の速度 +20%",
      "upgrades.energyMax.name": "エネルギー拡張",
      "upgrades.energyMax.desc": "エネルギー最大値 +25",
      "upgrades.energyRegen.name": "回復効率強化",
      "upgrades.energyRegen.desc": "エネルギー回復速度 +30%",
      "upgrades.dashCost.name": "推進系最適化",
      "upgrades.dashCost.desc": "ダッシュ消費 -5（最低5）",
      "upgrades.gravityCooldown.name": "フィールド再充填",
      "upgrades.gravityCooldown.desc":
        "重力フィールド再使用時間 -2秒（最低4秒）",
      "upgrades.fireRate.name": "連射制御強化",
      "upgrades.fireRate.desc": "発射間隔 -15%",
    },
    en: {
      "enemy.sniper": "Sniper · Dodge the laser",
      "enemy.repairer": "Repairer · Heals allies",
      "enemy.stealth": "Stealth · Breaks lock-on",
      "enemy.carrier": "Carrier · Releases drones",
      "enemy.jammer": "Jammer · Disrupts aim",
      "enemy.mirror": "Mirror · Copies your flight",
      "enemy.jammed": "AIM JAMMED · Firing straight ahead",
      "boss.warning": "INCOMING BOSS",
      "boss.guide": "TACTICS",
      "boss.open": "EXPOSED · DAMAGE ×2",
      "boss.down": "DESTROYED",
      "boss.shift": "PHASE 2 · SHIELDED",
      "boss.aim": "Warning · {attack}",
      "boss.sweep": "Rotating laser",
      "boss.twins": "Crossfire",
      "boss.rush": "Charge",
      "boss.heat": "Heat ray",
      "boss.pull": "Gravity well",
      "boss.ring": "Shock ring",
      "boss.trace": "Trace scan",
      "boss.gatekeeper.hint": "Dash through the beam. EMP deals double damage even through armor.",
      "boss.luna.hint": "Shared HP. Hit opposite halves within one second for double damage.",
      "boss.ignis.hint": "Evade charges and heat rays. Strike from behind for double damage.",
      "boss.graviton.hint": "Use your gravity field during the pull to deal double damage.",
      "boss.orbital.hint": "Fly into the gap in the first ring. Fire from there for double damage.",
      "boss.zero.hint": "Evade beams aimed at your past positions. ECHO deals double damage.",
      "boss.weak": "Deal double damage while the crystal is gold.",
      "boss.load": "Wave 5 · {boss}",
      "manual.special": "Special drones and bosses",
      "manual.boss": "Face a boss on wave 5 of each stage. Red dashed lines mark incoming attacks. EMP clears enemy bullets but cannot interrupt a boss’s main weapon.",
      "instructions.echo": "ECHO replays your last 8 seconds of movement and attacks. Recharges in 30 seconds.",
      "archive.echo": "04　ECHO field test",
      "archive.echoLog": "A fighter with my transponder ID appeared off the port wing. I banked right. It stayed to guard the left flank. The shots I’d fired eight seconds ago streaked past the window again.",
      "archive.echoTip": "The crystal records your last eight seconds of movement and attacks. Press Q to replay them. The green fighter fires in the original direction. Vertical marks show when you fired. ECHO recharges in 30 seconds.",
      "echo.recording": "Recording",
      "echo.ready": "Ready",
      "echo.playing": "Replaying",
      "echo.cooldown": "Recharging",
      "echo.replay": "Replay last 8s",
      "echo.seconds": "{seconds}s left",
      "echo.progress": "{seconds} / 8s",
      "menu.reduceEffects": "Reduce battle motion and flashes",
      "mission.critical": "Critical",
      "save.load": "Launch from save",
      "save.replace": "Replace the existing story save and start over",
      "save.hint": "Six stages. The game saves at the start of each wave.",
      "save.resumeEndless": "Resume suspended Endless run",
      "save.pause": "Resume now, or reload later from the start of this wave.",
      "save.retry": "Retry save",
      "save.failureNote": "Could not save. Closing this page will lose unsaved progress.",
      "save.retryWave": "Retry this wave",
      "save.results": "Results",
      "save.saved": "Saved",
      "save.failed": "Save failed",
      "save.invalid": "Damaged save. Start a new story to replace it.",
      "save.incompatible": "This save requires a different game version.",
      "save.unavailable": "Browser storage unavailable. Progress will not be saved.",
      "save.restartNote": "Resume at the beginning of this wave.",
      "save.stats": "Score {score}   /   Lives {lives}   /   Core {core}   /   Upgrades {count}",
      "stage.repair": "Core and lives restored. All upgrades carry over.",
      "stage.next": "Next stage",
      "stage.allClear": "All sectors secured",
      "stage.final": "The restoration has stopped. From deep inside the archive, we hear the waves again.",
      "stage.score": "Score {score}   /   Core bonus +{bonus}",
      "stage.earth.place": "Earth",
      "stage.earth.name": "The Light Returns",
      "stage.earth.brief": "Defend the orbital core against drones following the recall signal.",
      "stage.moon.place": "Moon",
      "stage.moon.name": "Far Side of the Moon",
      "stage.moon.brief": "A relay is transmitting from the far side. Intercept columns from alternating flanks.",
      "stage.mars.place": "Mars",
      "stage.mars.name": "Memories of the Red Planet",
      "stage.mars.brief": "Memory fragments lie in the polar ice. Watch for fast attacks from the sides.",
      "stage.jupiter.place": "Jupiter",
      "stage.jupiter.name": "Pulse of a Giant",
      "stage.jupiter.brief": "Follow the signal between moons. Engage splitters early to avoid a pincer attack.",
      "stage.saturn.place": "Saturn",
      "stage.saturn.name": "The Forgotten Rings",
      "stage.saturn.brief": "Contacts emerge from the rings on every side. Watch the approach from below.",
      "stage.archive.place": "Archive",
      "stage.archive.name": "Stellar Archive",
      "stage.archive.brief": "Connected to the archive at the edge of the solar system. Hold off the fleet and stop the signal.",
      "page.title": "Hoshi no Kiroku 2 — Echoes of a Lost Star",
      "title.name": "Hoshi no Kiroku",
      "title.subtitle": "Echoes of a Lost Star",
      "title.orbit": "Earth Orbit",
      "title.highScore": "High Score",
      "title.operatorName": "Operator name",
      "title.difficulty": "Difficulty",
      "menu.new": "New Game",
      "menu.endless": "Endless",
      "menu.resume": "Continue",
      "menu.archive": "Archive",
      "menu.settings": "Settings",
      "menu.settingsNote": "Name and difficulty apply to new missions. You can also adjust the volume during battle.",
      "menu.select": "Select",
      "menu.confirm": "Confirm",
      "action.start": "Launch",
      "action.back": "Back to title",
      "instructions.title": "Controls",
      "instructions.goal": "Defend the central core. The mission ends if you run out of lives or the core is destroyed. Firing and dashing draw from the same energy supply.",
      "instructions.move": "Move",
      "instructions.fire": "Fire with auto-aim (hold to repeat)",
      "instructions.dash": "Dash with brief invincibility",
      "instructions.weapon": "Normal / Spread / EMP",
      "instructions.gravity": "Deflect enemy fire with a gravity field",
      "instructions.pause": "Pause or resume",
      "instructions.retry": "Retry while paused or after game over",
      "story.heading": "The Light Returns",
      "story.body1": "A year after we saved the station, we heard waves breaking inside the crystal. It held the memories of a world lost long ago.",
      "story.signal": "“Beginning restoration. Target confirmed. Third planet, Earth.”",
      "story.objective": "The archive is about to overwrite Earth with the lost world. Press Q to activate ECHO and defend the core alongside your past self from eight seconds ago.",
      "story.contact": "Signal 01   “Can you hear me? Does your world have an ocean too?”",
      "archive.memory": "01　A Memory of the Blue Sea",
      "archive.sea": "At night, the children left their windows open just a crack. They loved to hear the waves rolling pebbles back and forth on the distant shore.",
      "archive.sea2": "I can no longer show you our ocean. So I leave you its sound.",
      "archive.signal": "02　The Restoration Signal",
      "archive.report": "2188. Seventy-two hours after we decoded the crystal, an enormous structure awoke deep inside Earth. Identical signals arrived from the Moon, Mars, the moons of Jupiter and beyond our solar system.",
      "archive.risk": "The Stellar Archive is rebuilding a lost world's oceans and atmosphere here on Earth. We must stop the restoration without erasing those memories.",
      "archive.first": "03　Hoshi no Kiroku · Original Film",
      "archive.recap": "2187. A crystal from deep inside Earth resonated with the orbital station's core. An ancient device sent out a recall signal, drawing mining drones toward the station.",
      "difficulty.easy": "EASY",
      "difficulty.normal": "NORMAL",
      "difficulty.hard": "HARD",
      "action.pause": "PAUSE",
      "action.resume": "RESUME",
      "action.toTitle": "BACK TO TITLE",
      "action.retry": "TRY AGAIN",
      "intro.unsupported": "Your browser does not support video playback.",
      "hud.lives": "LIVES",
      "hud.bgm": "BGM",
      "hud.volume": "SFX",
      "pause.heading": "PAUSED",
      "waveClear.coreBonus": "CORE HP BONUS: ",
      "waveClear.currentScore": "CURRENT SCORE: ",
      "waveClear.caption": "Choose one upgrade to begin the next wave",
      "gameOver.wave": "WAVE REACHED: ",
      "gameOver.finalScore": "FINAL SCORE: ",
      "gameOver.highScore": "HIGH SCORE: ",
      "mission.title": "MISSION STATUS",
      "mission.operator": "OPERATOR: ",
      "mission.coreHp": "DEFENSE CORE HP",
      "mission.enemiesLeft": "ENEMIES LEFT",
      "mission.enemyUnit": "",
      "mission.combo": "COMBO",
      "mission.gravity": "GRAVITY FIELD",
      "mission.enemyTypes": "ENEMY TYPES",
      "enemy.scout": "Scout: Curved movement and fire",
      "enemy.shielder": "Shielder: Durable and slow",
      "enemy.driller": "Driller: Rushes the core",
      "enemy.splitter": "Splitter: Splits when destroyed",
      "weapon.label": "WEAPONS",
      "weapon.normal": "[1] NORMAL",
      "weapon.spread": "[2] SPREAD",
      "weapon.emp": "[3] EMP",
      "weapon.cost2": "COST 2",
      "weapon.cost8": "COST 8",
      "weapon.cost30": "COST 30",
      "weapon.hint": "[Shift] DASH COST 15　[E] GRAVITY FIELD",
      "status.combo": "{count} HITS ×{multiplier}",
      "status.gravityCooldown": "RECHARGING {seconds}s",
      "status.gravityReady": "READY [E]",
      "upgrades.bulletSpeed.name": "HIGH-VELOCITY ROUNDS",
      "upgrades.bulletSpeed.desc": "Normal and spread shot speed +20%",
      "upgrades.energyMax.name": "ENERGY EXPANSION",
      "upgrades.energyMax.desc": "Maximum energy +25",
      "upgrades.energyRegen.name": "RECOVERY BOOST",
      "upgrades.energyRegen.desc": "Energy regeneration +30%",
      "upgrades.dashCost.name": "THRUSTER OPTIMIZATION",
      "upgrades.dashCost.desc": "Dash cost -5 (minimum 5)",
      "upgrades.gravityCooldown.name": "FIELD RECHARGE",
      "upgrades.gravityCooldown.desc":
        "Gravity field cooldown -2s (minimum 4s)",
      "upgrades.fireRate.name": "FIRE CONTROL BOOST",
      "upgrades.fireRate.desc": "Fire interval -15%",
    },
  };

  function loadLanguage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED_LANGUAGES.has(saved)) return saved;
    } catch (_error) {
      // 保存領域が使えない場合は日本語を使用する
    }
    return DEFAULT_LANGUAGE;
  }

  let currentLanguage = loadLanguage();

  function interpolate(text, params) {
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (match, key) =>
      Object.prototype.hasOwnProperty.call(params, key) ? params[key] : match,
    );
  }

  function t(key, params) {
    const selected =
      translations[currentLanguage] || translations[DEFAULT_LANGUAGE];
    const text = selected[key] ?? translations[DEFAULT_LANGUAGE][key] ?? key;
    return interpolate(text, params);
  }

  function applyDocument() {
    if (typeof document === "undefined") return;

    document.documentElement.lang = currentLanguage;
    document.title = t("page.title");

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((element) => {
      element.innerHTML = t(element.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
    });
    document.querySelectorAll("[data-language]").forEach((button) => {
      const isActive = button.dataset.language === currentLanguage;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function setLanguage(language) {
    if (!SUPPORTED_LANGUAGES.has(language)) return false;
    const changed = currentLanguage !== language;
    currentLanguage = language;
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch (_error) {
      // 保存できなくても現在のページでは切り替えを続行する
    }
    applyDocument();
    if (changed && typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("hoshiLanguageChange", { detail: { language } }),
      );
    }
    return true;
  }

  function initialize() {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-language]").forEach((button) => {
      if (button.dataset.languageReady === "true") return;
      button.dataset.languageReady = "true";
      button.addEventListener("click", () =>
        setLanguage(button.dataset.language),
      );
    });
    applyDocument();
  }

  return {
    get language() {
      return currentLanguage;
    },
    initialize,
    setLanguage,
    t,
  };
})();
