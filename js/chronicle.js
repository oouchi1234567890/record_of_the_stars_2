// 星のきろく2 — ぼくたちだけの地球防衛
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

// 設定画は原寸のまま、幅300で表示した場合の左端・上端・一辺で顔を指定する。
const PILOT_IDS = Object.freeze(["kakeru", "minaho", "sou", "okyou", "yumi", "ayumi", "sora"]);
const CAT_IDS = Object.freeze(["gokuu", "rei", "rin"]);
const FAMILY = {
  kakeru: {
    theme: ["きこえた、もういちど！", "I Hear It Again!"],
    name: ["カケル", "Kakeru"], age: 7, role: ["声を集める子", "The sound collector"], portrait: [26, 22, 78],
    bio: ["気に入った音は、なんでも録音する。夢で聞いた声だけは録れなかった。となりのブランコの子に、勇気を出して声をかけた。", "He records every sound he likes. The one voice he couldn’t record came to him in a dream. He worked up the courage to speak to the girl on the next swing."],
  },
  minaho: {
    theme: ["白いクレヨンの軌道", "White Crayon Orbit"],
    name: ["ミナホ", "Minaho"], age: 6, role: ["白い丸の絵描き", "The girl who drew a white circle"], portrait: [29, 22, 79],
    bio: ["白いクレヨンがいちばん短い。黒い紙に、夢で見た光を何度も描いた。校庭で下を向いていたカケルの隣に座った子。", "Her white crayon is worn to a stub from drawing the light in her dream on black paper. She sat down beside Kakeru in the schoolyard."],
  },
  sou: {
    theme: ["ぴたっ！とターン", "Stop and Turn!"],
    name: ["ソウ", "Sou"], age: 7, role: ["曲がり角の名人", "Cornering ace"], portrait: [29, 22, 80],
    bio: ["ゲームでは、ぐんと速く飛んで、ぴたっと止まるのが得意。曲がるとき、つられて体も傾く。", "In the game, he can fly at full speed and stop on a dime. He still leans into every turn."],
  },
  okyou: {
    theme: ["はちまで跳んだら", "Jump to Eight"],
    name: ["おキョウ", "Okyou"], age: 6, role: ["八つ数える子", "The one who counts to eight"], portrait: [27, 23, 80],
    bio: ["縄跳びの縄に入れない子がいると、隣で拍子をとる。宇宙船の中でも、みんなに聞こえるように膝をたたく。", "When someone is afraid to jump into a skipping rope, she stands beside them and taps the beat. In the ship she drums on her knees for everyone to hear."],
  },
  yumi: {
    theme: ["すきまをぬけて！", "Through the Gap!"],
    name: ["ユミ", "Yumi"], age: 7, role: ["すきまを飛ぶ子", "Gap finder"], portrait: [18, 22, 80],
    bio: ["追いかけっこが大好き。向こうから何か来たら、その横の、何も来ていないところを見る。", "She loves playing tag. When something rushes toward her, she looks for the open space beside it."],
  },
  ayumi: {
    theme: ["ビスケットを、はんぶんこ", "Half a Biscuit Each"],
    name: ["アユミ", "Ayumi"], age: 6, role: ["おすそわけの名人", "Always ready to share"], portrait: [18, 22, 123],
    bio: ["休み時間のおやつを、人数ぶんに分けるのが上手。欠けたビスケットも、ちゃんと一枚ぶんに数える。", "She can divide a snack so everyone gets a piece. Even a broken biscuit counts as a whole one."],
  },
  sora: {
    theme: ["青い矢印、赤い帰り道", "Blue Arrows, Red Way Home"],
    name: ["ソラ", "Sora"], age: 7, role: ["星の地図を描く子", "Star mapper"], portrait: [29, 23, 80],
    file: "Gemini_Generated_Image_da18d775f88d6880",
    bio: ["ランドセルの中には、ゲームの道順を描いた地図がある。行きの矢印は青、みんなで帰ってくる道は赤。", "Her schoolbag holds a map she drew of the space game. Blue arrows mark the way out. Red arrows bring everyone home."],
  },
  kakeJ: {
    name: ["幼いカケル", "Young Kakeru"], role: ["エレメントに残った録音", "A recording in the Element"], portrait: [28, 21, 81],
    bio: ["まだ学校に上がる前のカケル。初めて宇宙船のゲームに挑んだ日に録った八秒間が、エレメントに残っている。", "Kakeru before he started school. The Element kept an eight-second recording from the first day he played the spaceship game."],
  },
  gokuu: {
    name: ["ゴクウさん", "Gokuu"], role: ["家の守護神", "Guardian of the house"], portrait: [26, 22, 87],
    bio: ["カケルの家の猫。みんなが「家の守護神」と呼んでいる。玄関ではリンと並び、靴を履く子の足に丸い背中をくっつける。", "Kakeru’s family calls him the guardian of the house. He sits beside Rin and presses his round back against the children’s ankles as they put on their shoes."],
  },
  rei: {
    name: ["レイ", "Rei"], role: ["家族の猫", "Family cat"], portrait: [27, 22, 85],
    bio: ["カケルが宿題をするあいだ、リンと並んで机の端に座る。みんなが床に座ると、二匹でランドセルの間を抜けて膝に乗る。", "Rei sits beside Rin at the edge of the desk during homework. When the children sit on the floor, the two cats slip between the schoolbags and curl up on their laps."],
  },
  rin: {
    name: ["リン", "Rin"], role: ["家族の猫", "Family cat"], portrait: [29, 24, 80],
    bio: ["緑の目と、茶色のしま模様の猫。ゴクウさんとレイの間にすとんと座ると、ふさふさのしっぽが子どもたちの靴にふわりとかかる。", "A brown tabby with green eyes. When Rin settles between Gokuu and Rei, a fluffy tail drapes over the children’s shoes."],
  },
};

// scene は地の文。4番目の値は場面に添える絵で、猫には台詞を持たせない。
const PROLOGUE_CALL = {
  title: ["となりのブランコ", "The next swing"],
  lines: [
    ["element", "ねえ、聞こえる？　目はつぶったままでいいよ。手を、すこしだけ、ひらいてみて。", "Can you hear me? You can keep your eyes closed. Open your hands, just a little."],
    ["kakeru", "……おかしいな。目、つぶってるのに、手の中の白いまるが見える。", "…That’s funny. My eyes are shut, but I can see a ball of white light in my hands."],
    ["element", "わたしは、地球のエレメント。ほかの星の人たちが、わたしをちがう星に移そうとしているよ。", "I’m Earth’s Element. People from another planet are trying to take me away to their world."],
    ["element", "わたしがはなれたら、地球はうまく回れなくなる。どうか、たすけて。", "If I leave, Earth won’t turn the way it should. Please help me."],
    ["kakeru", "お母さん、起きて。地球がこわれちゃう。……ちがうよ。こわい夢を見ただけじゃないんだよ。", "Mom, wake up. Earth’s going to break apart. …No, it was more than a bad dream."],
    ["scene", "朝ごはんの席で、カケルはうつむいた。足もとにゴクウさんとレイが寄り添い、リンがふさふさのしっぽをそっと重ねた。", "At breakfast Kakeru hung his head. Gokuu and Rei nestled against his feet. Rin laid a fluffy tail across his toes.", "cats"],
    ["scene", "家でも、学校でも、カケルは大人に助けを求めた。誰も信じなかった。そのうち、返事さえしてくれなくなった。", "At home and at school, Kakeru asked grown-ups for help. Nobody believed him. Soon they stopped answering him at all.", "kakeru"],
    ["scene", "放課後。ブランコに座って、くつの先で土をけずった。となりにも、同じようにうつむいている子がいた。", "After school he sat on a swing, scraping the dirt with his shoes. The girl on the next swing had her head down too.", "minaho"],
    ["kakeru", "ねえ。……きみも、なんかあったの？", "Hey… did something happen to you too?"],
    ["minaho", "白いまんまるがね、ゆめで、たすけてって。何回お話ししても、大人はだれも……。", "A white ball asked me for help in a dream. I kept telling the grown-ups, but nobody…"],
    ["kakeru", "『わたしをちがう星に』って言った？", "Did it say, ‘Take me away to their world’?"],
    ["minaho", "……なんで、つづき、知ってるの？", "…How do you know the next part?"],
    ["kakeru", "ぼくも聞いたよ。ぼく、きみのこと、しんじるよ。", "I heard it too. I believe you."],
    ["scene", "ミナホが黒い紙に白い丸を描くと、すべり台や鉄棒のそばでうつむいていた五人が顔を上げた。みんな、同じ声を聞いていた。", "Minaho drew a white circle on black paper. Five kids by the slide and the bars looked up from the ground. All of them had heard the same voice.", "minaho"],
    ["sou", "ぼくも先生に言ったよ。『もうその話はおしまい』だって。……じゃあ、ぼくらで行こうよ。", "I told my teacher too. ‘Enough of that,’ he said. …Then let’s go ourselves."],
    ["sora", "見て。白い丸から出た光、宇宙港までつづいてる！", "Look! There’s a line of light coming out of the circle. It goes all the way to the spaceport!"],
    ["scene", "七人が光に手を重ねた。宇宙港で眠っていた防衛船のとびらが、すうっと開いた。", "Seven hands touched the light together. A door slid open on a defense ship sleeping in the spaceport.", "sora"],
    ["yumi", "この船、いつもの宇宙船のゲームとおんなじだ。右のレバーで曲がって、ここのボタンで、ぴゅん！", "This ship is just like our game. You turn with the right stick, then hit this button and… zoom!"],
    ["okyou", "いす、ひとつ、ふたつ……七つある。みんな、乗れるよ。", "One seat, two seats… seven! There’s room for everybody."],
    ["ayumi", "手、つないで乗ろ。……わたし、ひとりだと、ちょっとこわいもん。", "Can we hold hands getting in? …I’m a little scared on my own."],
    ["kakeru", "ぼくもこわいよ。……でも、七人だ。ぼくたちだけの地球防衛、はじめよう！", "I’m scared too. …But there are seven of us. Let’s go defend Earth, just us kids!"],
  ],
};

// 各ステージの最初と最後は必ず届く通信。間の一件は特殊機が記録した中継器の時刻。
const CHRONICLE = [
  {
    title: ["ゲームとちがう音", "A sound outside the game"],
    lines: [
      ["sou", "曲がれた！　ゲームで何回もここにぶつかって、やっと覚えたんだ。", "We made the turn! You know how many times I crashed here in the game before I learned that?"],
      ["sora", "さっきのスイッチで、七つの席のどこからでも操縦できるよ。順番にやろうね。", "That switch lets us fly from any of the seven seats. Let’s take turns."],
    ["yumi", "ね、音を消してるのに、どくどく聞こえる。", "Hey, the sound’s off. Why can I still hear that thumping?"],
      ["ayumi", "……わたしのだ。ユミちゃん、わたしの手、ぎゅってしすぎ。", "…That’s my heart. Yumi, you’re squeezing my hand really hard."],
      ["yumi", "ごめん。……もうちょっとだけ、つないでていい？", "Sorry. …Can I hold on a little longer?"],
    ],
  },
  {
    title: ["小さなお日さま", "A little sun"],
    lines: [
      ["minaho", "地球の中継器、すみっこにお日さまの絵がある。黄色が、はみ出しそう。", "There’s a sun in the corner of the Earth relay screen. The yellow’s almost spilling out."],
      ["sou", "ゲームだと、太陽の光がいっぱいたまったしるしだよ。", "In the game that means it’s full of sunlight."],
      ["sora", "絵のとなりの数字も地図に写そう。ピッて鳴った時刻だ。", "I’ll put those numbers on my map too. That’s when it beeped."],
    ],
  },
  {
    title: ["白い球の声", "The voice in the sphere"],
    lines: [
      ["kakeru", "真ん中の白く光る球だ。ほら、手のひらが、夢のときみたいにあったかい。", "That glowing white sphere in the middle! My hands feel warm, just like in the dream."],
      ["element", "聞こえた。七人とも、来てくれたんだね。", "I can hear you. All seven of you came."],
      ["sora", "地球が回るの、自転っていうんだよね。エレメントを取られたら、どうなるの？", "Earth turning around is called its spin, right? What happens if they take you?"],
      ["element", "自転がだんだん乱れて、しまいには地球が崩壊する。海も、きみたちの学校も、ばらばらになってしまう。", "Earth’s spin will grow unsteady. In the end the planet will break apart. The sea, your school, everything."],
    ],
  },
  {
    title: ["そっちの子、聞こえる？", "Can you hear us over there?"],
    lines: [
      ["okyou", "しっ。月のうしろで、だれかが何回も『もしもし』って。", "Shh. Someone behind the Moon keeps saying hello."],
      ["voice", "もしもし。わたし、リラのセナ。うちの星から出た船、そっちにいる？", "Hello? I’m Sena from Lyra. Can you see the ship our planet sent?"],
      ["yumi", "いるよ！　白い球に、光のひもをくっつけてる。早くはずして！", "Yes! It’s got a rope of light around our white sphere. Take it off!"],
      ["voice", "でも、あれがないと、お水が……。", "But without it, our water…"],
    ],
  },
  {
    title: ["どんな形でも", "Any shape will fit"],
    lines: [
      ["ayumi", "あの船のおなか、さっきまでまんまるだったのに、しかくくなった。", "The hole under that ship was round a second ago. Now it’s square."],
      ["minaho", "ねんどみたい。どんな形のものでも入るんだね。", "Like modeling clay. It can fit any shape."],
      ["sora", "月の中継器もピッて鳴った。ここの時刻は、青で書いとくね。", "The Moon relay beeped too. I’ll mark its time in blue."],
    ],
  },
  {
    title: ["どうして地球のを？", "Why take ours?"],
    lines: [
      ["voice", "海の水を飲める水にする工場が止まったの。動かす力がいるから、みんなで回収船を出したんだ。", "Our plant that makes seawater safe to drink stopped. We sent the ship to find power to start it again."],
      ["kakeru", "どうして、地球のエレメントじゃなきゃだめなの？", "Why does it have to be Earth’s Element?"],
      ["voice", "どの星のエレメントでも、ほかのエネルギー体でもいいよ。いちばん近くに見つかったのが、地球のだったの。", "Any planet’s Element or any other energy source would work. Yours was the closest one the ship found."],
      ["minaho", "あれを取ったら、地球がこわれるんだよ。……おねがい。わたしたちの話、聞いて。", "If you take it, Earth will break apart. …Please. Please listen to us."],
      ["voice", "……聞いてるよ。今、船に『もどれ』って送ったよ。", "…I’m listening. I just told the ship to come back."],
    ],
  },
  {
    title: ["地図の赤い線", "The red line on the map"],
    lines: [
      ["voice", "船、自動で集めるところまで進んじゃった。もう、こっちから止められないよ。", "The ship already switched to automatic collection. I can’t stop it from here."],
      ["sora", "あの光のひも、火星を通ってる。ゲームで見つけた近道が使えるかも。", "That rope of light runs past Mars. Maybe we can take the shortcut I found in the game."],
      ["ayumi", "ねえ、赤い線は？　こんなとこ、通ってないよ。", "What’s this red line? We haven’t been that way."],
      ["sora", "帰り道。行きの道だけだと、わたし、こわくって。", "Our way home. I get scared if I only draw the way out."],
    ],
  },
  {
    title: ["赤い砂の下", "Under the red sand"],
    lines: [
      ["sou", "火星の中継器、砂だらけ。光をためるところ、からっぽかな。", "The Mars relay’s covered in sand. I bet there’s no sunlight left inside."],
      ["yumi", "見えた！　砂が動いたとこ、黄色でいっぱい。", "Look where the sand moved! It’s full of yellow."],
      ["okyou", "ピッ。……いまの音のところで、止めて。時刻が読めるよ。", "Beep! …Pause it right on the sound. Now I can read the time."],
    ],
  },
  {
    title: ["どっちがほんもの？", "Which one is real?"],
    lines: [
      ["minaho", "火星にも白い球がある。ねえ、ふたついるの？", "There’s a white sphere on Mars too. Are there two of you?"],
      ["element", "わたしは地球にいるよ。遠くの防衛コアに映るのは、わたしの姿。あの光のひもで、ここから引っぱられてる。", "I’m by Earth. You see my reflection in the other defense cores. The ship is pulling me along that light."],
      ["sora", "ひもの根もと、地図のはしっこだ。『星の記憶庫』って書いてある。", "The line starts right at the edge of my map. It says ‘Stellar Archive.’"],
      ["yumi", "じゃあ、そこまで飛んで、ほどこう。ソウ、あの曲がり方、もういっかい！", "Then let’s fly there and untie it. Sou, do that turn again!"],
    ],
  },
  {
    title: ["青いなべ", "The blue pot"],
    lines: [
      ["voice", "港には、おなべがずらっと並んでる。おうちに一つ。取っ手が片っぽない、青いのが、うちのだよ。", "There’s a line of pots at the harbor. One per family. Ours is the blue one with a handle missing."],
      ["ayumi", "……セナちゃんも、お水、待ってるの？", "…Sena, are you waiting for water too?"],
      ["voice", "うん。でも、もう船を帰して。地球がこわれるのは、いやだよ。", "Yes. But send the ship back. I don’t want Earth to break."],
      ["ayumi", "空っぽで帰すの、いやだなあ。なにか、半分こにできないかな。", "I don’t want to send it back empty. Isn’t there something we could share?"],
    ],
  },
  {
    title: ["夜のぶん", "Enough for the night"],
    lines: [
      ["minaho", "木星のお日さまの絵、黄色の中に、ちっちゃい三日月が描いてある。", "There’s a tiny crescent moon inside the yellow sun on the Jupiter relay."],
      ["sou", "ゲームでそこより下まで使うと、夜に電気が消えちゃうんだ。", "In the game, if you use the power below that mark, the lights go out at night."],
      ["ayumi", "じゃあ、三日月の上だけ、ちょうだい。時刻もいっしょにね。", "Then let’s take just what’s above the moon. And the time too, please."],
    ],
  },
  {
    title: ["ビスケットをわけるとき", "How to share a biscuit"],
    lines: [
      ["ayumi", "ビスケット、一人が一枚あげたら、その子のがなくなっちゃう。でも、みんなが、はしっこをちょっとずつなら？", "If one of us gives away a biscuit, they won’t have one. What if everybody breaks off a little piece?"],
      ["minaho", "それだ！　六つの中継器にたまってる太陽の光、あまったぶんを少しずつ！", "That’s it! The six relays store sunlight. We could take a little spare light from each one!"],
      ["voice", "船のおなかで一つのエネルギー体にできるよ。水門が一度開けば、あとは海の力で電気がつくれる。", "The ship can pack it into one energy cell. Once we open the gate, our own tides can make electricity."],
      ["kakeru", "じゃあ、地球のは、ここにいられるんだね。", "Then our Element gets to stay right here."],
    ],
  },
  {
    title: ["なわに入るとき", "When to jump in"],
    lines: [
      ["voice", "船のふたが開くのは、一回に八秒だけ。六つの光が、そのあいだに入らないといけないの。", "The hatch only opens for eight seconds at a time. All six lights have to arrive while it’s open."],
      ["yumi", "いっしょに出たら、遠い子は間に合わないよ。", "If they start together, the faraway ones will be late."],
      ["okyou", "なわとびとおんなじ！　遠くの子から『いまだよ』って、ひとりずつ呼ぶんだよ。", "Just like jump rope! You call ‘Now!’ for each kid, starting with the one farthest away."],
      ["sou", "特殊機のきろくに、ピッて音が届いた時刻があるよ。どのくらい遅れるか、わかる！", "The special drones logged when the beep reached each relay. That tells us how late each one is!"],
    ],
  },
  {
    title: ["ふたつのピッ", "Two beeps"],
    lines: [
      ["okyou", "土星の音、聞いて。地球のピッ。……土星のピッ。", "Listen. Here’s the beep from Earth. …And there’s Saturn’s."],
      ["yumi", "そんなに待つの？　わたし、さっきので三回なわに引っかかってるよ。", "That long? I’d have tripped over the rope three times by now."],
      ["okyou", "だいじょうぶ。入れるまで、となりで数えるから。", "It’s okay. I’ll stay beside you and count till you’re in."],
    ],
  },
  {
    title: ["わたし、聞いてるよ", "I’m listening"],
    lines: [
      ["minaho", "あの日、大人に何べん言っても、わたしがしゃべりだすと、みんな向こうを向いたの。", "That day I tried to tell the grown-ups over and over. As soon as I started talking, they’d look away."],
      ["minaho", "だから、さっきセナちゃんが『聞いてるよ』って言ってくれて、うれしかった。", "So when you said ‘I’m listening,’ Sena, I was really happy."],
      ["voice", "わたしも、青いなべの話、さいごまで聞いてくれてうれしかった。……先に地球のひもを切ってね。", "I was happy you let me finish telling you about my blue pot. …Cut Earth’s rope first, okay?"],
      ["sora", "うん。光を送る道は、地図に残しとく。", "We will. I’ll keep the path for sending you light on my map."],
    ],
  },
  {
    title: ["七つの席", "Seven seats"],
    lines: [
      ["sora", "星の記憶庫についたよ。光のひも、あの大きな輪っかから出てる！", "We made it to the Stellar Archive. The rope of light comes out of that big ring!"],
      ["yumi", "輪っかがひらくよ。右のすきま、見えた！", "The ring’s opening. I can see a gap on the right!"],
      ["sou", "左は八秒前のぼくらにまかせよう。ゲームで練習したよね。せーの、ECHO！", "Leave the left side to us from eight seconds ago. We practiced this in the game. Ready… ECHO!"],
      ["kakeru", "エレメント、もうちょっとだよ。ぼくらの声、聞こえてる？", "Almost there, Element. Can you hear us?"],
    ],
  },
  {
    title: ["もうひとつの音", "One more sound"],
    lines: [
      ["sora", "記憶庫にピッて音が届いた時刻、ここだ。……あれ、このあとに、だれかの声が入ってる。", "Here’s when the beep reached the Archive. …Wait. Somebody’s talking right after it."],
      ["element", "ずっと前に、きみが初めてゲームで飛ぼうとした日の声だよ。八秒だけ、わたしの中に残ってる。", "It’s your voice from the very first day you tried to fly in the game. I kept eight seconds of it."],
      ["kakeru", "ぼく？　やだなあ。あの日、いっぺんも飛べなくて、泣いたんだよ。", "Me? Oh no. I couldn’t even get off the ground that day. I cried."],
    ],
  },
  {
    title: ["聞こえてるよ", "I hear you"],
    lines: [
      ["kakeJ", "もしもし。……だれか、きこえてる？　ぼく、ひとりじゃ、とべないよ。", "Hello? …Can anybody hear me? I can’t fly all by myself."],
      ["kakeru", "小さいころの、ぼくの声だ。エレメント、きみが聞いててくれたの？", "That’s me when I was little. Element, were you listening back then?"],
      ["element", "うん。あのときも、いまも。……あっ、ひもが、とけた。地球がちゃんと回ってる！", "Yes. Then and now. …Oh! The rope came loose. Earth’s turning just right again!"],
      ["minaho", "ね、小さいカケルくんにも、おへんじしようよ。七人いっしょに。", "Let’s answer little Kakeru too. All seven of us together."],
    ],
  },
];

function speakerName(id) {
  if (id === "scene" || id === "voice" || id === "element") return I18n.t("book." + id);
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
