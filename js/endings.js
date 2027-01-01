// 星のきろく2 — ぼくたちだけの地球防衛
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function unlockedEnding(log = MemoryLog) {
  if (!log.has(CHRONICLE.length)) return null;
  return log.count === CHRONICLE.length ? "true" : "normal";
}

// 最後の通信と七人の返事。地球を守り終えてから、中継器の時刻がそろっているかで分岐する。
const LAST_REPLY = [
  ...CHRONICLE.at(-1).lines.map(line => ["element", ...line]),
  ["sea", "okyou", "せーのっ。……『聞こえてるよ！』", "One, two, three… “We hear you!”", "Un, deux, trois… « On t’entend ! »", "Uno, dos, tres… «¡Te oímos!»"],
  ["sea", "scene", "七つの声が重なった。最後の「よ」だけ、ひとり、少し遅れた。", "Seven voices rang out together. One last “you” came a little late.", "Sept voix s’élevèrent ensemble. Une seule finit sa phrase un tout petit peu après les autres.", "Las siete voces sonaron al unísono. Solo una se retrasó un poquito en la última sílaba."],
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
    title: ["守られた地球", "Earth, Safely Home", "La Terre est sauvée", "La Tierra a salvo"],
    cover: "element",
    frames: [
      ...LAST_REPLY,
      ["sea", "sora", "セナちゃん、まだ時刻が足りないよ。でも、光を送る道は消してないからね。", "Sena, we’re still missing some times. But I kept the path for sending you sunlight.", "Sena, il nous manque encore des heures de passage. Mais j’ai gardé le chemin pour t’envoyer la lumière du soleil.", "Sena, todavía nos faltan algunas horas de los repetidores. Pero guardé el camino para mandarte luz del sol."],
      ["sea", "voice", "うん。わたし、ここで待ってる。……ねえ、またお話ししてもいい？", "Okay. I’ll wait here. …Do you think we could talk again?", "D’accord. Je t’attends ici… Dis, on pourra se reparler ?", "Está bien. Aquí espero… Oye, ¿crees que podamos volver a hablar?"],
      ["sea", "minaho", "もちろん。今度はわたしから、もしもしって言うね。", "Of course. I’ll be the one to say hello next time.", "Bien sûr ! La prochaine fois, c’est moi qui dirai « Allô ? » en premier.", "¡Claro! La próxima vez, yo voy a decir «hola» primero."],
      ["home", "scene", "七人はランドセルを背負い直した。列の両はしにはゴクウさんとレイ。まん中には、リンのしましまの背中。", "The seven children slipped their schoolbags back on. Gokuu and Rei nestled at either end of the line, with Rin’s striped back in the middle.", "Les sept enfants remirent leur cartable sur le dos. Gokuu et Rei se blottirent à chaque bout de la file. Au milieu, on voyait le dos rayé de Rin.", "Los siete niños volvieron a colgarse las mochilas. Gokuu y Rei se acomodaron en los extremos de la fila. En el centro asomaba el lomo rayado de Rin."],
      ["home", "ayumi", "きょうの放課後、ブランコに集合ね。こんどは、あの子のお水のばん。", "Swings after school today, okay? It’s time to get our friend some water.", "On se retrouve aux balançoires après l’école, d’accord ? Cette fois, on va trouver de l’eau pour notre copine !", "¿Nos vemos hoy en los columpios al salir de clase? Ahora toca conseguirle agua a nuestra amiga."],
      ["home", null, "きのうは、下を向いていたブランコ。きょうは、七人の待ち合わせ場所だ。", "Yesterday they sat on the swings with their heads down. Today it’s where all seven friends will meet.", "Hier, sur les balançoires, ils baissaient la tête. Aujourd’hui, c’est là que les sept amis se donnent rendez-vous.", "Ayer se sentaron en los columpios con la cabeza baja. Hoy es el lugar donde se reunirán los siete amigos."],
    ],
  },
  true: {
    title: ["星のきろく", "A Record of the Stars", "Le Journal des étoiles", "Crónica de las estrellas"],
    cover: "sea",
    frames: [
      ...LAST_REPLY,
      ["sea", "ayumi", "あっ、遅れたの、わたし。……でもね、いっしょに聞こえたよ。", "Oops, that was me. …But we still sounded like we were together.", "Oups, c’est moi qui étais en retard ! …Mais on aurait quand même dit qu’on parlait tous ensemble.", "¡Uy, fui yo! Pero… sonó como si lo hubiéramos dicho todos a la vez."],
      ["element", "sora", "六つの時刻、ぜんぶある！　この順番に、遠いところから呼んで。", "I have all six times! Call them in this order, farthest first.", "J’ai les six heures de passage ! Appelez les relais dans cet ordre, en commençant par le plus loin.", "¡Ya tengo las seis horas! Avísales en este orden, empezando por el que está más lejos."],
      ["element", "okyou", "ECHO、いまの八秒、もう一回ね。わたし、ひざで拍子をとるよ。いち、にい……はい、いまだよ！", "ECHO, play those eight seconds again. I’ll tap the beat on my knees. One, two… jump in now!", "ECHO, rejoue ces huit secondes ! Je vais battre le rythme sur mes genoux. Un, deux… Allez, vas-y !", "ECHO, repite esos ocho segundos. Yo marco el ritmo en mis rodillas. Uno, dos… ¡Ahora, salta!"],
      ["element", "sou", "夜のぶんは残して、あとはちょっとずつ。ほら、ぜんぶ入った！", "Save enough for the night. Just a little from each one… Look! They all made it!", "On en garde assez pour la nuit. Juste un peu de chaque relais… Regardez ! Elles sont toutes entrées !", "Dejen suficiente para la noche. Un poquito de cada uno… ¡Miren! ¡Entraron todas!"],
      ["sea", "voice", "船のおなかで、光が一つになったよ。港についたら、いちばんに、みんなを呼ぶね。", "The lights made one energy cell in the hold. You’ll be the first ones I call when it gets to the harbor.", "Dans la cale, toutes les lumières ont formé une seule pile ! Dès que le vaisseau arrive au port, c’est vous que j’appelle en premier.", "Las luces se juntaron en una sola batería dentro de la nave. Cuando llegue al puerto, los voy a llamar a ustedes primero."],
      ["home", "scene", "次の朝。登校前の七人の足もとに、ゴクウさん、レイ、リンが寄り添った。ランドセルの中で受信機が鳴った。", "The next morning, Gokuu, Rei and Rin nestled against the children’s feet before school. A receiver rang inside a schoolbag.", "Le lendemain matin, avant le départ pour l’école, Gokuu, Rei et Rin se blottirent aux pieds des sept enfants. Un récepteur sonna dans un cartable.", "A la mañana siguiente, antes de ir a la escuela, Gokuu, Rei y Rin se acurrucaron a los pies de los niños. Sonó un receptor dentro de una mochila."],
      ["sea", "voice", "もしもし。水門、開いたよ！　もう、リラの海で電気をつくってる。……この音、なんだかわかる？", "Hello! The gate’s open! Our tides are making power again. …Can you guess what that sound is?", "Allô ! La vanne est ouverte ! Les marées de Lyra nous donnent à nouveau de l’électricité ! …Vous devinez ce que c’est, ce bruit ?", "¡Hola! ¡Se abrió la compuerta! Las mareas ya nos dan electricidad otra vez… ¿Adivinan qué es ese ruido?"],
      ["sea", "yumi", "からん、からん。……わかった！　セナちゃんの青いおなべに、お水が入る音！", "Plink, plink… I know! That’s water falling into your blue pot!", "Ploc, ploc… Je sais ! C’est l’eau qui tombe dans ta marmite bleue !", "Clin, clin… ¡Ya sé! ¡Es el agua que cae en tu olla azul!"],
      ["home", "kakeru", "セナちゃんも、いっしょに録ろうよ。ちょっとぐらい遅れても、だいじょうぶだから。", "Sena, make a recording with us. It’s okay if you come in a little late.", "Sena, viens faire un enregistrement avec nous ! C’est pas grave si tu commences un tout petit peu en retard.", "Sena, graba con nosotros. No pasa nada si entras un poquito tarde."],
      ["home", null, "『聞こえてるよ！』　七人の声のあとに、海の向こうから、八つ目の声。カケルは、録音に「星のきろく」と名前をつけた。", "“We hear you!” Seven voices, then an eighth from across the sea. Kakeru named the recording A Record of the Stars.", "« On t’entend ! » Après les sept voix, une huitième arriva de l’autre côté de la mer. Kakeru appela cet enregistrement « Le Journal des étoiles ».", "«¡Te oímos!» Tras las siete voces llegó una octava desde el otro lado del mar. Kakeru llamó a la grabación «Crónica de las estrellas»."],
    ],
  },
};
