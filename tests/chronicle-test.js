"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const fs = require("fs");
const path = require("path");

module.exports = ({ G, test, assert, newGame, startStory, finishWave, storage, languages }) => {
  const pilots = ["kakeru", "minaho", "sou", "okyou", "yumi", "ayumi", "sora"];
  const cats = ["gokuu", "rei", "rin"];
  const cast = [...pilots, ...cats, "kakeJ"];
  function localized(texts, label) {
    assert(texts.length === languages.length, label);
    languages.forEach((lang, index) => {
      const letters = lang === "ja" ? /[ぁ-んァ-ヶ一-龠]/u : /[a-zÀ-ÿ]/i;
      assert(typeof texts[index] === "string" && letters.test(texts[index]), label + " (" + lang + ")");
    });
  }

  test("the seven young pilots, three cats and past recording have localized profiles and distinct portraits", () => {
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
      for (const field of ["name", "role", "bio"]) localized(member[field], id + "." + field);
      if (pilots.includes(id)) localized(member.theme, id + ".theme");
    }
    assert(G.FAMILY.sora.name[0] === "ソラ");
  });

  test("the prologue and 18 records have dialogue and narration in all four languages", () => {
    const speakers = new Set();
    assert(G.CHRONICLE.length === 18);
    for (const call of [G.PROLOGUE_CALL, ...G.CHRONICLE]) {
      localized(call.title, "title");
      assert(call.lines.length > 0, call.title[0]);
      for (const line of call.lines) {
        const id = line[0], photo = line[5];
        assert(["element", "voice", "scene"].includes(id) || cast.includes(id), "unknown speaker " + id);
        if (id === "scene") assert(cast.includes(photo) || photo === "cats", "unknown photo " + photo);
        localized(line.slice(1, 5), call.title[0] + " " + id);
        speakers.add(id);
      }
    }
    for (const id of cast.filter(id => !cats.includes(id))) assert(speakers.has(id), "missing speaker " + id);
    assert(speakers.has("voice") && speakers.has("scene") && speakers.has("element"));
  });

  for (const [languageIndex, lang] of languages.entries()) {
    const root = path.join(__dirname, "..");
    const folder = "assets/voice/" + lang + "/";
    const { language, clips } = JSON.parse(fs.readFileSync(path.join(root, folder, "manifest.json"), "utf8"));
    const text = line => line[1 + languageIndex];
    function checkClip(id, caption) {
      const file = folder + id + ".mp3";
      const clip = clips[id];
      assert(clip && clip[lang] === caption, file + " caption");
      assert(clip.file === file && clip.seconds > 0 && fs.statSync(path.join(root, file)).size > 0, file);
      return clip;
    }

    test(lang + " prologue has one matching local MP3 per line including all five narration cues", () => {
      assert(language === lang);
      assert(Object.keys(clips).length === 109);
      let count = 0;
      G.PROLOGUE_CALL.lines.forEach((line, index) => {
        const id = "pro_" + String(index + 1).padStart(2, "0");
        assert(checkClip(id, text(line)).speaker === line[0], id + " speaker");
        count++;
      });
      assert(G.PROLOGUE_CALL.lines.filter(([id]) => id === "scene").length === 5);
      assert(count === 21 && Object.keys(clips).filter(id => id.startsWith("pro_")).length === count);
    });

    test(lang + " MP3s match all 18 transmissions and relay records and their speakers", () => {
      let calls = 0, relays = 0;
      G.CHRONICLE.forEach((record, i) => {
        const prefix = String(i + 1).padStart(3, "0");
        record.lines.forEach((line, j) => {
          const id = prefix + "_" + String(j + 1).padStart(2, "0");
          assert(checkClip(id, text(line)).speaker === line[0], id + " speaker");
          if ((i + 1) % 3 === 2) relays++;
          else calls++;
        });
      });
      assert(calls === 50 && relays === 18);
      assert(Object.keys(clips).filter(id => /^\d{3}_\d{2}$/.test(id)).length === calls + relays);
      assert(clips["018_01"].seconds === 8);
      for (const ending of Object.values(G.ENDINGS)) {
        G.CHRONICLE.at(-1).lines.forEach((line, i) => {
          const endLine = ending.frames[i].slice(1);
          assert(endLine[0] === line[0] && text(endLine) === text(line), "shared last transmission " + i);
        });
      }
    });

    test(lang + " endings include narration and share the last call", () => {
      const played = new Set();
      for (const [kind, ending] of Object.entries(G.ENDINGS)) {
        ending.frames.forEach(([, ...line], index) => {
          const speaker = line[0];
          const key = G.endingClip(kind, index);
          const lastReply = kind === "true" && index === ending.frames.length - 1;
          if (!lastReply && !speaker) {
            assert(key === null, "closing credits " + kind + index);
            return;
          }
          const clip = checkClip(key, text(line));
          if (index < 4) assert(key === "018_0" + (index + 1));
          if (index === 4) assert(key === "common_01" && clip.performers.join() === pilots.join());
          else if (lastReply) assert(key === "true_final" && clip.performers.join() === [...pilots, "voice"].join());
          else assert(clip.speaker === speaker, "speaker " + key);
          played.add(key);
        });
      }
      assert(played.size === 21, "four reused lines, two group replies, twelve solo lines and three narration cues");
      for (const id of ["common_01", "true_final"]) {
        assert(clips[id][lang].includes(clips.true_final.utterance), id + " shared reply");
      }
      for (const key of ["common_02", "normal_04", "true_06"]) assert(played.has(key) && clips[key].speaker === "scene");
    });

    test(lang + " home greetings and diary quotes match their captions", () => {
      const previous = G.I18n.language;
      try {
        assert(G.I18n.setLanguage(lang) && G.I18n.languageIndex === languageIndex, lang + " language index");
        const signal = G.I18n.t("story.signal").slice(1, -1).trim();
        assert(signal && clips.pro_03[lang].endsWith(signal), lang + " Element quote");
        for (const [id, key] of [["home", "stage.final"], ["diary_01", "archive.sea"], ["diary_02", "archive.sea2"]]) {
          const clip = checkClip(id, G.I18n.t(key));
          assert(clip[lang].includes(clip.utterance), id + " quote");
        }
        if (lang === "en") {
          assert(clips.home.utterance === "I’m home!");
          assert(clips.diary_01.utterance === "I saw it too!");
          assert(clips.diary_02.utterance === "Me too!");
        }
        assert(clips.home.performers.join() === pilots.join());
        assert(clips.diary_01.speaker === "kakeru" && clips.diary_02.speaker === "minaho");
        assert(clips.diary_02.repetitions === 3);
      } finally {
        G.I18n.setLanguage(previous);
      }
    });
  }

  test("children meet after hearing Earth's warning in a dream and fly using a game they already know", () => {
    const voices = G.PROLOGUE_CALL.lines.map(([id]) => id);
    assert(voices[0] === "element" && pilots.every(id => voices.includes(id)));
    const previous = G.I18n.language;
    try {
      const themes = {
        ja: [/夢/, /星.*移/, /大人.*信じ/, /ゲーム/],
        en: [/dream/i, /(star|planet|world).*(take|move)/i, /(grown-up|adult).*believ/i, /game/i],
        fr: [/rêv/i, /planète.*emmener/i, /adulte.*cru/i, /jeu/i],
        es: [/soñ|sueño/i, /planeta.*llevar/i, /adulto.*cre/i, /juego/i],
      };
      for (const [index, lang] of languages.entries()) {
        G.I18n.setLanguage(lang);
        const [dream, warning, disbelief, practice] = themes[lang];
        const intro = ["story.body1", "story.signal", "story.objective"].map(key => G.I18n.t(key)).join(" ");
        assert(dream.test(intro), lang + " dream");
        assert(warning.test(G.I18n.t("story.signal")), lang + " warning");
        assert(disbelief.test(intro), lang + " disbelief");
        assert(practice.test(intro), lang + " practice");
        for (const id of pilots) {
          const child = G.FAMILY[id];
          assert(G.speakerName(id) === child.name[index], lang + " speaker " + id);
          const label = G.I18n.t("hangar.pilotName", { name: child.name[index], age: child.age });
          assert(label.includes(child.name[index]) && label.includes(String(child.age)), id + " pilot label");
        }
      }
    } finally {
      G.I18n.setLanguage(previous);
    }
  });

  test("Gokuu, Rei and Rin stay together and never speak in any language or ending", () => {
    const calls = [G.PROLOGUE_CALL, ...G.CHRONICLE].flatMap(call => call.lines);
    const endings = Object.values(G.ENDINGS).map(ending => ending.frames.map(frame => frame.slice(1)));
    const withCats = line => line[0] === "scene" && (line[5] === "cats" || cats.includes(line[5]) ||
      /ゴクウさん|レイ|リン/.test(line[1]) || line.slice(2, 5).some(text => /\b(Gokuu|Rei|Rin)\b/.test(text)));
    assert(G.PROLOGUE_CALL.lines.some(line => line[5] === "cats"));
    for (const line of calls.filter(withCats)) assert(line[5] === "cats", "show all three portraits");
    for (const lines of [calls, ...endings]) {
      assert(!lines.some(([id]) => cats.includes(id)), "cats must remain silent");
      assert(lines.some(withCats), "missing scene with the cats");
      for (const line of lines.filter(withCats)) {
        for (const cat of cats) {
          for (const [index, lang] of languages.entries()) {
            assert(line[index + 1].includes(G.FAMILY[cat].name[index]), lang + " missing " + cat);
          }
        }
      }
    }
  });

  test("all four languages explain the Element, the risk to Earth and Lyra's alternatives without optional fragments", () => {
    const previous = G.I18n.language;
    try {
      for (const [lang, element, rotation] of [
        ["ja", /エレメント/, /自転/], ["en", /Element/i, /spin|rotat/i],
        ["fr", /Élément/i, /rotation|tourne/i], ["es", /Elemento/i, /rotación|gira/i],
      ]) {
        G.I18n.setLanguage(lang);
        const scene = G.speakerName("scene");
        assert(scene && !/book\.scene|ゴクウ|レイ|リン|Gokuu|\bRei\b|\bRin\b/i.test(scene), lang + " scene label");
        assert((lang === "ja" ? /セナ/ : /Sena/).test(G.speakerName("voice")), lang + " Lyra operator");
        assert(element.test(G.speakerName("element")), lang + " Element");
        const briefing = ["story.body1", "story.signal", "story.objective", "archive.report", "archive.risk"]
          .map(key => G.I18n.t(key)).join(" ");
        assert(element.test(briefing) && rotation.test(briefing), lang + " mission briefing");
        assert(!/クリスタル|crystal|cristal/i.test(briefing), lang + " outdated briefing");
      }
    } finally {
      G.I18n.setLanguage(previous);
    }
    const mainLines = G.CHRONICLE.filter((_, i) => i % 3 !== 1).flatMap(call => call.lines);
    const explains = (patterns, speaker) => mainLines.some(line =>
      (!speaker || line[0] === speaker) && patterns.every((pattern, i) => pattern.test(line[i + 1])));
    assert(explains([/白.*球/, /white.*(sphere|orb|ball)/i, /boule blanche/i, /esfera blanca/i]), "a white sphere");
    assert(explains([/崩壊/, /break apart|collapse|fall apart/i, /morceaux/i, /pedazos/i]), "consequences of losing the Element");
    assert(explains([/ほかのエネルギー体|他のエネルギー体/, /any.*energy/i, /autre.*énergie/i, /otra.*energía/i], "voice"), "other energy sources");
    assert(G.CHRONICLE.at(-1).lines[0][0] === "kakeJ");
    const narrative = JSON.stringify([G.FAMILY, G.PROLOGUE_CALL, G.CHRONICLE, G.ENDINGS]);
    assert(!/クリスタル|crystal|cristal/i.test(narrative), "outdated narrative");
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
