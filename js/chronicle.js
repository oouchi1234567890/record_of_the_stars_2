// 星のきろく2 — 地球と惑星リラをつなぐ通信、六つの中継器の記録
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
    bio: ["家族が「家の守護神」と呼ぶ猫。玄関では荘介じいさんの足もとに、台所では京子おばあちゃんの椅子の下に丸くなる。", "The family calls this cat the guardian of the house. Gokuu curls up at Sousuke’s feet in the hallway or under Kyoko’s chair in the kitchen."],
  },
  rei: {
    name: ["レイ", "Rei"], role: ["家族の猫", "Family cat"],
    portrait: [27, 22, 85],
    bio: ["カケルが宿題をするあいだ、机の端で前足をそろえて座っている。夜はゴクウさんと一緒に家族のそばで眠る。", "Rei sits with both paws together at the edge of Kakeru’s desk while he does his homework. At night, the two cats sleep beside the family."],
  },
  kakeJ: {
    name: ["幼いカケル", "Young Kakeru"], role: ["エレメントに残った録音", "A recording in the Element"],
    portrait: [28, 21, 81],
    bio: ["幼い頃、朝日が柱の傷を通るたびに八秒だけ録音した。地球のエレメントに、ラジオの時報と小さな声が今も残っている。", "As a little boy, Kakeru recorded eight seconds whenever sunlight crossed a mark on the kitchen post. The radio chime and his small voice are still stored in Earth’s Element."],
  },
};

const PROLOGUE_CALL = {
  title: ["二度来た朝", "The morning that came twice"],
  lines: [
    ["kake", "お父さん、朝日が柱の傷を通り過ぎたのに、また戻ってきたよ。ほら、二度目だ。", "Dad, the sunlight went past the scratch on the post. Now it’s coming back. Look, that’s twice!"],
    ["miho", "カケルの背を測った傷ね。……シン、そっちから地球はどう見える？", "That’s where we marked your height. Shin… what does Earth look like from up there?"],
    ["shin", "白い球が軌道を外れかけてる。オペレーター、回収船と球の間に入ってくれ！", "The white sphere is slipping out of orbit. Operator, get between it and that collection ship!"],
    ["scene", "窓辺のカケルの足に、ゴクウさんとレイがぴたりと身を寄せた。", "By the window, Gokuu and Rei pressed close against Kakeru’s ankles.", "both"],
  ],
};

// 各航路で必ず届く通信の間に、特殊機から回収できる記録を一つずつ挟む。
// scene の4項目目は地の文に添える写真。猫を話者にはしない。
const CHRONICLE = [
  {
    title: ["柱の傷", "The mark on the post"],
    lines: [
      ["kake", "おじいちゃんのラジオ、時報は一度しか鳴らなかったよ。朝日だけが戻ったんだ。", "Grandpa’s radio only played the time signal once. It was just the sunlight that went back."],
      ["sousuke", "時計のほうが遅れたと思ってな。裏ぶたまで開けちまったよ。", "I thought the clock was running slow. I’d already taken the back off."],
      ["shin", "カケル、その時刻を教えて。回収船がエレメントを引いた瞬間と、ぴったり重なる。", "Kakeru, tell me the time. I think it’s exactly when the ship first pulled on the Element."],
    ],
  },
  {
    title: ["消えない豆電球", "The little lamp"],
    lines: [
      ["sousuke", "こりゃ、わしが若い頃に整備した地球の中継器だ。隅の豆電球、まだ点いとる。", "That’s the Earth relay I used to service as a young man. The little lamp in the corner is still on."],
      ["kake", "横に字があるよ。『予備電源、満充電』。おじいちゃんの字だ。", "There’s a label. ‘Reserve power. Fully charged.’ Grandpa, that’s your handwriting."],
      ["sousuke", "貯めといた太陽の光が、まだ残っとるんじゃ。横に出てる時刻も写しといてくれ。", "That lamp means it’s been storing spare solar power. Copy down the time beside it too."],
    ],
  },
  {
    title: ["白い球の重み", "What the sphere holds"],
    lines: [
      ["shin", "地球の自転を支えているのは、あの白い光の球、エレメントなんだ。", "That glowing white sphere is Earth’s Element. It keeps our planet spinning steadily."],
      ["kake", "あれを持っていかれたら、朝が来なくなるの？", "If they take it, will the sun stop coming up?"],
      ["shin", "回り方が乱れて、最後には地球そのものが崩壊する。だから、どうしても渡せない。", "Earth’s rotation would go out of control. Eventually the whole planet would break apart. We have to keep it here."],
      ["miho", "月の裏側から通信が来てるわ。今度は人の声よ。", "There’s a transmission from the far side of the Moon. This time it’s a person."],
    ],
  },
  {
    title: ["海の向こうの送電所", "The power station by the sea"],
    lines: [
      ["voice", "こちら、惑星リラの送電所。担当のセナです。地球のエレメントを取りに、私たちが船を出しました。", "This is Sena at the power station on Lyra. We sent the ship to collect Earth’s Element."],
      ["kake", "後ろで、じゃぶじゃぶって聞こえる。そっちにも海があるの？", "I hear water splashing behind you. Do you have a sea too?"],
      ["voice", "ええ。海水を飲み水に変える工場が、今朝から止まっています。動かす電力がもうありません。", "Yes. This morning our plant stopped turning seawater into drinking water. We’ve run out of power to keep it going."],
    ],
  },
  {
    title: ["受け口の絵", "A sketch of the intake"],
    lines: [
      ["miho", "月で拾った回収船の図面、受け口が不思議な形ね。丸くも、細長くもなる。", "Look at the ship plans we found near the Moon. Its intake can open into a circle or a long slit."],
      ["shin", "どんな形のエネルギー体も載せられる造りだ。図面の端に、月の中継器が信号を受けた時刻も残ってる。", "It can carry energy in any form. The drawing also shows when the lunar relay received the signal."],
    ],
  },
  {
    title: ["どうして地球を", "Why Earth?"],
    lines: [
      ["kake", "水を作るのに、どうして地球の球がいるの？", "Why do you need our sphere to make water?"],
      ["voice", "私たちの設備は、どの星のエレメントでも、ほかのエネルギー体でも動きます。いちばん近くで見つけたのが、地球の球でした。", "Our machines can use any planet’s Element, or any other energy source. Your sphere was the nearest one we could see."],
      ["shin", "あの球は地球とつながってる。外したら、ここに暮らすみんなが星ごと失われる。", "That sphere is bound to Earth. Take it away and our planet will break apart with everyone on it."],
      ["voice", "……待ってください。いま、船に引き返すよう伝えます。", "…Wait. I’ll tell the ship to turn back."],
    ],
  },
  {
    title: ["届かない停止命令", "The order that came too late"],
    lines: [
      ["voice", "三度送りました。船はもう自動回収に入っています。こちらから止められる時間を過ぎてしまった。", "I’ve sent the order three times. The ship is already collecting on its own. We missed the cutoff for calling it back."],
      ["shin", "船が地球の球を引くたび、火星の中継器が光る。どこを通って力が届くか、追えるぞ。", "Every time the ship pulls on the sphere, the Mars relay lights up. That gives us a path to follow."],
      ["scene", "受信機の前で、レイが京子の膝に上がった。京子の手がゆっくり背中をなでた。", "Rei climbed into Kyoko’s lap beside the receiver. She slowly stroked the cat’s back.", "rei"],
    ],
  },
  {
    title: ["赤い砂の下", "Under the red dust"],
    lines: [
      ["sousuke", "火星の集光板は砂だらけだ。ところが、こいつも満充電。いつから使っとらんのかね。", "The solar panels on Mars are buried in dust. Yet the reserve is full here too. How long has it been sitting idle?"],
      ["kyoko", "日付なら読めますよ。カケルが初めて自分の背丈を柱に刻んだ年だわ。", "I can read the date. It’s the year Kakeru first marked his own height on the kitchen post."],
      ["kake", "火星の時刻は僕が書くよ。日付の横の、小さな数字だね。", "I’ll write down the time for Mars. It’s the little numbers next to the date, right?"],
    ],
  },
  {
    title: ["そこにあるのは光", "The light at the center"],
    lines: [
      ["kake", "お父さん、火星の画面にも白い球があるよ。地球のは、ちゃんとそこにある？", "Dad, I see the white sphere on the Mars screen too. Is ours still there?"],
      ["shin", "あるよ。遠くの防衛コアに見えるのは、地球のエレメントの像だ。回収船はこの回線を通して本物を引き寄せてる。", "Yes. The remote defense cores show an image of Earth’s Element. The ship is pulling on the real one through that link."],
      ["voice", "回線の起点は、太陽系の外れにある『星の記憶庫』です。あそこでなら切れます。私が案内します。", "The link begins at the Stellar Archive on the edge of your solar system. You can cut it there. I’ll guide you."],
    ],
  },
  {
    title: ["水を待つ列", "Waiting for water"],
    lines: [
      ["voice", "港では、家ごとに鍋を一つずつ並べています。うちのは、取っ手が片方ない青い鍋です。", "There’s a row of pots at the harbor, one per household. Ours is the blue one with a handle missing."],
      ["kake", "……僕、さっきまで、船を追い返せばそれでいいって思ってた。", "…Until just now, all I wanted was to send your ship away."],
      ["miho", "あの船、帰りに何か積んでいけないかしら。地球から離してもいいものを。", "Maybe it could take something back with it. Something we can spare."],
      ["scene", "ゴクウさんがミホの椅子に上がり、脇腹に丸い背中を寄せた。", "Gokuu climbed onto Miho’s chair and nestled against her side.", "gokuu"],
    ],
  },
  {
    title: ["夜のあいだも", "Through the night"],
    lines: [
      ["shin", "木星の陰に入っても中継器は動いてる。昼のうちに貯めた光を少しずつ使うんだ。", "The relay keeps running in Jupiter’s shadow. It draws a little at a time from the sunlight it stored during the day."],
      ["sousuke", "ここに二本、目盛りがあるじゃろ。夜を越すのに要る分は下の線までだ。", "See those two marks? Everything below the lower one keeps it going through the night."],
      ["kake", "上の線まで、こんなに余ってる。木星の時刻も書いておこう。", "Look how much is left above it. I’ll write down Jupiter’s time too."],
    ],
  },
  {
    title: ["空の船倉", "An empty hold"],
    lines: [
      ["voice", "船倉の中に、空の容器があります。そこへ電力を送れば、運べるエネルギー体に固められます。", "There’s an empty vessel in the hold. Feed it power and it can form a stable energy source for the trip home."],
      ["sousuke", "六つの中継器には太陽の光が貯めてある。余りを持ち寄れば、あの工場を回せんかね。", "The six relays store sunlight. Could their spare power run that water plant of yours?"],
      ["voice", "水門を開くポンプを一度回せたら、潮力発電を再開できます。あとはリラの海でまかなえます。", "We just need to power the pump that opens the floodgate. Once the tidal generators restart, our sea can take it from there."],
    ],
  },
  {
    title: ["八秒のすきま", "An eight-second window"],
    lines: [
      ["shin", "船倉の受電口が一度に開くのは、八秒間。その間に六か所の電力が船倉に届けばいい。", "The intake opens for eight seconds at a time. We need the power from all six relays to reach the hold in that window."],
      ["kake", "同時に送ったら、遠くの分だけ遅れちゃうね。", "If we send it all at once, the power from farther away will get there late."],
      ["kyoko", "ほら、運動会のかけっこみたいに、出発する場所ごとに合図を変えたら？", "What if we give each runner a different starting signal, like a staggered race at school?"],
      ["shin", "そうか。特殊機は時報が届いた時刻を記録してる。時報とのずれを測ればいいんだ。", "That’s it. The special drones logged when each relay heard the chime. We can measure the delay on every link."],
    ],
  },
  {
    title: ["輪の影を通るとき", "Crossing the rings"],
    lines: [
      ["miho", "土星の環の影が集光板を横切る映像よ。地球の時報と、土星で受けた音を重ねてみるわ。", "Watch the shadow cross the solar panel. I’ll play Earth’s time signal alongside the one recorded at Saturn."],
      ["kyoko", "カチッ。……カチッ。二つ目の音が、ずいぶん遅いわねえ。", "Click… click. The second one comes quite a bit later."],
      ["kake", "その差が土星のぶんだ。おばあちゃん、もう一度だけ巻き戻して。", "That gap is Saturn’s delay. Grandma, can you rewind it one more time?"],
    ],
  },
  {
    title: ["先に切って", "Cut the line first"],
    lines: [
      ["voice", "私たちが出した船です。送電の準備が間に合わなくても、先に地球を放してください。", "We’re the ones who sent that ship. Even if the power isn’t ready, please free Earth first."],
      ["shin", "約束する。引き寄せる回線を切っても、船倉につながる受電口は開けておくよ。", "I promise. We’ll cut the tow line and keep the intake to the hold open."],
      ["scene", "カケルが床に座った。右の膝にゴクウさんが、左の膝にレイが顎をのせた。", "Kakeru sat down on the floor. Gokuu rested his chin on Kakeru’s right knee and Rei rested her chin on his left.", "both"],
    ],
  },
  {
    title: ["最後の中継器", "The last relay"],
    lines: [
      ["shin", "星の記憶庫に着いた。最後の防衛コアが破られたら、地球の球が船倉へ引き込まれる。", "We’ve reached the Stellar Archive. If the last defense core falls, Earth’s sphere will be pulled into the hold."],
      ["miho", "柱の光が、また少し戻った。カケル、ここから一緒に見ていよう。", "The sunlight on the post just slipped back again. Kakeru, come sit here and watch with me."],
      ["kake", "オペレーター、僕が合図するよ。八秒前の自分を、もう一度呼んで！", "Operator, I’ll give the signal. Bring back the you from eight seconds ago!"],
    ],
  },
  {
    title: ["六つ目の時刻", "The sixth time stamp"],
    lines: [
      ["sousuke", "記憶庫に時報が届いた時刻が残っとった。ほれ、ちょうど八秒ぶんの録音もあるぞ。", "Here’s when the Archive heard the chime. Look, there’s an eight-second recording with it."],
      ["kyoko", "この音、覚えてるわ。小さいカケルが、毎朝この音のあとに録音を始めてた。", "I know that chime. Little Kakeru used to wait for it every morning before he started recording."],
      ["shin", "エレメントに残ったあの日の八秒を、基準に使えるぞ。", "We can use those eight seconds stored in the Element as our reference."],
    ],
  },
  {
    title: ["朝のきろく", "A record of morning"],
    lines: [
      ["kakeJ", "きょうの、あさのきろく。……おひさまが、ぼくのせのとこまで、きました。", "My morning record for today… The sun just reached the mark that’s as tall as me."],
      ["kyoko", "あの日、背伸びしてつけた傷ね。録音の最後に、私が笑っちゃったところまで残ってる。", "You stood on tiptoe to make that mark. You can even hear me laughing at the end of the recording."],
      ["shin", "オペレーター、切り離しを確認。地球のエレメントは、元の軌道に戻ったよ。", "Operator, the tow line is severed. Earth’s Element is back in its orbit."],
      ["kake", "柱の光、今度はちゃんと通り過ぎた。もう、戻ってこないよ。", "The sunlight went past the mark this time. It’s still moving forward."],
    ],
  },
];

function speakerName(id) {
  if (id === "scene" || id === "voice") return I18n.t("book." + id);
  return translated(FAMILY[id].name);
}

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
