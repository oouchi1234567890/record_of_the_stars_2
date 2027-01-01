// 星のきろく2 — ぼくたちだけの地球防衛
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function unlockedEnding(log = MemoryLog) {
  if (!log.has(CHRONICLE.length)) return null;
  return log.count === CHRONICLE.length ? "true" : "normal";
}

// 最後の通信と七人の返事。地球を守り終えてから、中継器の時刻がそろっているかで分岐する。
const LAST_REPLY = [
  ...CHRONICLE.at(-1).lines.map(line => ["element", ...line]),
  ["sea", "okyou", "せーのっ。……『聞こえてるよ！』", "One, two, three… “We hear you!”"],
  ["sea", "scene", "七つの声が重なった。最後の「よ」だけ、ひとり、少し遅れた。", "Seven voices rang out together. One last “you” came a little late."],
];
// 台本の行番号は地の文も含む。最後の引用は、地の文を読まず声だけ流す。
function endingClip(kind, index) {
  const count = CHRONICLE.at(-1).lines.length;
  if (index < count) return String(CHRONICLE.length).padStart(3, "0") + "_" + String(index + 1).padStart(2, "0");
  if (index === count) return "common_01";
  if (index === count + 1) return "common_02";
  const { frames } = ENDINGS[kind];
  if (kind === "true" && index === frames.length - 1) return "true_final";
  const speaker = frames[index][1];
  if (!speaker) return null;
  return kind + "_" + String(index - LAST_REPLY.length + 1).padStart(2, "0");
}

const ENDINGS = {
  normal: {
    title: ["守られた地球", "Earth, Safely Home"],
    cover: "element",
    frames: [
      ...LAST_REPLY,
      ["sea", "sora", "セナちゃん、まだ時刻が足りないよ。でも、光を送る道は消してないからね。", "Sena, we’re still missing some times. But I kept the path for sending you sunlight."],
      ["sea", "voice", "うん。わたし、ここで待ってる。……ねえ、またお話ししてもいい？", "Okay. I’ll wait here. …Do you think we could talk again?"],
      ["sea", "minaho", "もちろん。今度はわたしから、もしもしって言うね。", "Of course. I’ll be the one to say hello next time."],
      ["home", "scene", "七人はランドセルを背負い直した。列の両はしにはゴクウさんとレイ。まん中には、リンのしましまの背中。", "The seven children slipped their schoolbags back on. Gokuu and Rei nestled at either end of the line, with Rin’s striped back in the middle."],
      ["home", "ayumi", "きょうの放課後、ブランコに集合ね。こんどは、あの子のお水のばん。", "Swings after school today, okay? It’s time to get our friend some water."],
      ["home", null, "きのうは、下を向いていたブランコ。きょうは、七人の待ち合わせ場所だ。", "Yesterday they sat on the swings with their heads down. Today it’s where all seven friends will meet."],
    ],
  },
  true: {
    title: ["星のきろく", "A Record of the Stars"],
    cover: "sea",
    frames: [
      ...LAST_REPLY,
      ["sea", "ayumi", "あっ、遅れたの、わたし。……でもね、いっしょに聞こえたよ。", "Oops, that was me. …But we still sounded like we were together."],
      ["element", "sora", "六つの時刻、ぜんぶある！　この順番に、遠いところから呼んで。", "I have all six times! Call them in this order, farthest first."],
      ["element", "okyou", "ECHO、いまの八秒、もう一回ね。わたし、ひざで拍子をとるよ。いち、にい……はい、いまだよ！", "ECHO, play those eight seconds again. I’ll tap the beat on my knees. One, two… jump in now!"],
      ["element", "sou", "夜のぶんは残して、あとはちょっとずつ。ほら、ぜんぶ入った！", "Save enough for the night. Just a little from each one… Look! They all made it!"],
      ["sea", "voice", "船のおなかで、光が一つになったよ。港についたら、いちばんに、みんなを呼ぶね。", "The lights made one energy cell in the hold. You’ll be the first ones I call when it gets to the harbor."],
      ["home", "scene", "次の朝。登校前の七人の足もとに、ゴクウさん、レイ、リンが寄り添った。ランドセルの中で受信機が鳴った。", "The next morning, Gokuu, Rei and Rin nestled against the children’s feet before school. A receiver rang inside a schoolbag."],
      ["sea", "voice", "もしもし。水門、開いたよ！　もう、リラの海で電気をつくってる。……この音、なんだかわかる？", "Hello! The gate’s open! Our tides are making power again. …Can you guess what that sound is?"],
      ["sea", "yumi", "からん、からん。……わかった！　セナちゃんの青いおなべに、お水が入る音！", "Plink, plink… I know! That’s water falling into your blue pot!"],
      ["home", "kakeru", "セナちゃんも、いっしょに録ろうよ。ちょっとぐらい遅れても、だいじょうぶだから。", "Sena, make a recording with us. It’s okay if you come in a little late."],
      ["home", null, "『聞こえてるよ！』　七人の声のあとに、海の向こうから、八つ目の声。カケルは、録音に「星のきろく」と名前をつけた。", "“We hear you!” Seven voices, then an eighth from across the sea. Kakeru named the recording A Record of the Stars."],
    ],
  },
};
