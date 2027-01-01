# 第三者素材に関する表示

**日本語** | [English](THIRD_PARTY_NOTICES.en.md)

この文書は、「星のきろく2」で利用している第三者素材を示すものです。

第三者素材には、プロジェクト独自の [LICENSE.md](LICENSE.md) は適用されません。各素材は、それぞれの権利者が定めるライセンス条件に従って利用してください。

## フォント

タイトル、メニュー、会話、戦闘画面には、[キウイ丸 Medium](https://github.com/Kiwi-KawagotoKajiru/Kiwi-Maru)（バージョン 1.100）をもとにした **Hoshi Maru** を使っています。ゲームで使う文字を選び、内部の書体名を変更して [WOFF2 形式](assets/fonts/hoshi-maru-medium.woff2) に変換しました。収録していない記号や入力文字には端末の代替書体を使います。

Copyright 2020 The Kiwi Maru Project Authors (https://github.com/Kiwi-KawagotoKajiru/Kiwi-Maru)

- 書体には [SIL Open Font License 1.1](assets/fonts/OFL.txt) が適用されます。商用ゲームへの同梱やウェブでの利用が認められています。フォントファイルを再配布する際は著作権表示とライセンス全文を添付し、同じライセンスを維持してください。フォント単体の販売はできません。
- YouTube などで文字の映ったゲーム画面を配信したり、プレイ動画を収益化したりする際、フォントについての追加許諾やクレジット表記は不要です。[SIL 公式 FAQ](https://openfontlicense.org/ofl-faq/) の 1.1、1.1.2、1.4 を参照してください。ゲーム本体やその他の素材には、各利用条件が適用されます。

## 4言語のボイス

プロローグ、通信、中継器の記録、両エンディング、帰還時の声と絵日記の引用には、ElevenLabsの音声合成モデル **Eleven v4** で生成した音声を使用しています。4言語とも、全11役に下表のボイスを使っています。

日本語は `assets/voice/ja/`、英語は `assets/voice/en/`、フランス語は `assets/voice/fr/`、スペイン語は `assets/voice/es/` に、それぞれ109本のMP3を収録しています。日本語版・フランス語版・スペイン語版は各122本、英語版は123本の素材から編集しました。

どの言語でも、両エンディングの冒頭では通信 No.018 の音声を再使用しています。通常エンディングの最後は字幕のみです。真のエンディングの最後と絵日記では、引用した台詞だけが流れます。

| 登場人物 | ElevenLabsのボイス名 |
| --- | --- |
| 地球のエレメント | Izayoi - Serene & Soft & Whispery |
| 星のきろく（ナレーション） | Sakura - 日本語ナレーション / Japanese Narration |
| カケル | Nana Hanabusa - Dynamic Character |
| ミナホ | Koto - Anime Cute Voice |
| ソウ | chinyaku – Cute Japanese Voice Actress |
| おキョウ | Suzu – Cute Japanese Anime Girl |
| ユミ | Rin - Bright & Energetic Anime |
| アユミ | Koume – Sweet & Playful Girl |
| ソラ | Yuki - Calm Anime Narrator |
| セナ（惑星リラ） | kanata - Bright & Expressive Japanese |
| 幼いカケル | Pico – Kawaii Anime & Cute AI Mascot |

## 戦闘BGM

パイロット選択時と戦闘中に流れる七人のテーマ曲は、ElevenLabs Musicで制作したインストゥルメンタル曲です。音源は `assets/music/` に収録しています。

| パイロット | テーマ曲 | ファイル |
| --- | --- | --- |
| カケル | きこえた、もういちど！ | `kakeru.mp3` |
| ミナホ | 白いクレヨンの軌道 | `minaho.mp3` |
| ソウ | ぴたっ！とターン | `sou.mp3` |
| おキョウ | はちまで跳んだら | `okyou.mp3` |
| ユミ | すきまをぬけて！ | `yumi.mp3` |
| アユミ | ビスケットを、はんぶんこ | `ayumi.mp3` |
| ソラ | 青い矢印、赤い帰り道 | `sora.mp3` |

Created in collaboration with ElevenLabs. [ElevenLabs Music Terms](https://elevenlabs.io/music-terms)

**配信する方へ**

- 効果音はゲーム内で合成しています。出撃準備を開く前に、タイトル画面の「設定」で「BGM」「効果音」「ボイス」の音量をご確認ください。収録しない音はそれぞれ **0%** にできます。次回も各音量を引き継ぎます。
- BGMを含める場合は、上記の楽曲の利用条件と配信先のルールをご確認ください。YouTubeはAI生成音楽を開示が必要な例に挙げています。[YouTubeの開示ガイド](https://support.google.com/youtube/answer/14328491?hl=ja)に従ってください。
- [ゲームの配信許可](LICENSE.md#ゲーム実況とプレイ動画)は、楽曲を取り出して音源単体で配布する権利を付与するものではありません。

## 前作動画と旧版の音源

ElevenLabs Musicで制作した以前の戦闘曲「ぼくたちの軌道」は `assets/move/bokutachi-no-kido.mp3` に保管しています。現在のゲーム内では再生しません。

「星の記録」→「資料」→「03」から開く[前作の記録映像](https://www.youtube.com/watch?v=xx4ktCNrGfQ)は別タブで再生されます。前作動画と旧版のBGMは『星のきろく2』のプレイ中には流れません。リンク先の映像や音楽を配信に取り込む場合は、別途その利用条件をご確認ください。

リポジトリに保管している前作の動画ファイルには、Pixabay Content Licenseに基づく音源が含まれています。旧版の戦闘BGM「Sport Techno」の出典と証明書も掲載しています。

| 音源 | 作者 | Pixabayページ | 証明書 |
| --- | --- | --- | --- |
| Wonders of the Earth | grand_project | [音源ページ](https://pixabay.com/ja/music/550792/) | [`assets/move/pixabay.txt`](assets/move/pixabay.txt) |
| Technology - Tech Technology | apalonbeats | [音源ページ](https://pixabay.com/ja/music/549463/) | [`assets/move/pixabay2.txt`](assets/move/pixabay2.txt) |
| Sport Techno | watermello | [音源ページ](https://pixabay.com/ja/music/477131/) | [`assets/move/watermello.txt`](assets/move/watermello.txt) |

関連ファイル:

- `assets/move/星のきろく_フル.mp4`
- `assets/move/pixabay.txt`
- `assets/move/pixabay2.txt`
- `assets/move/watermello.txt`

Pixabay Content Licenseおよび利用条件:

- <https://pixabay.com/service/license-summary/>
- <https://pixabay.com/service/terms/>

これらの音源をプロジェクトから抽出し、単体で再配布または販売することは認められていません。

## 独自制作部分

ソースコード、ゲーム内のCanvas描画、文章、ストーリー、画面構成および独自制作画像については、[LICENSE.md](LICENSE.md) が適用されます。
