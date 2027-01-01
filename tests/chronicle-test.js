"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const fs = require("fs");
const path = require("path");

module.exports = ({ G, test, assert, newGame, startStory, finishWave, storage }) => {
  const pilots = ["kakeru", "minaho", "sou", "okyou", "yumi", "ayumi", "sora"];
  const cats = ["gokuu", "rei", "rin"];
  const cast = [...pilots, ...cats, "kakeJ"];
  function bilingual([ja, en], label) {
    assert(typeof ja === "string" && /[ぁ-んァ-ヶ一-龠]/u.test(ja), label + " (ja)");
    assert(typeof en === "string" && /[a-z]/i.test(en), label + " (en)");
  }

  test("the seven young pilots, three cats and past recording have bilingual profiles and distinct portraits", () => {
    const files = fs.readdirSync(path.join(__dirname, "..", "assets", "images", "orbits"));
    assert(G.PILOT_IDS.length === pilots.length && pilots.every(id => G.PILOT_IDS.includes(id)));
    assert(G.CAT_IDS.length === cats.length && cats.every(id => G.CAT_IDS.includes(id)));
    assert(Object.keys(G.FAMILY).length === cast.length);
    for (const id of cast) {
      const member = G.FAMILY[id];
      if (pilots.includes(id)) assert([6, 7].includes(member.age), id + " age");
      const file = (member.file || id) + ".jpeg";
      const expected = id === "sora" ? "Gemini_Generated_Image_da18d775f88d6880" : id;
      assert(file === expected + ".jpeg" && files.includes(file), file);
      const [x, y, size] = member.portrait;
      assert(size > 0 && x >= 0 && y >= 0 && x + size <= 300, id + " portrait");
      for (const field of ["name", "role", "bio"]) bilingual(member[field], id + "." + field);
    }
    assert(G.FAMILY.sora.name[0] === "ソラ");
  });

  test("the prologue and 18 records have bilingual dialogue, narration and familiar voices", () => {
    const speakers = new Set();
    assert(G.CHRONICLE.length === 18);
    for (const call of [G.PROLOGUE_CALL, ...G.CHRONICLE]) {
      bilingual(call.title, "title");
      assert(call.lines.length > 0, call.title[0]);
      for (const [id, ja, en, photo] of call.lines) {
        assert(["element", "voice", "scene"].includes(id) || cast.includes(id), "unknown speaker " + id);
        if (id === "scene") assert(cast.includes(photo) || photo === "cats", "unknown photo " + photo);
        bilingual([ja, en], call.title[0] + " " + id);
        speakers.add(id);
      }
    }
    for (const id of cast.filter(id => !cats.includes(id))) assert(speakers.has(id), "missing speaker " + id);
    assert(speakers.has("voice") && speakers.has("scene") && speakers.has("element"));
  });

  test("the Japanese prologue has one matching local MP3 per spoken line, none for narration", () => {
    const root = path.join(__dirname, "..");
    const folder = path.join(root, "assets/voice/ja");
    const { language, clips } = JSON.parse(fs.readFileSync(path.join(folder, "manifest.json"), "utf8"));
    assert(language === "ja");
    let count = 0;
    G.PROLOGUE_CALL.lines.forEach(([speaker, text], index) => {
      const id = "pro_" + String(index + 1).padStart(2, "0");
      const file = "assets/voice/ja/" + id + ".mp3";
      if (speaker === "scene") {
        assert(!clips[id] && !fs.existsSync(path.join(root, file)), id + " must stay silent");
        return;
      }
      const clip = clips[id];
      assert(clip && clip.speaker === speaker && clip.ja === text, id + " dialogue");
      assert(clip.file === file && clip.seconds > 0 && fs.statSync(path.join(root, file)).size > 0, file);
      count++;
    });
    assert(count === 16 && Object.keys(clips).filter(id => id.startsWith("pro_")).length === count);
  });

  test("all 18 transmissions and relay records match their Japanese MP3s and speakers", () => {
    const root = path.join(__dirname, "..");
    const { clips } = JSON.parse(fs.readFileSync(path.join(root, "assets/voice/ja/manifest.json"), "utf8"));
    let calls = 0, relays = 0;
    G.CHRONICLE.forEach((record, i) => {
      const prefix = String(i + 1).padStart(3, "0");
      record.lines.forEach(([speaker, text], j) => {
        const id = prefix + "_" + String(j + 1).padStart(2, "0");
        if (speaker === "scene") return assert(!clips[id], id + " is narration");
        const clip = clips[id];
        const file = "assets/voice/ja/" + id + ".mp3";
        assert(clip && clip.speaker === speaker && clip.ja === text, id + " dialogue");
        assert(clip.file === file && clip.seconds > 0 && fs.statSync(path.join(root, file)).size > 0, file);
        if ((i + 1) % 3 === 2) relays++;
        else calls++;
      });
    });
    assert(calls === 50 && relays === 18);
    assert(Object.keys(clips).filter(id => /^\d{3}_\d{2}$/.test(id)).length === calls + relays);
    assert(clips["018_01"].seconds === 8);
    for (const ending of Object.values(G.ENDINGS)) {
      G.CHRONICLE.at(-1).lines.forEach(([speaker, text], i) => {
        const [, id, ja] = ending.frames[i];
        assert(id === speaker && ja === text, "shared last transmission " + i);
      });
    }
  });

  test("both endings play their spoken lines, keep narration silent and share the last call", () => {
    const root = path.join(__dirname, "..");
    const { clips } = JSON.parse(fs.readFileSync(path.join(root, "assets/voice/ja/manifest.json"), "utf8"));
    const played = new Set();
    for (const [kind, ending] of Object.entries(G.ENDINGS)) {
      ending.frames.forEach(([, speaker, ja], index) => {
        const key = G.endingClip(kind, index);
        const lastReply = kind === "true" && index === ending.frames.length - 1;
        if (!lastReply && (!speaker || speaker === "scene")) {
          assert(key === null, "narration " + kind + index);
          return;
        }
        const clip = clips[key];
        assert(clip && clip.ja === ja, kind + " text at " + index);
        if (index < 4) assert(key === "018_0" + (index + 1));
        if (index === 4) assert(key === "common_01" && clip.performers.length === 7);
        else if (lastReply) assert(key === "true_final" && clip.performers.at(-1) === "voice" && clip.performers.length === 8);
        else assert(clip.speaker === speaker, "speaker " + key);
        played.add(key);
      });
    }
    assert(played.size === 18, "four reused lines, two group replies and twelve solo lines");
    for (const id of played) {
      const clip = clips[id];
      assert(clip.file === "assets/voice/ja/" + id + ".mp3" && clip.seconds > 0);
      assert(fs.statSync(path.join(root, clip.file)).size > 0, clip.file);
    }
  });

  test("the seven home greetings and the two diary quotes match their Japanese captions", () => {
    const root = path.join(__dirname, "..");
    const { clips } = JSON.parse(fs.readFileSync(path.join(root, "assets/voice/ja/manifest.json"), "utf8"));
    const previous = G.I18n.language;
    try {
      G.I18n.setLanguage("ja");
      for (const [id, key] of [["home", "stage.final"], ["diary_01", "archive.sea"], ["diary_02", "archive.sea2"]]) {
        const clip = clips[id];
        assert(clip.ja === G.I18n.t(key) && clip.ja.includes(clip.utterance), id + " quote");
        assert(clip.file === "assets/voice/ja/" + id + ".mp3" && fs.statSync(path.join(root, clip.file)).size > 0);
      }
      assert(clips.home.performers.join() === pilots.join());
      assert(clips.diary_01.speaker === "kakeru" && clips.diary_02.speaker === "minaho");
      assert(clips.diary_02.repetitions === 3);
    } finally {
      G.I18n.setLanguage(previous);
    }
  });

  test("children meet after hearing Earth's warning in a dream and fly using a game they already know", () => {
    const voices = G.PROLOGUE_CALL.lines.map(([id]) => id);
    assert(voices[0] === "element" && pilots.every(id => voices.includes(id)));
    const previous = G.I18n.language;
    try {
      for (const lang of ["ja", "en"]) {
        G.I18n.setLanguage(lang);
        const ja = lang === "ja";
        const intro = ["story.body1", "story.signal", "story.objective"].map(key => G.I18n.t(key)).join(" ");
        assert((ja ? /夢/ : /dream/i).test(intro), lang + " dream");
        assert((ja ? /星.*移/ : /(star|planet|world).*(take|move)/i).test(G.I18n.t("story.signal")), lang + " warning");
        assert((ja ? /大人.*信じ/ : /(grown-up|adult).*believ/i).test(intro), lang + " disbelief");
        assert((ja ? /ゲーム/ : /game/i).test(intro), lang + " practice");
        for (const id of pilots) {
          const child = G.FAMILY[id];
          const label = G.I18n.t("hangar.pilotName", { name: child.name[ja ? 0 : 1], age: child.age });
          assert(label.includes(child.name[ja ? 0 : 1]) && label.includes(String(child.age)), id + " pilot label");
        }
      }
    } finally {
      G.I18n.setLanguage(previous);
    }
  });

  test("Gokuu, Rei and Rin stay together and never speak in either language or ending", () => {
    const calls = [G.PROLOGUE_CALL, ...G.CHRONICLE].flatMap(call => call.lines);
    const endings = Object.values(G.ENDINGS).map(ending => ending.frames.map(frame => frame.slice(1)));
    const withCats = ([id, ja, en, photo]) =>
      id === "scene" && (photo === "cats" || cats.includes(photo) ||
        /ゴクウさん|レイ|リン/.test(ja) || /\b(Gokuu|Rei|Rin)\b/.test(en));
    assert(G.PROLOGUE_CALL.lines.some(line => line[3] === "cats"));
    for (const line of calls.filter(withCats)) assert(line[3] === "cats", "show all three portraits");
    for (const lines of [calls, ...endings]) {
      assert(!lines.some(([id]) => cats.includes(id)), "cats must remain silent");
      assert(lines.some(withCats), "missing scene with the cats");
      for (const [, ja, en] of lines.filter(withCats)) {
        for (const cat of cats) {
          const [jpName, enName] = G.FAMILY[cat].name;
          assert(ja.includes(jpName) && en.includes(enName), "missing " + cat);
        }
      }
    }
  });

  test("both languages explain the Element, the risk to Earth and Lyra's alternatives without optional fragments", () => {
    const previous = G.I18n.language;
    try {
      for (const [lang, element, rotation] of [["ja", /エレメント/, /自転/], ["en", /Element/i, /spin|rotat/i]]) {
        G.I18n.setLanguage(lang);
        const scene = G.speakerName("scene");
        assert(scene && !/book\.scene|ゴクウ|レイ|リン|Gokuu|\bRei\b|\bRin\b/i.test(scene), lang + " scene label");
        assert((lang === "ja" ? /セナ/ : /Sena/).test(G.speakerName("voice")), lang + " Lyra operator");
        assert(element.test(G.speakerName("element")), lang + " Element");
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

    const game = newGame();
    game.startNewGame({ story: true, pilot: "ayumi" });
    for (let wave = 1; wave <= 30; wave++) {
      assert(game.wave === wave && game.newMemories.length === 0, "reset at wave " + wave);
      assert(game.pilot === "ayumi" && G.StorySave.load().data.pilot === "ayumi", "pilot at wave " + wave);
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
    assert(G.StorySave.load().data.pilot === "ayumi", "completed record pilot");
    const replay = startStory();
    finishWave(replay);
    assert(replay.newMemories.length === 0, "repeated chapter");
  });
};
