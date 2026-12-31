// 星のきろく2 — No.018「おかえり」のあとに続く二つの結末
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

// 最後の通信は物語クリア時のみ手に入る。別の周回やエンドレスで回収した断片も使える。
function unlockedEnding(log = MemoryLog) {
  if (!log.has(CHRONICLE.length)) return null;
  return log.count === CHRONICLE.length ? "true" : "normal";
}

// 絵、話者、日本語、英語。幼いカケルと家族の返事は最後の通信と共有する。
const LAST_REPLY = CHRONICLE.at(-1).lines.slice(0, 3).map(line => ["crystal", ...line]);
const ENDINGS = {
  normal: {
    title: ["守られた地球", "Earth, Safely Home"],
    cover: "crystal",
    frames: [
      ...LAST_REPLY,
      ["sea", "voice", "この声を拾った方へ。私たちの星には、海が……", "To whoever finds this message. Our world had a sea that…"],
      ["sea", "sousuke", "ここで音が飛んどる。あの子、海の話をしてくれようとしたんじゃな。", "The sound cuts out here. That little one was going to tell us about the sea."],
      ["crystal", "shin", "復元を止めたとき、記憶の一部が欠けたんだ。まだ外を飛んでる機体に、写しが残ってるかもしれない。", "Stopping the restoration cost us part of their archive. The drones still out there might be carrying copies."],
      ["home", "kyoko", "じゃあ、テープはここで止めておきましょう。続きが届いたら、同じところから録れるように。", "Then let’s stop the tape right here. When the rest arrives, we can pick up where we left off."],
      ["home", "kake", "うん。今度は僕が、窓を開けて待ってるよ。", "Okay. This time I’ll be the one waiting by the open window."],
      ["home", null, "その朝も、地球の海はいつものように満ちていった。", "That morning, as on every other morning, the tide came in on Earth."],
    ],
  },
  true: {
    title: ["星のきろく", "A Record of the Stars"],
    cover: "sea",
    frames: [
      ...LAST_REPLY,
      ["crystal", "sousuke", "十八の音が、ぴたりとつながった。ばあさん、最後の八秒を聞かせてくれ。", "All eighteen pieces fit. Kyoko, play us those last eight seconds."],
      ["sea", "voice", "私たちは、自分たちの星を取り戻したかったのではない。", "We never wanted to take our world back."],
      ["sea", "voice", "この宇宙に、私たちが生きていたことを、誰かに覚えていてほしかった。", "We wanted someone to remember that once, in this universe, we lived."],
      ["sea", "voice", "あなたたちの星が、どうか、いつまでも美しくありますように。", "May your world stay beautiful for all the days to come."],
      ["crystal", "shin", "オペレーター、書き換えを確認したよ。記憶庫はもう地球を上書きしない。二つの星の記録を、並べて残せるんだ。", "Operator, your rewrite worked. The archive can keep both worlds side by side. It will never overwrite Earth again."],
      ["home", "kyoko", "録音、始めるわよ。波の音、森を抜ける風、街の夕方のチャイム……。あら、ゴクウさん？", "Recording now. The waves, the wind in the trees, the evening chimes in town… Oh, Gokuu?"],
      ["home", "gokuu", "ごろごろ鳴るのは仕方なかろう。家にみんながそろったんじゃから。", "How am I supposed to stop purring? Everyone’s home."],
      ["home", "rei", "しっ。……ふふっ。もう遅いな。みんなの笑い声まで入ったぞ。", "Shh… Heh. Too late. Now we’ve got everyone laughing on tape."],
      ["sea", "kake", "窓を少し開けて、聞いててね。これが、僕たちの海の音だよ。", "Open your window just a little. Listen. This is what our sea sounds like."],
      ["home", null, "クリスタルに、新しい八秒が刻まれた。星のきろくは、未来へと続いていく。", "Eight new seconds settled into the crystal. The record of the stars goes on."],
    ],
  },
};
