"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const fs = require("fs");
const path = require("path");

module.exports = ({ G, test, assert, newGame, startStory, finishWave, storage }) => {
  const cast = ["sousuke", "kyoko", "shin", "miho", "kake", "gokuu", "rei", "kakeJ"];
  const cats = ["gokuu", "rei"];
  function bilingual([ja, en], label) {
    assert(typeof ja === "string" && /[ぁ-んァ-ヶ一-龠]/u.test(ja), label + " (ja)");
    assert(typeof en === "string" && /[a-z]/i.test(en), label + " (en)");
  }

  test("all eight family members have bilingual profiles and case-sensitive portrait paths", () => {
    const files = fs.readdirSync(path.join(__dirname, "..", "assets", "images", "orbits"));
    assert(Object.keys(G.FAMILY).length === cast.length);
    for (const id of cast) {
      const member = G.FAMILY[id];
      const file = (member.file || id) + ".jpeg";
      assert(file === (id === "kyoko" ? "kyouko" : id) + ".jpeg" && files.includes(file), file);
      for (const field of ["name", "role", "bio"]) bilingual(member[field], id + "." + field);
    }
  });

  test("the prologue and 18 records have bilingual dialogue, narration and familiar voices", () => {
    const speakers = new Set();
    assert(G.CHRONICLE.length === 18);
    for (const call of [G.PROLOGUE_CALL, ...G.CHRONICLE]) {
      bilingual(call.title, "title");
      assert(call.lines.length > 0, call.title[0]);
      for (const [id, ja, en, photo] of call.lines) {
        assert(id === "voice" || id === "scene" || cast.includes(id), "unknown speaker " + id);
        if (id === "scene") assert(cats.includes(photo) || photo === "both", "unknown photo " + photo);
        bilingual([ja, en], call.title[0] + " " + id);
        speakers.add(id);
      }
    }
    for (const id of cast.filter(id => !cats.includes(id))) assert(speakers.has(id), "missing speaker " + id);
    assert(speakers.has("voice") && speakers.has("scene"));
  });

  test("Gokuu and Rei appear in the narration but never speak in any branch", () => {
    const lines = [G.PROLOGUE_CALL, ...G.CHRONICLE].flatMap(call => call.lines);
    const scenes = lines.filter(([id]) => id === "scene");
    for (const ending of Object.values(G.ENDINGS)) {
      for (const frame of ending.frames) lines.push(frame.slice(1));
    }
    for (const cat of cats) {
      assert(!lines.some(([id]) => id === cat), cat + " must remain silent");
      assert(scenes.some(line => line[3] === cat || line[3] === "both"), "missing scene with " + cat);
    }
  });

  test("both languages explain the Element, the risk to Earth and Lyra's alternatives without optional fragments", () => {
    const previous = G.I18n.language;
    try {
      for (const [lang, element, rotation] of [["ja", /エレメント/, /自転/], ["en", /Element/i, /spin|rotat/i]]) {
        G.I18n.setLanguage(lang);
        const scene = G.speakerName("scene");
        assert(scene && !/book\.scene|ゴクウ|レイ|Gokuu|\bRei\b/i.test(scene), lang + " scene label");
        assert((lang === "ja" ? /セナ/ : /Sena/).test(G.speakerName("voice")), lang + " Lyra operator");
        const briefing = ["story.body1", "story.signal", "story.objective", "archive.report", "archive.risk"]
          .map(key => G.I18n.t(key)).join(" ");
        assert(element.test(briefing) && rotation.test(briefing), lang + " mission briefing");
        assert(!/クリスタル|crystal/i.test(briefing), lang + " outdated briefing");
      }
    } finally {
      G.I18n.setLanguage(previous);
    }
    const mainLines = G.CHRONICLE.filter((_, i) => i % 3 !== 1).flatMap(call => call.lines);
    const explains = (ja, en, speaker) => mainLines.some(([id, jp, us]) =>
      (!speaker || id === speaker) && ja.test(jp) && en.test(us));
    assert(explains(/白.*球/, /white.*(sphere|orb|ball)/i), "a white sphere");
    assert(explains(/崩壊/, /break apart|collapse|fall apart/i), "consequences of losing the Element");
    assert(explains(/ほかのエネルギー体|他のエネルギー体/, /any.*energy/i, "voice"), "other energy sources");
    assert(G.CHRONICLE.at(-1).lines[0][0] === "kakeJ");
    const narrative = JSON.stringify([G.FAMILY, G.PROLOGUE_CALL, G.CHRONICLE, G.ENDINGS]);
    assert(!/クリスタル|crystal/i.test(narrative), "outdated narrative");
  });

  test("each route maps opening, special drone and boss to consecutive records", () => {
    G.STORY_STAGES.forEach(({ special }, i) => {
      assert(G.chapterEntry(i + 1, 1) === i * 3 + 1);
      for (const round of [2, 3, 4]) assert(G.chapterEntry(i + 1, round) === null);
      assert(G.fragmentEntry(special) === i * 3 + 2, special);
      assert(G.chapterEntry(i + 1, 5) === i * 3 + 3);
    });
    for (const type of ["scout", "boss", "unknown"]) assert(G.fragmentEntry(type) === null);
  });

  test("endless kills and 30 story waves share records but announce each only once", () => {
    storage.clear();
    const endless = newGame();
    for (let wave = 1; wave <= 5; wave++) {
      assert(endless.newMemories.length === 0);
      endless.destroyEnemy(new G.Enemy("scout", 50, 50, wave, endless.getScaling()));
      for (const { type } of endless.enemyManager.spawnEvents) {
        if (!G.SPECIAL_ENEMIES[type]) continue;
        const drone = new G.SpecialEnemy(type, 50, 50, wave, endless.getScaling());
        if (wave === 4) endless.destroyEnemy(drone);
        else endless.onEnemyReachedCore(drone);
      }
      finishWave(endless);
      assert(endless.newMemories.join() === (wave === 4 ? "2" : ""), "endless wave " + wave);
      endless.chooseUpgrade(0);
    }
    assert(G.MemoryLog.count === 1 && G.MemoryLog.has(2));

    const game = startStory();
    for (let wave = 1; wave <= 30; wave++) {
      assert(game.wave === wave && game.newMemories.length === 0, "reset at wave " + wave);
      for (const { type } of game.enemyManager.spawnEvents) {
        if (G.SPECIAL_ENEMIES[type]) game.destroyEnemy(new G.SpecialEnemy(type, 50, 50, wave, game.getScaling()));
      }
      finishWave(game);
      const first = Math.floor((wave - 1) / 5) * 3 + 1;
      // 地球の断片はエンドレスで取得済み。第4波の再登場でも通知しない。
      const expected = [first, null, wave === 3 ? null : first + 1, null, first + 2][(wave - 1) % 5];
      assert(game.newMemories.join() === String(expected ?? ""), "story wave " + wave);
      if (game.state === G.GameState.STAGE_CLEAR) game.startNextStage();
      else if (game.state === G.GameState.WAVE_CLEAR) game.chooseUpgrade(0);
    }
    assert(game.state === G.GameState.STORY_CLEAR && G.MemoryLog.count === 18);
    const replay = startStory();
    finishWave(replay);
    assert(replay.newMemories.length === 0, "repeated chapter");
  });
};
