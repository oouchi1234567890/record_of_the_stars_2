// 星のきろく2 — ぼくたちだけの地球防衛
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

// 設定画は原寸のまま、幅300で表示した場合の左端・上端・一辺で顔を指定する。
const PILOT_IDS = Object.freeze(["kakeru", "minaho", "sou", "okyou", "yumi", "ayumi", "sora"]);
const CAT_IDS = Object.freeze(["gokuu", "rei", "rin"]);
const FAMILY = {
  kakeru: {
    theme: ["きこえた、もういちど！", "I Hear It Again!", "Je l’entends encore !", "¡La oigo otra vez!"],
    name: ["カケル", "Kakeru", "Kakeru", "Kakeru"], age: 7, role: ["声を集める子", "The sound collector", "Le collectionneur de sons", "El coleccionista de sonidos"], portrait: [26, 22, 78],
    bio: ["気に入った音は、なんでも録音する。夢で聞いた声だけは録れなかった。となりのブランコの子に、勇気を出して声をかけた。", "He records every sound he likes. The one voice he couldn’t record came to him in a dream. He worked up the courage to speak to the girl on the next swing.", "Il enregistre tous les sons qu’il aime. Seule la voix qu’il a entendue en rêve lui a échappé. Il a pris son courage à deux mains pour parler à la fille sur la balançoire d’à côté.", "Graba todos los sonidos que le gustan. La única voz que no pudo grabar fue la que oyó en sueños. Se armó de valor para hablarle a la niña del columpio de al lado."],
  },
  minaho: {
    theme: ["白いクレヨンの軌道", "White Crayon Orbit", "Une orbite au crayon blanc", "Órbita de crayón blanco"],
    name: ["ミナホ", "Minaho", "Minaho", "Minaho"], age: 6, role: ["白い丸の絵描き", "The girl who drew a white circle", "La fille au rond blanc", "La niña del círculo blanco"], portrait: [29, 22, 79],
    bio: ["白いクレヨンがいちばん短い。黒い紙に、夢で見た光を何度も描いた。校庭で下を向いていたカケルの隣に座った子。", "Her white crayon is worn to a stub from drawing the light in her dream on black paper. She sat down beside Kakeru in the schoolyard.", "À force de dessiner la lumière de son rêve sur du papier noir, elle a usé son crayon blanc jusqu’au bout. Dans la cour, elle s’est assise à côté de Kakeru.", "De tanto dibujar en papel negro la luz que vio en sueños, apenas le queda un trocito de crayón blanco. Fue ella quien se sentó junto a Kakeru en el patio de la escuela."],
  },
  sou: {
    theme: ["ぴたっ！とターン", "Stop and Turn!", "Stop et virage !", "¡Frena y gira!"],
    name: ["ソウ", "Sou", "Sou", "Sou"], age: 7, role: ["曲がり角の名人", "Cornering ace", "L’as des virages", "As de las curvas"], portrait: [29, 22, 80],
    bio: ["ゲームでは、ぐんと速く飛んで、ぴたっと止まるのが得意。曲がるとき、つられて体も傾く。", "In the game, he can fly at full speed and stop on a dime. He still leans into every turn.", "Dans le jeu, il sait passer de la pleine vitesse à l’arrêt en un clin d’œil. À chaque virage, il se penche sans même s’en rendre compte.", "En el juego puede volar a toda velocidad y frenar en seco. En cada curva, sin darse cuenta, inclina el cuerpo."],
  },
  okyou: {
    theme: ["はちまで跳んだら", "Jump to Eight", "Huit petits sauts", "Ocho saltos"],
    name: ["おキョウ", "Okyou", "Okyou", "Okyou"], age: 6, role: ["八つ数える子", "The one who counts to eight", "Celle qui compte jusqu’à huit", "La que cuenta hasta ocho"], portrait: [27, 23, 80],
    bio: ["縄跳びの縄に入れない子がいると、隣で拍子をとる。宇宙船の中でも、みんなに聞こえるように膝をたたく。", "When someone is afraid to jump into a skipping rope, she stands beside them and taps the beat. In the ship she drums on her knees for everyone to hear.", "Quand un enfant n’ose pas se lancer à la corde à sauter, elle se met à côté de lui et bat la mesure. Dans le vaisseau, elle tape sur ses genoux pour que tout le monde l’entende.", "Si a alguien le da miedo entrar a saltar la cuerda, se pone a su lado y le marca el ritmo. En la nave lo marca sobre sus rodillas para que todos lo oigan."],
  },
  yumi: {
    theme: ["すきまをぬけて！", "Through the Gap!", "Vite, par ici !", "¡Por el hueco!"],
    name: ["ユミ", "Yumi", "Yumi", "Yumi"], age: 7, role: ["すきまを飛ぶ子", "Gap finder", "L’as de l’esquive", "La que encuentra un hueco"], portrait: [18, 22, 80],
    bio: ["追いかけっこが大好き。向こうから何か来たら、その横の、何も来ていないところを見る。", "She loves playing tag. When something rushes toward her, she looks for the open space beside it.", "Elle adore jouer à chat. Quand quelque chose lui fonce dessus, elle repère tout de suite le petit espace libre à côté.", "Le encanta jugar a las atrapadas. Cuando algo se le viene encima, enseguida busca un hueco por donde pasar."],
  },
  ayumi: {
    theme: ["ビスケットを、はんぶんこ", "Half a Biscuit Each", "Un demi-biscuit chacun", "Media galleta para cada uno"],
    name: ["アユミ", "Ayumi", "Ayumi", "Ayumi"], age: 6, role: ["おすそわけの名人", "Always ready to share", "Toujours prête à partager", "Siempre dispuesta a compartir"], portrait: [18, 22, 123],
    bio: ["休み時間のおやつを、人数ぶんに分けるのが上手。欠けたビスケットも、ちゃんと一枚ぶんに数える。", "She can divide a snack so everyone gets a piece. Even a broken biscuit counts as a whole one.", "À la récré, elle sait partager le goûter pour que chacun ait sa part. Même un biscuit cassé compte pour un biscuit entier.", "Sabe repartir la merienda para que todos reciban un pedacito. Hasta las galletas rotas las cuenta como enteras."],
  },
  sora: {
    theme: ["青い矢印、赤い帰り道", "Blue Arrows, Red Way Home", "Flèches bleues à l’aller, rouges au retour", "Flechas azules, regreso en rojo"],
    name: ["ソラ", "Sora", "Sora", "Sora"], age: 7, role: ["星の地図を描く子", "Star mapper", "La cartographe des étoiles", "Dibujante de mapas estelares"], portrait: [29, 23, 80],
    file: "Gemini_Generated_Image_da18d775f88d6880",
    bio: ["ランドセルの中には、ゲームの道順を描いた地図がある。行きの矢印は青、みんなで帰ってくる道は赤。", "Her schoolbag holds a map she drew of the space game. Blue arrows mark the way out. Red arrows bring everyone home.", "Dans son cartable, elle garde la carte du jeu spatial qu’elle a dessinée. Les flèches bleues indiquent le chemin à l’aller. Les rouges ramènent tout le monde à la maison.", "En la mochila lleva un mapa que dibujó del juego de naves. Las flechas azules marcan el camino de ida. Las rojas los guían a todos de vuelta a casa."],
  },
  kakeJ: {
    name: ["幼いカケル", "Young Kakeru", "Le petit Kakeru", "Kakeru de pequeño"], role: ["エレメントに残った録音", "A recording in the Element", "Une voix gardée par l’Élément", "Una grabación en el Elemento"], portrait: [28, 21, 81],
    bio: ["まだ学校に上がる前のカケル。初めて宇宙船のゲームに挑んだ日に録った八秒間が、エレメントに残っている。", "Kakeru before he started school. The Element kept an eight-second recording from the first day he played the spaceship game.", "Kakeru avant son entrée au CP. L’Élément a gardé huit secondes de sa voix, enregistrées le jour où il a essayé le jeu de vaisseaux spatiaux pour la première fois.", "Kakeru antes de empezar la escuela. El Elemento guardó una grabación de ocho segundos del primer día que Kakeru jugó al juego de las naves."],
  },
  gokuu: {
    name: ["ゴクウさん", "Gokuu", "Gokuu", "Gokuu"], role: ["家の守護神", "Guardian of the house", "Le gardien de la maison", "Guardián de la casa"], portrait: [26, 22, 87],
    bio: ["カケルの家の猫。みんなが「家の守護神」と呼んでいる。玄関ではリンと並び、靴を履く子の足に丸い背中をくっつける。", "Kakeru’s family calls him the guardian of the house. He sits beside Rin and presses his round back against the children’s ankles as they put on their shoes.", "Chez Kakeru, on l’appelle le gardien de la maison. Assis près de Rin, il presse son dos tout rond contre les chevilles des enfants quand ils mettent leurs chaussures.", "La familia de Kakeru lo llama el guardián de la casa. Se sienta junto a Rin y apoya el lomo redondo en los tobillos de los niños mientras se ponen los zapatos."],
  },
  rei: {
    name: ["レイ", "Rei", "Rei", "Rei"], role: ["家族の猫", "Family cat", "Chat de la famille", "Gato de la familia"], portrait: [27, 22, 85],
    bio: ["カケルが宿題をするあいだ、リンと並んで机の端に座る。みんなが床に座ると、二匹でランドセルの間を抜けて膝に乗る。", "Rei sits beside Rin at the edge of the desk during homework. When the children sit on the floor, the two cats slip between the schoolbags and curl up on their laps.", "À l’heure des devoirs, Rei s’installe au bord du bureau avec Rin. Quand les enfants s’assoient par terre, les deux chats se faufilent entre les cartables et se roulent en boule sur leurs genoux.", "Cuando Kakeru hace la tarea, Rei se sienta junto a Rin al borde del escritorio. Si los niños se sientan en el suelo, los dos gatos se cuelan entre las mochilas y se acurrucan en sus regazos."],
  },
  rin: {
    name: ["リン", "Rin", "Rin", "Rin"], role: ["家族の猫", "Family cat", "Chat de la famille", "Gato de la familia"], portrait: [29, 24, 80],
    bio: ["緑の目と、茶色のしま模様の猫。ゴクウさんとレイの間にすとんと座ると、ふさふさのしっぽが子どもたちの靴にふわりとかかる。", "A brown tabby with green eyes. When Rin settles between Gokuu and Rei, a fluffy tail drapes over the children’s shoes.", "Un chat tigré brun aux yeux verts. Quand Rin se glisse entre Gokuu et Rei, sa queue touffue retombe tout doucement sur les chaussures des enfants.", "Tiene ojos verdes y pelaje marrón a rayas. Cuando Rin se acomoda entre Gokuu y Rei, su cola esponjosa cae sobre los zapatos de los niños."],
  },
};

// scene は地の文。話者と4言語の台詞に続く値は場面に添える絵で、猫には台詞を持たせない。
const PROLOGUE_CALL = {
  title: ["となりのブランコ", "The next swing", "La balançoire d’à côté", "El columpio de al lado"],
  lines: [
    ["element", "ねえ、聞こえる？　目はつぶったままでいいよ。手を、すこしだけ、ひらいてみて。", "Can you hear me? You can keep your eyes closed. Open your hands, just a little.", "Tu m’entends ? Tu peux garder les yeux fermés. Ouvre les mains, juste un peu.", "¿Me oyes? Puedes dejar los ojos cerrados. Abre las manos, solo un poquito."],
    ["kakeru", "……おかしいな。目、つぶってるのに、手の中の白いまるが見える。", "…That’s funny. My eyes are shut, but I can see a ball of white light in my hands.", "C’est drôle… J’ai les yeux fermés, mais je vois une boule de lumière blanche dans mes mains.", "Qué raro… Tengo los ojos cerrados, pero veo una bola de luz blanca en mis manos."],
    ["element", "わたしは、地球のエレメント。ほかの星の人たちが、わたしをちがう星に移そうとしているよ。", "I’m Earth’s Element. People from another planet are trying to take me away to their world.", "Je suis l’Élément de la Terre. Des gens d’une autre planète veulent m’emmener chez eux.", "Soy el Elemento de la Tierra. Los habitantes de otro planeta quieren llevarme a su mundo."],
    ["element", "わたしがはなれたら、地球はうまく回れなくなる。どうか、たすけて。", "If I leave, Earth won’t turn the way it should. Please help me.", "Si je pars, la Terre ne tournera plus comme il faut. Aide-moi, s’il te plaît.", "Si me voy, la Tierra ya no podrá girar bien. Por favor, ayúdame."],
    ["kakeru", "お母さん、起きて。地球がこわれちゃう。……ちがうよ。こわい夢を見ただけじゃないんだよ。", "Mom, wake up. Earth’s going to break apart. …No, it was more than a bad dream.", "Maman, réveille-toi ! La Terre va se casser en mille morceaux ! …Mais non, c’était pas juste un cauchemar !", "¡Mamá, despierta! ¡La Tierra se va a hacer pedazos! No… Fue más que una pesadilla."],
    ["scene", "朝ごはんの席で、カケルはうつむいた。足もとにゴクウさんとレイが寄り添い、リンがふさふさのしっぽをそっと重ねた。", "At breakfast Kakeru hung his head. Gokuu and Rei nestled against his feet. Rin laid a fluffy tail across his toes.", "Au petit déjeuner, Kakeru gardait la tête baissée. Gokuu et Rei se blottirent à ses pieds. Rin posa sa queue toute douce sur ses orteils.", "A la hora del desayuno, Kakeru bajó la cabeza. Gokuu y Rei se acurrucaron a sus pies. Rin le cubrió los dedos con su cola esponjosa.", "cats"],
    ["scene", "家でも、学校でも、カケルは大人に助けを求めた。誰も信じなかった。そのうち、返事さえしてくれなくなった。", "At home and at school, Kakeru asked grown-ups for help. Nobody believed him. Soon they stopped answering him at all.", "À la maison comme à l’école, Kakeru demanda de l’aide aux grands. Personne ne le crut. Bientôt, on ne lui répondit même plus.", "En casa y en la escuela, Kakeru les pidió ayuda a los adultos. Nadie le creyó. Al poco tiempo, ya ni le contestaban.", "kakeru"],
    ["scene", "放課後。ブランコに座って、くつの先で土をけずった。となりにも、同じようにうつむいている子がいた。", "After school he sat on a swing, scraping the dirt with his shoes. The girl on the next swing had her head down too.", "Après l’école, assis sur une balançoire, il grattait la terre du bout des pieds. Sur la balançoire d’à côté, une petite fille baissait la tête, elle aussi.", "Al salir de clase, se sentó en un columpio y raspó la tierra con la punta de los zapatos. La niña del columpio de al lado también miraba al suelo.", "minaho"],
    ["kakeru", "ねえ。……きみも、なんかあったの？", "Hey… did something happen to you too?", "Dis… Il t’est arrivé quelque chose, à toi aussi ?", "Oye… ¿A ti también te pasó algo?"],
    ["minaho", "白いまんまるがね、ゆめで、たすけてって。何回お話ししても、大人はだれも……。", "A white ball asked me for help in a dream. I kept telling the grown-ups, but nobody…", "Dans mon rêve, une boule toute blanche m’a demandé de l’aide. J’ai eu beau le dire aux grands, personne…", "Soñé que una bola blanca me pedía ayuda. Se lo conté a los adultos una y otra vez, pero nadie…"],
    ["kakeru", "『わたしをちがう星に』って言った？", "Did it say, ‘Take me away to their world’?", "Elle a dit « m’emmener chez eux » ?", "¿Te dijo eso de «llevarme a su mundo»?"],
    ["minaho", "……なんで、つづき、知ってるの？", "…How do you know the next part?", "Mais… comment tu connais la suite ?", "¿Cómo sabes lo que viene después?"],
    ["kakeru", "ぼくも聞いたよ。ぼく、きみのこと、しんじるよ。", "I heard it too. I believe you.", "Je l’ai entendue, moi aussi. Moi, je te crois.", "Yo también la oí. Yo sí te creo."],
    ["scene", "ミナホが黒い紙に白い丸を描くと、すべり台や鉄棒のそばでうつむいていた五人が顔を上げた。みんな、同じ声を聞いていた。", "Minaho drew a white circle on black paper. Five kids by the slide and the bars looked up from the ground. All of them had heard the same voice.", "Minaho dessina un rond blanc sur du papier noir. Près du toboggan et des barres, cinq enfants relevèrent la tête. Tous avaient entendu la même voix.", "Minaho dibujó un círculo blanco en un papel negro. Junto al tobogán y las barras, cinco niños levantaron la cabeza. Todos habían oído la misma voz.", "minaho"],
    ["sou", "ぼくも先生に言ったよ。『もうその話はおしまい』だって。……じゃあ、ぼくらで行こうよ。", "I told my teacher too. ‘Enough of that,’ he said. …Then let’s go ourselves.", "Moi aussi, je l’ai dit au maître. Il a dit « Ça suffit, maintenant ! » …Alors, on n’a qu’à y aller nous-mêmes !", "Yo también se lo conté a mi maestro. Me dijo «ya basta con eso»… Pues vamos nosotros."],
    ["sora", "見て。白い丸から出た光、宇宙港までつづいてる！", "Look! There’s a line of light coming out of the circle. It goes all the way to the spaceport!", "Regardez ! Il y a un trait de lumière qui sort du rond. Il va jusqu’au port spatial !", "¡Miren! ¡Del círculo sale un rayo de luz que llega hasta el puerto espacial!"],
    ["scene", "七人が光に手を重ねた。宇宙港で眠っていた防衛船のとびらが、すうっと開いた。", "Seven hands touched the light together. A door slid open on a defense ship sleeping in the spaceport.", "Sept mains se posèrent ensemble sur la lumière. Au port spatial, la porte d’un vaisseau de défense endormi s’ouvrit en glissant.", "Siete manos tocaron la luz al mismo tiempo. En el puerto espacial, la puerta de una nave de defensa dormida se deslizó sin hacer ruido.", "sora"],
    ["yumi", "この船、いつもの宇宙船のゲームとおんなじだ。右のレバーで曲がって、ここのボタンで、ぴゅん！", "This ship is just like our game. You turn with the right stick, then hit this button and… zoom!", "Ce vaisseau, c’est comme dans notre jeu ! Tu tournes avec le levier de droite, tu appuies là et… zou !", "¡Esta nave es igualita a la del juego! Giras con la palanca derecha, aprietas este botón y… ¡zum!"],
    ["okyou", "いす、ひとつ、ふたつ……七つある。みんな、乗れるよ。", "One seat, two seats… seven! There’s room for everybody.", "Un siège, deux sièges… sept ! Il y a de la place pour tout le monde !", "Un asiento, dos asientos… ¡Siete! ¡Cabemos todos!"],
    ["ayumi", "手、つないで乗ろ。……わたし、ひとりだと、ちょっとこわいもん。", "Can we hold hands getting in? …I’m a little scared on my own.", "On se donne la main pour monter ? …Toute seule, j’ai un peu peur.", "¿Subimos de la mano? Es que… me da un poco de miedo subir sola."],
    ["kakeru", "ぼくもこわいよ。……でも、七人だ。ぼくたちだけの地球防衛、はじめよう！", "I’m scared too. …But there are seven of us. Let’s go defend Earth, just us kids!", "Moi aussi, j’ai peur… Mais on est sept ! Allez, on va défendre la Terre, rien que nous !", "A mí también me da miedo… ¡Pero somos siete! ¡Vamos a defender la Tierra nosotros solitos!"],
  ],
};

// 各ステージの最初と最後は必ず届く通信。間の一件は特殊機が記録した中継器の時刻。
const CHRONICLE = [
  {
    title: ["ゲームとちがう音", "A sound outside the game", "Un bruit qui ne vient pas du jeu", "Un sonido que no es del juego"],
    lines: [
      ["sou", "曲がれた！　ゲームで何回もここにぶつかって、やっと覚えたんだ。", "We made the turn! You know how many times I crashed here in the game before I learned that?", "J’ai réussi le virage ! Vous savez combien de fois je me suis écrasé ici dans le jeu avant d’y arriver ?", "¡Lo logramos! ¿Saben cuántas veces me estrellé aquí en el juego antes de aprender a dar esa vuelta?"],
      ["sora", "さっきのスイッチで、七つの席のどこからでも操縦できるよ。順番にやろうね。", "That switch lets us fly from any of the seven seats. Let’s take turns.", "Avec ce bouton, on peut piloter depuis n’importe lequel des sept sièges. On fait chacun son tour !", "Con ese botón podemos pilotar desde cualquiera de los siete asientos. Vamos por turnos."],
    ["yumi", "ね、音を消してるのに、どくどく聞こえる。", "Hey, the sound’s off. Why can I still hear that thumping?", "Dis, on a coupé le son. Pourquoi j’entends encore boum, boum ?", "Oigan, si quité el sonido, ¿por qué sigo oyendo ese pum, pum?"],
      ["ayumi", "……わたしのだ。ユミちゃん、わたしの手、ぎゅってしすぎ。", "…That’s my heart. Yumi, you’re squeezing my hand really hard.", "…C’est mon cœur. Yumi, tu me serres la main trop fort.", "Es mi corazón… Yumi, me estás apretando muy fuerte la mano."],
      ["yumi", "ごめん。……もうちょっとだけ、つないでていい？", "Sorry. …Can I hold on a little longer?", "Pardon… Je peux te la tenir encore un peu ?", "Perdón… ¿Me dejas agarrarte la mano un ratito más?"],
    ],
  },
  {
    title: ["小さなお日さま", "A little sun", "Un petit soleil", "Un pequeño sol"],
    lines: [
      ["minaho", "地球の中継器、すみっこにお日さまの絵がある。黄色が、はみ出しそう。", "There’s a sun in the corner of the Earth relay screen. The yellow’s almost spilling out.", "Sur l’écran du relais de la Terre, il y a un petit soleil dans un coin. Le jaune va déborder !", "Hay un sol en una esquina de la pantalla del repetidor de la Tierra. ¡Casi se sale el amarillo!"],
      ["sou", "ゲームだと、太陽の光がいっぱいたまったしるしだよ。", "In the game that means it’s full of sunlight.", "Dans le jeu, ça veut dire qu’il a fait le plein de lumière du soleil.", "En el juego, eso quiere decir que está lleno de luz del sol."],
      ["sora", "絵のとなりの数字も地図に写そう。ピッて鳴った時刻だ。", "I’ll put those numbers on my map too. That’s when it beeped.", "Je vais aussi recopier les chiffres d’à côté sur ma carte. C’est l’heure où ça a fait bip.", "Voy a copiar esos números en mi mapa también. Es la hora en que sonó el pitido."],
    ],
  },
  {
    title: ["白い球の声", "The voice in the sphere", "La voix dans la boule", "La voz de la esfera"],
    lines: [
      ["kakeru", "真ん中の白く光る球だ。ほら、手のひらが、夢のときみたいにあったかい。", "That glowing white sphere in the middle! My hands feel warm, just like in the dream.", "Là, au milieu, la boule blanche qui brille ! J’ai les mains toutes chaudes, comme dans mon rêve.", "¡Esa esfera blanca que brilla en el centro! Siento las manos calentitas, como en el sueño."],
      ["element", "聞こえた。七人とも、来てくれたんだね。", "I can hear you. All seven of you came.", "Je vous entends. Vous êtes venus tous les sept !", "Los oigo. Vinieron los siete."],
      ["sora", "地球が回るの、自転っていうんだよね。エレメントを取られたら、どうなるの？", "Earth turning around is called its spin, right? What happens if they take you?", "Quand la Terre tourne sur elle-même, ça s’appelle la rotation, c’est ça ? Et si on t’emmène, qu’est-ce qui se passe ?", "Cuando la Tierra gira sobre sí misma, eso se llama rotación, ¿verdad? ¿Qué pasa si te llevan?"],
      ["element", "自転がだんだん乱れて、しまいには地球が崩壊する。海も、きみたちの学校も、ばらばらになってしまう。", "Earth’s spin will grow unsteady. In the end the planet will break apart. The sea, your school, everything.", "La Terre tournera de plus en plus mal. Elle finira par partir en morceaux. La mer, votre école, tout…", "La Tierra irá perdiendo el ritmo al girar. Al final, el planeta se hará pedazos. El mar, la escuela de ustedes… Todo."],
    ],
  },
  {
    title: ["そっちの子、聞こえる？", "Can you hear us over there?", "Vous nous entendez, là-bas ?", "¿Nos oyes desde allá?"],
    lines: [
      ["okyou", "しっ。月のうしろで、だれかが何回も『もしもし』って。", "Shh. Someone behind the Moon keeps saying hello.", "Chut ! Derrière la Lune, il y a quelqu’un qui arrête pas de dire « Allô ? »", "Shhh… Detrás de la Luna hay alguien que no para de decir «hola»."],
      ["voice", "もしもし。わたし、リラのセナ。うちの星から出た船、そっちにいる？", "Hello? I’m Sena from Lyra. Can you see the ship our planet sent?", "Allô ? Moi, c’est Sena, de la planète Lyra. Vous le voyez, le vaisseau qu’on a envoyé ?", "¿Hola? Soy Sena, de Lyra. ¿Ven la nave que enviamos desde mi planeta?"],
      ["yumi", "いるよ！　白い球に、光のひもをくっつけてる。早くはずして！", "Yes! It’s got a rope of light around our white sphere. Take it off!", "Oui ! Il a passé une corde de lumière autour de notre boule blanche. Enlève-la vite !", "¡Sí! ¡Ató nuestra esfera blanca con una cuerda de luz! ¡Quítasela!"],
      ["voice", "でも、あれがないと、お水が……。", "But without it, our water…", "Mais sans ça, notre eau…", "Pero sin la esfera, el agua de nuestro planeta…"],
    ],
  },
  {
    title: ["どんな形でも", "Any shape will fit", "Toutes les formes passent", "Cabe cualquier forma"],
    lines: [
      ["ayumi", "あの船のおなか、さっきまでまんまるだったのに、しかくくなった。", "The hole under that ship was round a second ago. Now it’s square.", "Le trou sous le vaisseau, il était tout rond il y a une seconde. Maintenant, il est carré !", "El hueco de abajo de esa nave era redondo hace un momento. ¡Ahora es cuadrado!"],
      ["minaho", "ねんどみたい。どんな形のものでも入るんだね。", "Like modeling clay. It can fit any shape.", "On dirait de la pâte à modeler. Ça prend la forme de tout ce qu’on met dedans !", "Es como la plastilina. Le cabe cualquier cosa, tenga la forma que tenga."],
      ["sora", "月の中継器もピッて鳴った。ここの時刻は、青で書いとくね。", "The Moon relay beeped too. I’ll mark its time in blue.", "Le relais de la Lune a fait bip, lui aussi. Je vais noter l’heure en bleu.", "El repetidor de la Luna también sonó. Voy a anotar la hora en azul."],
    ],
  },
  {
    title: ["どうして地球のを？", "Why take ours?", "Pourquoi le nôtre ?", "¿Por qué llevarse el nuestro?"],
    lines: [
      ["voice", "海の水を飲める水にする工場が止まったの。動かす力がいるから、みんなで回収船を出したんだ。", "Our plant that makes seawater safe to drink stopped. We sent the ship to find power to start it again.", "Notre usine qui rend l’eau de mer potable est en panne. On a envoyé le vaisseau chercher de l’énergie pour la remettre en marche.", "Se paró la fábrica que convierte el agua del mar en agua para beber. Mandamos la nave a buscar energía para que vuelva a funcionar."],
      ["kakeru", "どうして、地球のエレメントじゃなきゃだめなの？", "Why does it have to be Earth’s Element?", "Mais pourquoi il vous faut forcément l’Élément de la Terre ?", "¿Y por qué tiene que ser el Elemento de la Tierra?"],
      ["voice", "どの星のエレメントでも、ほかのエネルギー体でもいいよ。いちばん近くに見つかったのが、地球のだったの。", "Any planet’s Element or any other energy source would work. Yours was the closest one the ship found.", "L’Élément de n’importe quelle planète irait. Même une autre source d’énergie ! C’est juste que le vôtre était le plus près.", "Nos sirve el Elemento de cualquier planeta o cualquier otra fuente de energía. El de la Tierra fue lo más cercano que encontró la nave."],
      ["minaho", "あれを取ったら、地球がこわれるんだよ。……おねがい。わたしたちの話、聞いて。", "If you take it, Earth will break apart. …Please. Please listen to us.", "Si vous le prenez, la Terre va se casser en mille morceaux ! …S’il te plaît, écoute-nous.", "¡Si se lo llevan, la Tierra se hará pedazos! Por favor… Escúchanos, por favor."],
      ["voice", "……聞いてるよ。今、船に『もどれ』って送ったよ。", "…I’m listening. I just told the ship to come back.", "…Je vous écoute. Je viens de dire au vaisseau de rentrer.", "Los escucho… Acabo de decirle a la nave que vuelva."],
    ],
  },
  {
    title: ["地図の赤い線", "The red line on the map", "Le trait rouge sur la carte", "La línea roja del mapa"],
    lines: [
      ["voice", "船、自動で集めるところまで進んじゃった。もう、こっちから止められないよ。", "The ship already switched to automatic collection. I can’t stop it from here.", "Le vaisseau a déjà commencé la collecte automatique. Je peux plus l’arrêter d’ici !", "La nave ya empezó a recoger energía por su cuenta. No puedo detenerla desde aquí."],
      ["sora", "あの光のひも、火星を通ってる。ゲームで見つけた近道が使えるかも。", "That rope of light runs past Mars. Maybe we can take the shortcut I found in the game.", "La corde de lumière passe près de Mars. On peut peut-être prendre le raccourci que j’ai trouvé dans le jeu.", "Esa cuerda de luz pasa por Marte. A lo mejor podemos tomar el atajo que encontré en el juego."],
      ["ayumi", "ねえ、赤い線は？　こんなとこ、通ってないよ。", "What’s this red line? We haven’t been that way.", "C’est quoi, ce trait rouge ? On n’est jamais passés par là.", "¿Y esta línea roja? Por ahí no hemos pasado."],
      ["sora", "帰り道。行きの道だけだと、わたし、こわくって。", "Our way home. I get scared if I only draw the way out.", "C’est le chemin du retour. Si je dessine que l’aller, ça me fait peur.", "Es el camino de vuelta a casa. Me da miedo dibujar solo el de ida."],
    ],
  },
  {
    title: ["赤い砂の下", "Under the red sand", "Sous le sable rouge", "Bajo la arena roja"],
    lines: [
      ["sou", "火星の中継器、砂だらけ。光をためるところ、からっぽかな。", "The Mars relay’s covered in sand. I bet there’s no sunlight left inside.", "Le relais de Mars est tout couvert de sable. Je parie qu’il reste plus du tout de lumière dedans.", "El repetidor de Marte está cubierto de arena. Seguro que ya no le queda nada de luz del sol."],
      ["yumi", "見えた！　砂が動いたとこ、黄色でいっぱい。", "Look where the sand moved! It’s full of yellow.", "Regarde, là où le sable a bougé ! C’est tout plein de jaune !", "¡Miren dónde se movió la arena! ¡Está todo amarillo!"],
      ["okyou", "ピッ。……いまの音のところで、止めて。時刻が読めるよ。", "Beep! …Pause it right on the sound. Now I can read the time.", "Bip ! …Mets sur pause juste au moment du bip. Voilà, je peux lire l’heure !", "¡Pip! Pon pausa justo cuando suena… Ahora sí puedo leer la hora."],
    ],
  },
  {
    title: ["どっちがほんもの？", "Which one is real?", "Laquelle est la vraie ?", "¿Cuál es la de verdad?"],
    lines: [
      ["minaho", "火星にも白い球がある。ねえ、ふたついるの？", "There’s a white sphere on Mars too. Are there two of you?", "Il y a une boule blanche sur Mars aussi. Dis, vous êtes deux ?", "En Marte también hay una esfera blanca. Oye, ¿son dos?"],
      ["element", "わたしは地球にいるよ。遠くの防衛コアに映るのは、わたしの姿。あの光のひもで、ここから引っぱられてる。", "I’m by Earth. You see my reflection in the other defense cores. The ship is pulling me along that light.", "Je suis près de la Terre. Ce que vous voyez dans les autres cœurs de défense, c’est mon reflet. Le vaisseau me tire avec cette corde de lumière.", "Estoy junto a la Tierra. Lo que ven en los otros núcleos de defensa es mi reflejo. La nave tira de mí con esa cuerda de luz."],
      ["sora", "ひもの根もと、地図のはしっこだ。『星の記憶庫』って書いてある。", "The line starts right at the edge of my map. It says ‘Stellar Archive.’", "La corde part du bord de ma carte, juste là. Il y a écrit « Archives stellaires ».", "La cuerda empieza justo al borde de mi mapa. Ahí dice «Archivo Estelar»."],
      ["yumi", "じゃあ、そこまで飛んで、ほどこう。ソウ、あの曲がり方、もういっかい！", "Then let’s fly there and untie it. Sou, do that turn again!", "Alors on va jusque-là et on la détache ! Sou, refais le virage de tout à l’heure !", "¡Pues volemos hasta allá y desatemos la cuerda! ¡Sou, haz ese giro otra vez!"],
    ],
  },
  {
    title: ["青いなべ", "The blue pot", "La marmite bleue", "La olla azul"],
    lines: [
      ["voice", "港には、おなべがずらっと並んでる。おうちに一つ。取っ手が片っぽない、青いのが、うちのだよ。", "There’s a line of pots at the harbor. One per family. Ours is the blue one with a handle missing.", "Au port, il y a toute une rangée de marmites. Une par famille. La nôtre, c’est la bleue avec une poignée en moins.", "En el puerto hay una fila de ollas. Una por familia. La nuestra es la azul, la que tiene una sola asa."],
      ["ayumi", "……セナちゃんも、お水、待ってるの？", "…Sena, are you waiting for water too?", "…Sena, toi aussi, tu attends d’avoir de l’eau ?", "Sena… ¿Tú también estás esperando que llegue el agua?"],
      ["voice", "うん。でも、もう船を帰して。地球がこわれるのは、いやだよ。", "Yes. But send the ship back. I don’t want Earth to break.", "Oui. Mais renvoyez le vaisseau. Je veux pas que la Terre se casse.", "Sí. Pero manden la nave de vuelta. No quiero que la Tierra se rompa."],
      ["ayumi", "空っぽで帰すの、いやだなあ。なにか、半分こにできないかな。", "I don’t want to send it back empty. Isn’t there something we could share?", "J’ai pas envie de le renvoyer tout vide. On n’aurait pas quelque chose à partager ?", "No quiero que vuelva vacía. ¿No habrá algo que podamos compartir?"],
    ],
  },
  {
    title: ["夜のぶん", "Enough for the night", "De quoi tenir la nuit", "Lo justo para la noche"],
    lines: [
      ["minaho", "木星のお日さまの絵、黄色の中に、ちっちゃい三日月が描いてある。", "There’s a tiny crescent moon inside the yellow sun on the Jupiter relay.", "Sur le relais de Jupiter, il y a un tout petit croissant de lune dans le jaune du soleil.", "En el repetidor de Júpiter, dentro del sol amarillo, hay una media luna chiquitita."],
      ["sou", "ゲームでそこより下まで使うと、夜に電気が消えちゃうんだ。", "In the game, if you use the power below that mark, the lights go out at night.", "Dans le jeu, si tu prends de l’énergie en dessous de ce trait, la nuit, les lumières s’éteignent.", "En el juego, si gastas la energía que queda debajo de esa marca, por la noche se apagan las luces."],
      ["ayumi", "じゃあ、三日月の上だけ、ちょうだい。時刻もいっしょにね。", "Then let’s take just what’s above the moon. And the time too, please.", "Alors, on prend juste ce qu’il y a au-dessus de la lune. Et l’heure aussi, s’il te plaît !", "Entonces tomemos solo lo que hay por encima de la luna. Y la hora también, por favor."],
    ],
  },
  {
    title: ["ビスケットをわけるとき", "How to share a biscuit", "Comment partager un biscuit", "Cómo compartir una galleta"],
    lines: [
      ["ayumi", "ビスケット、一人が一枚あげたら、その子のがなくなっちゃう。でも、みんなが、はしっこをちょっとずつなら？", "If one of us gives away a biscuit, they won’t have one. What if everybody breaks off a little piece?", "Si tu donnes tout ton biscuit, après, t’en as plus. Mais si chacun cassait juste un petit bout du sien ?", "Si uno de nosotros regala su galleta, se queda sin nada. ¿Y si cada uno le quita un pedacito a la suya?"],
      ["minaho", "それだ！　六つの中継器にたまってる太陽の光、あまったぶんを少しずつ！", "That’s it! The six relays store sunlight. We could take a little spare light from each one!", "C’est ça ! Les six relais gardent la lumière du soleil. On pourrait prendre un peu du surplus de chacun !", "¡Eso es! Los seis repetidores guardan luz del sol. ¡Podemos tomar un poquito de la que le sobra a cada uno!"],
      ["voice", "船のおなかで一つのエネルギー体にできるよ。水門が一度開けば、あとは海の力で電気がつくれる。", "The ship can pack it into one energy cell. Once we open the gate, our own tides can make electricity.", "Le vaisseau peut tout rassembler dans une seule pile. Il suffit d’ouvrir la vanne une fois. Après, les marées nous donneront de l’électricité.", "La nave puede juntar toda esa luz en una sola batería. En cuanto abramos la compuerta, las mareas de Lyra nos darán electricidad."],
      ["kakeru", "じゃあ、地球のは、ここにいられるんだね。", "Then our Element gets to stay right here.", "Alors notre Élément, il peut rester ici !", "Entonces nuestro Elemento se puede quedar aquí."],
    ],
  },
  {
    title: ["なわに入るとき", "When to jump in", "Le bon moment pour sauter", "Cuándo entrar a saltar"],
    lines: [
      ["voice", "船のふたが開くのは、一回に八秒だけ。六つの光が、そのあいだに入らないといけないの。", "The hatch only opens for eight seconds at a time. All six lights have to arrive while it’s open.", "La trappe du vaisseau s’ouvre juste huit secondes à la fois. Il faut que les six lumières entrent pendant ce temps-là.", "La puerta de la nave solo se abre ocho segundos cada vez. Las seis luces tienen que entrar en ese ratito."],
      ["yumi", "いっしょに出たら、遠い子は間に合わないよ。", "If they start together, the faraway ones will be late.", "Si elles partent toutes ensemble, celles qui viennent de loin arriveront trop tard !", "Si salen todas a la vez, las que están lejos van a llegar tarde."],
      ["okyou", "なわとびとおんなじ！　遠くの子から『いまだよ』って、ひとりずつ呼ぶんだよ。", "Just like jump rope! You call ‘Now!’ for each kid, starting with the one farthest away.", "C’est comme à la corde à sauter ! Tu dis « Vas-y ! » à chacun, en commençant par celui qui est le plus loin.", "¡Como cuando saltamos la cuerda! Le dices «¡ya!» a cada niño, empezando por el que está más lejos."],
      ["sou", "特殊機のきろくに、ピッて音が届いた時刻があるよ。どのくらい遅れるか、わかる！", "The special drones logged when the beep reached each relay. That tells us how late each one is!", "Les drones spéciaux ont noté à quelle heure le bip est arrivé à chaque relais. On peut savoir combien de retard ils ont !", "Los drones especiales anotaron a qué hora llegó el pitido a cada repetidor. ¡Así sabremos cuánto tarda cada uno!"],
    ],
  },
  {
    title: ["ふたつのピッ", "Two beeps", "Deux bips", "Dos pitidos"],
    lines: [
      ["okyou", "土星の音、聞いて。地球のピッ。……土星のピッ。", "Listen. Here’s the beep from Earth. …And there’s Saturn’s.", "Écoute. Là, c’est le bip de la Terre… Et là, celui de Saturne.", "Escuchen. Este es el pitido de la Tierra… Y ese es el de Saturno."],
      ["yumi", "そんなに待つの？　わたし、さっきので三回なわに引っかかってるよ。", "That long? I’d have tripped over the rope three times by now.", "Il faut attendre tout ça ? J’aurais déjà pris mes pieds dans la corde trois fois !", "¿Tanto hay que esperar? ¡Ya me habría tropezado tres veces con la cuerda!"],
      ["okyou", "だいじょうぶ。入れるまで、となりで数えるから。", "It’s okay. I’ll stay beside you and count till you’re in.", "T’inquiète pas. Je reste à côté de toi et je compte jusqu’à ce que tu arrives à sauter.", "No te preocupes. Me quedo a tu lado contando hasta que entres a saltar."],
    ],
  },
  {
    title: ["わたし、聞いてるよ", "I’m listening", "Je vous écoute", "Los escucho"],
    lines: [
      ["minaho", "あの日、大人に何べん言っても、わたしがしゃべりだすと、みんな向こうを向いたの。", "That day I tried to tell the grown-ups over and over. As soon as I started talking, they’d look away.", "Ce jour-là, j’ai essayé plein de fois de le dire aux grands. Dès que j’ouvrais la bouche, ils regardaient ailleurs.", "Ese día intenté contárselo a los adultos una y otra vez. En cuanto empezaba a hablar, miraban para otro lado."],
      ["minaho", "だから、さっきセナちゃんが『聞いてるよ』って言ってくれて、うれしかった。", "So when you said ‘I’m listening,’ Sena, I was really happy.", "Alors, Sena, quand tu as dit « Je vous écoute », ça m’a fait vraiment plaisir.", "Por eso, Sena, cuando dijiste «los escucho», me puse muy contenta."],
      ["voice", "わたしも、青いなべの話、さいごまで聞いてくれてうれしかった。……先に地球のひもを切ってね。", "I was happy you let me finish telling you about my blue pot. …Cut Earth’s rope first, okay?", "Moi aussi, ça m’a fait plaisir que tu m’écoutes jusqu’au bout pour ma marmite bleue. …Coupez d’abord la corde de la Terre, d’accord ?", "A mí también me alegró que me dejaran terminar la historia de mi olla azul… Primero corten la cuerda de la Tierra, ¿sí?"],
      ["sora", "うん。光を送る道は、地図に残しとく。", "We will. I’ll keep the path for sending you light on my map.", "D’accord. Je garde sur ma carte le chemin pour t’envoyer la lumière.", "Sí. Voy a dejar en mi mapa el camino para mandarte la luz."],
    ],
  },
  {
    title: ["七つの席", "Seven seats", "Sept sièges", "Siete asientos"],
    lines: [
      ["sora", "星の記憶庫についたよ。光のひも、あの大きな輪っかから出てる！", "We made it to the Stellar Archive. The rope of light comes out of that big ring!", "On est aux Archives stellaires ! La corde de lumière sort de ce grand anneau !", "¡Llegamos al Archivo Estelar! ¡La cuerda de luz sale de ese aro enorme!"],
      ["yumi", "輪っかがひらくよ。右のすきま、見えた！", "The ring’s opening. I can see a gap on the right!", "L’anneau s’ouvre ! Je vois un passage à droite !", "¡Se está abriendo el aro! ¡Veo un hueco a la derecha!"],
      ["sou", "左は八秒前のぼくらにまかせよう。ゲームで練習したよね。せーの、ECHO！", "Leave the left side to us from eight seconds ago. We practiced this in the game. Ready… ECHO!", "À gauche, on laisse faire les « nous » d’il y a huit secondes ! On l’a fait dans le jeu. Tous ensemble… ECHO !", "¡Que se ocupen de la izquierda los de hace ocho segundos! Somos nosotros mismos, como en el juego. ¿Listos? ¡ECHO!"],
      ["kakeru", "エレメント、もうちょっとだよ。ぼくらの声、聞こえてる？", "Almost there, Element. Can you hear us?", "Encore un petit effort, Élément ! Tu nous entends ?", "Ya casi llegamos, Elemento. ¿Nos oyes?"],
    ],
  },
  {
    title: ["もうひとつの音", "One more sound", "Encore un son", "Un sonido más"],
    lines: [
      ["sora", "記憶庫にピッて音が届いた時刻、ここだ。……あれ、このあとに、だれかの声が入ってる。", "Here’s when the beep reached the Archive. …Wait. Somebody’s talking right after it.", "Voilà l’heure où le bip est arrivé aux Archives… Attendez, juste après, on entend quelqu’un parler.", "Aquí está la hora en que llegó el pitido al Archivo… Un momento. Justo después se oye una voz."],
      ["element", "ずっと前に、きみが初めてゲームで飛ぼうとした日の声だよ。八秒だけ、わたしの中に残ってる。", "It’s your voice from the very first day you tried to fly in the game. I kept eight seconds of it.", "C’est ta voix, le tout premier jour où tu as essayé de voler dans le jeu. J’en ai gardé huit secondes.", "Es tu voz del primer día que intentaste volar en el juego. Guardé ocho segundos de esa grabación."],
      ["kakeru", "ぼく？　やだなあ。あの日、いっぺんも飛べなくて、泣いたんだよ。", "Me? Oh no. I couldn’t even get off the ground that day. I cried.", "Moi ? Oh non… Ce jour-là, j’arrivais même pas à décoller. J’ai pleuré.", "¿Yo? ¡Ay, no! Ese día ni siquiera logré despegar. Me puse a llorar."],
    ],
  },
  {
    title: ["聞こえてるよ", "I hear you", "Je t’entends", "Te oigo"],
    lines: [
      ["kakeJ", "もしもし。……だれか、きこえてる？　ぼく、ひとりじゃ、とべないよ。", "Hello? …Can anybody hear me? I can’t fly all by myself.", "Allô ? …Il y a quelqu’un qui m’entend ? J’arrive pas à voler tout seul.", "¿Hola?… ¿Alguien me oye? Yo solito no puedo volar."],
      ["kakeru", "小さいころの、ぼくの声だ。エレメント、きみが聞いててくれたの？", "That’s me when I was little. Element, were you listening back then?", "C’est ma voix quand j’étais petit ! Élément, tu m’écoutais déjà à ce moment-là ?", "¡Soy yo de chiquito! Elemento, ¿ya me escuchabas en ese entonces?"],
      ["element", "うん。あのときも、いまも。……あっ、ひもが、とけた。地球がちゃんと回ってる！", "Yes. Then and now. …Oh! The rope came loose. Earth’s turning just right again!", "Oui. À l’époque, et aujourd’hui aussi… Oh ! La corde s’est détachée ! La Terre tourne à nouveau comme il faut !", "Sí. Entonces y ahora… ¡Ah! ¡Se soltó la cuerda! ¡La Tierra vuelve a girar bien!"],
      ["minaho", "ね、小さいカケルくんにも、おへんじしようよ。七人いっしょに。", "Let’s answer little Kakeru too. All seven of us together.", "Et si on répondait au petit Kakeru, nous aussi ? Tous les sept ensemble !", "Vamos a contestarle al pequeño Kakeru. Los siete juntos."],
    ],
  },
];

function speakerName(id) {
  if (id === "scene" || id === "voice" || id === "element") return I18n.t("book." + id);
  return translated(FAMILY[id].name);
}

function translated(labels) {
  return labels[I18n.languageIndex];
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
