// 星のきろく2 — No.018「朝のきろく」のあとに続く二つの結末
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

// 最後の通信は物語クリア時のみ手に入る。別の周回やエンドレスで回収した記録も使える。
function unlockedEnding(log = MemoryLog) {
  if (!log.has(CHRONICLE.length)) return null;
  return log.count === CHRONICLE.length ? "true" : "normal";
}

// 絵、話者、日本語、英語。最後の通信から再生し、地球を守ったあとに分岐する。
const LAST_REPLY = CHRONICLE.at(-1).lines.map(line => ["element", ...line]);
const ENDINGS = {
  normal: {
    title: ["守られた地球", "Earth, Safely Home"],
    cover: "element",
    frames: [
      ...LAST_REPLY,
      ["sea", "voice", "地球の朝、こちらでも確認できました。……よかった。", "We can see the sun rising over Earth from here. What a relief."],
      ["sea", "shin", "船倉の受電口はまだ開く。あとは、足りない時刻の記録を探そう。", "The cargo bay can still take power. We just need the missing relay times."],
      ["home", "scene", "カケルが受信機を抱えて家の前に座ると、レイとゴクウさんが両脇に寄り添った。", "Kakeru sat outside with the receiver in his lap. Rei and Gokuu settled close against his sides."],
      ["home", "kake", "セナさん、青い鍋、列からどけないでね。僕、まだここにいるから。", "Sena, keep your blue pot in line. I’m still here."],
      ["home", null, "カケルはノートに『地球の朝』と書いた。隣のページは、リラのために空けておいた。", "Kakeru wrote “Morning on Earth” in his notebook. He left the facing page blank for Lyra."],
    ],
  },
  true: {
    title: ["星のきろく", "A Record of the Stars"],
    cover: "sea",
    frames: [
      ...LAST_REPLY,
      ["sea", "kake", "六つの時刻、そろったよ。おばあちゃん、僕の声が終わったら、また最初から流して。", "All six times are here. Grandma, when my voice stops, play the tape again from the start."],
      ["element", "shin", "ECHO、八秒間の再生開始。時報に合わせて、遠い中継器から順に送電！", "ECHO, replay those eight seconds. Send the stored sunlight on the time signal, farthest relay first!"],
      ["element", "sousuke", "おお、六つとも間に合った。どの中継器にも、今夜のぶんはちゃんと残っとる。", "All six made it in time. And every relay has enough left for the night."],
      ["sea", "voice", "船倉に、新しいエネルギー体が一つ。これを港へ運びます。次は、私のほうから音を送りますね。", "There’s a new energy cell in the hold. We’ll take it to the port. Next time, I’ll send you a recording."],
      ["sea", "miho", "カケル、起きて。リラから録音が届いたわ。ねえ、この、からん、からんって音……。", "Kakeru, wake up. A recording came in from Lyra. Listen to that hollow ringing sound…"],
      ["sea", "kake", "わかった。セナさんの青い鍋に、水が当たってるんだ！", "I know! That’s water pouring into Sena’s blue pot!"],
      ["sea", "voice", "ポンプが回りました。今はもう、リラの海の力で動いています。ほら、うちの鍋、もういっぱい。", "The pump started. Our own tides are powering it now. Listen. My pot’s full already."],
      ["home", "scene", "海を見ているカケルの両脇に、ゴクウさんとレイが身を寄せた。三つの影が家のほうへ伸びた。", "As Kakeru watched the sea, Gokuu and Rei nestled on either side of him. Three shadows stretched back toward the house."],
      ["home", null, "左のページに、朝日が柱を通った時刻。右には、青い鍋がいっぱいになった時刻。ふたつの星の、朝のきろく。", "On the left, the time sunlight crossed the post. On the right, the time a blue pot filled with water. A record of morning on two worlds."],
    ],
  },
};
