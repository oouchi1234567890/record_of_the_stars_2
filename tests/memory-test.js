"use strict";

// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

module.exports = ({ G, test, assert }) => {
  const key = "hoshiNoKiroku2Memory";
  const scripts = ["config.js", "loadout.js", "save.js", "chronicle.js", "memory.js"].map(file =>
    fs.readFileSync(path.join(__dirname, "..", "js", file), "utf8")).join("\n");

  // ページを開き直すたびに別のメモリ空間を使い、保存領域だけを共有する。
  function page(storage) {
    const context = {
      STORY_STAGES: G.STORY_STAGES,
      WAVES_PER_STAGE: G.WAVES_PER_STAGE,
      localStorage: {
        getItem: k => storage.get(k) ?? null,
        setItem: (k, v) => storage.set(k, v),
      },
      window: { addEventListener: (name, handler) => { context[name] = handler; } },
    };
    const api = vm.runInNewContext(scripts + "\n({ log: MemoryLog, save: StorySave })", context);
    Object.assign(context, api);
    context.log.load();
    return context;
  }

  const checkpoint = {
    version: 1, name: "NOVA", difficulty: "normal", wave: 1, score: 0, coreHp: 100,
    lives: 3, weapon: "normal", upgrades: [], complete: false,
  };

  test("stale autosaves and retries cannot replace another tab's story or reset on a title preview", () => {
    const storage = new Map();
    const a = page(storage).save;
    const b = page(storage).save;
    a.begin(a.readSlot());
    assert(a.write(checkpoint));
    b.begin(b.readSlot());
    const next = { ...checkpoint, wave: 2, upgrades: ["fireRate"] };
    assert(a.write(next) && !a.changed);
    assert(b.load().data.wave === 2);
    assert(!b.write(checkpoint) && b.changed && !b.write(checkpoint));
    assert(a.load().data.wave === 2);
    b.begin(b.readSlot());
    assert(b.write({ ...next, score: 9900 }) && !b.changed);
    assert(!a.write(next) && a.changed && a.load().data.score === 9900);
    a.begin(a.readSlot());
    assert(a.write(checkpoint) && b.load().data.wave === 1);
  });

  test("temporary read or write errors preserve the accepted save and allow retry", () => {
    const { localStorage, save } = page(new Map());
    save.begin(save.readSlot());
    assert(save.write(checkpoint));
    const { getItem, setItem } = localStorage;
    const denied = () => { throw new Error("denied"); };
    const retry = { ...checkpoint, score: 3210 };
    localStorage.getItem = denied;
    assert(!save.write(retry) && !save.changed);
    localStorage.getItem = getItem;
    localStorage.setItem = denied;
    assert(!save.write(retry) && !save.changed && save.load().data.score === 0);
    localStorage.setItem = setItem;
    assert(save.write(retry) && save.load().data.score === 3210);
  });

  test("memory IDs are unique, bounded, and independent of the story slot", () => {
    const storage = new Map([["hoshiNoKiroku2Story", "original"]]);
    const { log } = page(storage);
    for (const invalid of [0, 19, -1, 1.5, "1", null, NaN]) assert(!log.unlock(invalid));
    assert(log.count === 0 && storage.size === 1);
    for (let id = 18; id >= 1; id--) {
      assert(log.unlock(id) && !log.unlock(id));
    }
    const reopened = page(storage).log;
    assert(reopened.count === 18 && reopened.saved && reopened.has(1) && reopened.has(18));
    assert(storage.get("hoshiNoKiroku2Story") === "original");
  });

  test("legacy checkpoints recover only completed wave 1 and boss transmissions", () => {
    const storage = new Map();
    const { log } = page(storage);
    const record = { version: 1, wave: 1, complete: false };
    assert(!log.restore(null) && !log.restore({ ...record, complete: true }));
    assert(!log.restore({ ...record, version: 2, wave: 29 }));
    for (let wave = 1; wave <= 30; wave++) {
      log.restore({ ...record, wave });
      for (let stage = 0; stage < 6; stage++) {
        assert(log.has(3 * stage + 1) === (wave > stage * 5 + 1));
        assert(!log.has(3 * stage + 2));
        assert(log.has(3 * stage + 3) === (wave > stage * 5 + 5));
      }
    }
    assert(log.count === 11 && !log.has(18));
    assert(log.restore({ ...record, wave: 30, complete: true }));
    assert(log.count === 12 && log.has(18));
    assert(log.unlock(2) && !log.restore(record));
    assert(page(storage).log.count === 13);
  });

  test("invalid and future memory data stay intact while new finds remain readable", () => {
    for (const raw of ["{", "null", '{"version":2,"ids":[2]}', '{"version":1,"ids":[1,19]}']) {
      const storage = new Map([[key, raw]]);
      const { log } = page(storage);
      assert(!log.saved && !log.count);
      assert(log.unlock(3) && !log.retry() && log.has(3));
      assert(storage.get(key) === raw);
    }
  });

  test("storage errors preserve pending finds through load and retry", () => {
    const storage = new Map();
    const tab = page(storage);
    tab.log.unlock(2);
    const { getItem, setItem } = tab.localStorage;
    const denied = () => { throw new Error("denied"); };
    tab.localStorage.getItem = denied;
    assert(tab.log.unlock(5) && !tab.log.saved && !tab.log.load());
    tab.localStorage.getItem = getItem;
    tab.localStorage.setItem = denied;
    assert(tab.log.unlock(8) && !tab.log.retry() && tab.log.count === 3);
    assert(page(storage).log.count === 1);
    tab.localStorage.setItem = setItem;
    assert(tab.log.retry() && page(storage).log.count === 3);
  });

  test("separate tabs merge unlocks and reconcile concurrent writes", () => {
    const storage = new Map();
    const a = page(storage);
    const b = page(storage);
    a.log.unlock(2);
    assert(!b.log.unlock(2));
    b.log.unlock(3);
    assert(page(storage).log.count === 2);
    a.storage({ key, newValue: storage.get(key) });
    assert(a.log.has(3));
    const concurrent = '{"version":1,"ids":[5]}';
    storage.set(key, concurrent);
    a.storage({ key, newValue: concurrent });
    const { log } = page(storage);
    assert(log.has(2) && log.has(3) && log.has(5) && log.count === 3);
  });
};
