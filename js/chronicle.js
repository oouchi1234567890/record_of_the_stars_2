// 星のきろく2 — 家族の通信と、消えた星に暮らした人たちの記憶
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

// 各項目は日本語・英語の順。portrait は設定画を幅300で表示したときの左上と一辺。
const FAMILY = {
  sousuke: {
    name: ["荘介じいさん", "Grandpa Sousuke"], role: ["祖父", "Grandfather"],
    portrait: [29, 22, 81],
    bio: ["修理した真空管ラジオで、今も海の天気を聞いている。カケルに、雑音の向こうの声を待つことを教えた。", "He still listens to the coastal forecast on a radio he repaired. He taught Kakeru to wait for the voice behind the static."],
  },
  kyoko: {
    name: ["京子おばあちゃん", "Grandma Kyoko"], role: ["祖母", "Grandmother"],
    file: "kyouko", portrait: [26, 22, 81],
    bio: ["家族の声を小さな録音機に集めている。録音の最後にいつも少しだけ、誰も話さない時間を残す。", "She collects family voices on a pocket recorder. At the end of every tape, she leaves a little room for silence."],
  },
  shin: {
    name: ["シン", "Shin"], role: ["お父さん", "Father"],
    portrait: [28, 22, 104],
    bio: ["軌道ステーションと自宅の受信機をつないだ、カケルのお父さん。壊れたものを直すときは、まず配線を紙に描く。", "Kakeru’s father linked their receiver to the station. Before fixing anything, he draws its wiring on paper."],
  },
  miho: {
    name: ["ミホ", "Miho"], role: ["お母さん", "Mother"],
    portrait: [29, 22, 81],
    bio: ["カケルのお母さん。音を聞きながら、聞こえた景色を絵に描く。家の窓の開き方だけで、誰が帰ってきたかわかる。", "Kakeru’s mother draws the places she hears in recordings. She can tell who’s home by the way they open the window."],
  },
  kake: {
    name: ["カケル", "Kakeru"], role: ["シンとミホの子ども", "Shin and Miho’s son"],
    portrait: [28, 21, 81],
    bio: ["幼い頃から音を集めてきた。防衛任務に就くオペレーターへ、家族が拾った小さな手がかりを届ける。", "He has collected sounds since childhood. During the mission, he relays the little clues his family finds to the operator."],
  },
  gokuu: {
    name: ["ゴクウさん", "Gokuu"], role: ["家の守護神", "Guardian of the house"],
    portrait: [26, 22, 87],
    bio: ["玄関と窓辺を守る、茶色い猫の姿の守護神。知らない声には厳しいが、一度覚えた足音は決して忘れない。", "The guardian of the house takes the form of a brown cat. He distrusts strange voices but never forgets a familiar step."],
  },
  rei: {
    name: ["レイ", "Rei"], role: ["妖怪化した猫", "Yokai cat"],
    portrait: [27, 22, 85],
    bio: ["いつの間にか妖怪化していた猫。南斗水鳥拳の使い手で、重なった二つの音の隙間にさえ、爪の先を通せる。", "A cat who quietly became a yokai. A master of Nanto Suichoken, Rei can slip a claw between two overlapping sounds."],
  },
  kakeJ: {
    name: ["幼いカケル", "Young Kakeru"], role: ["クリスタルに残った記録", "A memory in the crystal"],
    portrait: [28, 21, 81],
    bio: ["波の音を録った日にクリスタルが覚えた、幼い頃のカケル。あの日の八秒間が、何度も同じ順番でよみがえる。", "The crystal caught this younger Kakeru on the day he recorded the sea. The same eight seconds of his childhood play over and over."],
  },
};

const PROLOGUE_CALL = {
  title: ["窓辺の受信機", "The receiver by the window"],
  lines: [
    ["kake", "オペレーター、こちらは地上のカケル。うちの受信機から、海が聞こえるんです。", "Operator, this is Kakeru on Earth. I can hear the ocean coming through our receiver."],
    ["miho", "この子が小さい頃に録った波の音を、クリスタルのそばで再生したの。そしたら……", "We played a recording of waves that he made as a little boy. The crystal was right beside us. Then…"],
    ["gokuu", "わしの寝床の下から、知らない海が返事をした。窓は閉まっていたぞ。", "A strange sea answered from under my bed. And I’ll have you know the window was shut."],
  ],
};

// 各航路の3件は、最初の通信・特殊機の断片・ボス戦後の通信の順。
const CHRONICLE = [
  {
    title: ["青い海の記憶", "Memory of a blue sea"],
    lines: [
      ["kake", "聞こえましたか？　今、波の合間に誰かがこう言ったんです。", "Did you catch that? Someone spoke between the waves."],
      ["voice", "聞こえますか。あなたの星にも、海はありますか？", "Can you hear me? Does your world have an ocean, too?"],
      ["miho", "波が引くたびに、小石が鳴る。カケル、うちの浜にこんな音、あったかしら。", "I hear stones rattling every time the water recedes. Kakeru, did our beach ever sound like that?"],
      ["kake", "ううん。あそこは砂浜だよ。……こっちの音も、向こうに届いたのかな。", "No. Our beach is all sand. I wonder if they heard our waves, too."],
    ],
  },
  {
    title: ["窓を指一本ぶん", "A finger’s width"],
    lines: [
      ["voice", "寝る時間になると、子どもたちは窓を指一本ぶん開けます。潮が満ちると、石の音が少しずつ高くなります。", "At bedtime the children open their windows a finger’s width. As the tide rises, the stones sing a little higher."],
      ["voice", "末の子は眠りながら手を振ります。海が、おやすみを言いに来るのだそうです。", "My youngest waves in her sleep. She says the sea comes to wish her good night."],
      ["kyoko", "あら、同じね。うちにも、窓を閉めると起きちゃう子がいたわ。", "Just like our house. We had a little boy who woke up whenever I closed the window."],
    ],
  },
  {
    title: ["八秒遅れのただいま", "Eight seconds late"],
    lines: [
      ["sousuke", "門番の音が消えた。今だ、受信機を月に向けてごらん。", "The gatekeeper’s gone quiet. Quick, point the receiver at the Moon."],
      ["kakeJ", "ただいま！　ねえ、ぼくが帰ってきたら、なんて言うの？", "I’m home! Hey, what do you say when I come home?"],
      ["kake", "これ、僕の声だ。子どもの頃の……。どうして月から聞こえるの？", "That’s me as a little boy. How can my voice be coming from the Moon?"],
      ["shin", "クリスタルが拾った八秒が、月の裏側で繰り返されてる。中継器を探そう。", "The crystal captured eight seconds. Something on the Moon’s far side is playing them back. Let’s find the relay."],
    ],
  },
  {
    title: ["二つの月", "Two moons"],
    lines: [
      ["miho", "窓に映った月をなぞっていたら、少しずれて、もう一つの月が見えたの。", "I was tracing the Moon in the window when I noticed a second one, just a little to the side."],
      ["sousuke", "こっちは今の月。もう一つは、海の向こうの誰かが見上げた月じゃ。", "This one is ours. The other belongs to someone who looked up from the far side of that sea."],
      ["rei", "にゃるほど。二枚重ねか。二つの光の継ぎ目なら、ひげに触る。", "Two images laid together, then. I can feel the seam in the light against my whiskers."],
    ],
  },
  {
    title: ["月明かりの郵便局", "Moonlit post office"],
    lines: [
      ["voice", "二つの月が並ぶ晩は郵便の日。屋根の鏡を一度傾けると、丘の向こうへ光が飛びます。", "When our two moons line up, it’s mail night. Tip the mirror on the roof once and a flash sails over the hill."],
      ["voice", "返事をするときは二度。あの子は張り切って、朝までに三百回も鏡を動かしました。", "Two flashes mean a reply. My daughter was so eager she tilted the mirror three hundred times before dawn."],
      ["sousuke", "三百回か。そりゃ腕が疲れたろう。よっぽど待ち遠しかったんじゃな。", "Three hundred! Her arms must have ached. She must have wanted that reply very badly."],
    ],
  },
  {
    title: ["返事のない回線", "The silent channel"],
    lines: [
      ["shin", "LUNAの片方は記憶を送る機械。もう片方は、返事を受け取る機械だ。受信側だけ、ずっと空っぽだよ。", "One half of LUNA sent memories. The other listened for an answer. The receiving side has always been empty."],
      ["kyoko", "おじいさん。いつも私の録音の最後を切っちゃだめって言ってるでしょう。そこ、聞かせて。", "Sousuke, remember how I always tell you to keep the silence at the end of my tapes? Play that part."],
      ["kakeJ", "ただいま！　ねえ、ぼくが帰ってきたら、なんて言うの？", "I’m home! Hey, what do you say when I come home?"],
      ["kyoko", "ここで切れちゃうのね。この先を覚えてる子が、火星にいるみたいよ。", "It cuts off right there. It looks like someone on Mars remembers what came next."],
    ],
  },
  {
    title: ["氷の中の足音", "Footsteps in the ice"],
    lines: [
      ["gokuu", "火星の氷の下を、誰かが走っとる。右足が二度、左が一度。こりゃ、うちの小さいのだ。", "Someone’s running under the ice on Mars. Two steps on the right, one on the left. That’s our little one."],
      ["kake", "階段の最後の段だけ、いつも跳んでた。ゴクウさん、よく覚えてたね。", "I always jumped off the last step. You remember that, Gokuu?"],
      ["gokuu", "毎日わしのしっぽに着地しておったからな。", "You landed on my tail every single day."],
      ["shin", "火星の氷に保存されているのは音の順番だ。地球から届いた声を、ここで並べ直してる。", "The Martian ice stores the order of the sounds. This is where the voices from Earth get pieced back together."],
    ],
  },
  {
    title: ["最後の研究者", "The last researcher"],
    lines: [
      ["voice", "観測所に残ったのは私一人。膨らんだ太陽が、海を沸かし始めました。今朝、最後の渡し船が丘に着きました。", "I’m alone at the observatory. Our swelling sun has begun to boil the sea. This morning the last ferry reached the hill."],
      ["voice", "海を丸ごと運ぶ船はありません。せめて一日の音を、結晶に収めます。夜明けから、次の夜明けまで。", "No ship can carry an ocean. I’ll put a day of its sounds in a crystal instead. Dawn to dawn."],
      ["miho", "遠くで一度だけ、船の笛が鳴った。最後の一人に、ここにいるよって。", "One whistle in the distance. Someone was telling that last person, ‘We’re still here.’"],
    ],
  },
  {
    title: ["切られた言葉", "The missing words"],
    lines: [
      ["rei", "熱線が止んだ。聞き分けたぞ。復元命令に、もう一つの声がぴたりと重なっている。", "The heat ray’s quiet. I can hear it now. Another voice lies exactly over the restoration order."],
      ["kakeJ", "……あのね、おうちの声も、いっしょに……", "…and, um, the sound of home, too…"],
      ["miho", "あの日、浜辺で録音したテープの裏に、家に帰ったときの声も入ってたんだわ。", "That day at the beach… We turned the tape over and recorded coming home, too."],
      ["shin", "続きは木星の衛星を回ってる。オペレーター、次はあの大きな渦の向こうだ。", "The rest is circling Jupiter’s moons. Operator, take us past that great storm."],
    ],
  },
  {
    title: ["木星の子守歌", "Jupiter’s lullaby"],
    lines: [
      ["kyoko", "低い音が、三つ。ひとつ休んで、また三つ。台所の時計に合わせて歌ってみましょう。", "Three low notes, a rest, then three more. Let me sing along with the kitchen clock."],
      ["sousuke", "ばあさんが息をつぐたび、衛星の明かりがともる。空白にだけ、信号が通るんじゃ。", "Every time you take a breath, a moon lights up. The signal gets through only in the pauses."],
      ["kake", "ECHOなら八秒前の音を重ねられる。おばあちゃん、もう一度、同じ速さでお願い。", "ECHO can play back those eight seconds. Grandma, once more, at the same speed."],
    ],
  },
  {
    title: ["空の巣箱", "An empty nest"],
    lines: [
      ["voice", "私たちの探査船は、まだ海のない星に、空の記憶庫を埋めていきました。いつか庭を作るために。", "Our probes buried empty archives on planets that had no oceans yet. We thought we might grow gardens there one day."],
      ["voice", "ところが、その星に先に花が咲いたら？　娘にそう聞かれて、私は庭師に伝言を残しました。", "‘What if flowers grow there first?’ my daughter asked. So I left a message for the gardener."],
      ["shin", "庭師……地球の地下で目を覚ました、あの装置のことか。", "The gardener… Is that what woke up beneath Earth?"],
    ],
  },
  {
    title: ["庭師の約束", "The gardener’s promise"],
    lines: [
      ["sousuke", "木星の雑音が引いた。古い声じゃ。『誰かが住んでいるなら、庭には手を触れないこと』", "Jupiter’s static has cleared. An old voice says, ‘If anyone lives there, leave their garden untouched.’"],
      ["shin", "地下の装置は、地球を空き家だと思ってる。採掘ドローンは、庭造りの材料を運んでいたんだ。", "The machine under Earth thinks this home is empty. The mining drones were fetching materials for the garden."],
      ["gokuu", "失礼な。わしはずっと、玄関におったぞ。", "How rude. I’ve been on the doorstep the entire time."],
      ["kyoko", "挨拶が届かなかったのね。土星の環に、返事が引っかかってるわ。", "Our greeting never reached them. The answer is caught in Saturn’s rings."],
    ],
  },
  {
    title: ["環に絡んだ二本の糸", "Two tangled threads"],
    lines: [
      ["rei", "赤い糸が命令。青い糸が声。爪でまとめて切れば、あの海の子も消える。", "The red thread carries the command. The blue one carries the voice. Cut both and we lose the child by the sea."],
      ["kake", "レイ、二本の間に隙間を作るよ。僕の声が二度聞こえたら、その間を狙って。", "Rei, I’ll make a gap. When you hear my voice twice, aim between the two."],
      ["rei", "南斗水鳥拳の出番だな。……その前に、ちょっとだけ耳の後ろをかいてくれ。", "Time for Nanto Suichoken. But first… a little scratch behind the ears, please."],
    ],
  },
  {
    title: ["昨日の天気", "Yesterday’s weather"],
    lines: [
      ["voice", "記憶庫に収める最後の一日は、晴れた日にしようと思っていました。でも、子どもたちが雨の日を選びました。", "I wanted to save a sunny day as our last day in the archive. The children chose a rainy one."],
      ["voice", "水たまりに二つの月が映るから。足を入れると、月がいくつにも増えるから。", "Both moons fit in a puddle. And when you step in, the moons multiply."],
      ["kake", "僕もそっちがいい。聞いて、長靴の音がする。", "I’d pick that one, too. Listen. You can hear their boots."],
    ],
  },
  {
    title: ["水鳥の一閃", "A waterbird’s stroke"],
    lines: [
      ["kake", "ただいま！　……今だよ、レイ！", "I’m home! …Now, Rei!"],
      ["rei", "切れたぞ。命令の糸だけだ。青い方には、ひげ一本ぶんの傷もない。", "There. Just the command thread. Not a whisker’s scratch on the blue one."],
      ["kakeJ", "ねえ、ぼくが帰ってきたら、なんて言うの？", "Hey, what do you say when I come home?"],
      ["miho", "やっと聞こえたわ。この子は、私たちの返事を待ってたのね。記憶庫の奥で、ずっと。", "Now I hear him clearly. He’s been waiting for us to answer, all this time, deep inside the archive."],
    ],
  },
  {
    title: ["帰る場所", "A place to come home to"],
    lines: [
      ["shin", "ARCHIVE ZEROが、返事を受け取るまで何度でも命令を結び直す。残された時間は八秒だ。", "ARCHIVE ZERO keeps reconnecting the command until it hears a reply. We have eight seconds."],
      ["sousuke", "わしが送信機を押さえる。ばあさん、あの録音機を持ってきてくれ。", "I’ll hold the transmitter open. Kyoko, bring that little recorder."],
      ["kyoko", "はい、みんな窓辺へ。ゴクウさんも、レイも。あの日と同じ声でね。", "Everyone by the window. Gokuu, Rei, you too. Just as we sounded that day."],
      ["kake", "オペレーター、僕らの声が届くまで、コアをお願いします！", "Operator, please keep the core safe until our voices get through!"],
    ],
  },
  {
    title: ["海の宛先", "Where to send a sea"],
    lines: [
      ["voice", "この声を拾った方へ。私たちの太陽は、もうすぐこの観測所をのみ込みます。娘が最後に、宛先を書き換えました。", "To whoever finds this. Our sun will soon swallow the observatory. My daughter changed the address on our last message."],
      ["voice", "『海のある星へ』。知らない誰かと一度でいいから、波の音を交換したいのだそうです。", "‘To a world with an ocean.’ Just once, she wanted to trade the sound of waves with someone she’d never met."],
      ["kake", "僕の砂浜と、あの子の小石の浜。交換しよう。", "My sandy beach for her beach of singing stones. It’s a deal."],
    ],
  },
  {
    title: ["おかえり", "Welcome home"],
    lines: [
      ["kakeJ", "ただいま！　ねえ、ぼくが帰ってきたら、なんて言うの？", "I’m home! Hey, what do you say when I come home?"],
      ["miho", "おかえり、カケル。……ほら、今度はちゃんと、みんなの声が入ったわ。", "Welcome home, Kakeru. …There. This time, we got everyone’s voices on the tape."],
      ["shin", "応答受理。地球の復元は停止。……待って、あの星から、まだ何か届いてる。", "Reply accepted. Earth’s restoration has stopped. Wait… there’s one more signal from that world."],
      ["kake", "海はあるよ。窓を少し開けて、聞いててね。今度は僕の番だ。", "Yes, we have an ocean. Open your window a little and listen. It’s my turn now."],
      ["gokuu", "……さて、窓はそのままにしておけ。今夜は、二つの海が聞こえる。", "…Leave the window like that. Tonight I can hear two seas."],
    ],
  },
];

function translated(pair) {
  return pair[I18n.language === "en" ? 1 : 0];
}

function chapterEntry(stage, round) {
  if (round === 1) return stage * 3 - 2;
  if (round === WAVES_PER_STAGE) return stage * 3;
  return null;
}

function fragmentEntry(type) {
  const index = STORY_STAGES.findIndex(stage => stage.special === type);
  return index < 0 ? null : index * 3 + 2;
}
