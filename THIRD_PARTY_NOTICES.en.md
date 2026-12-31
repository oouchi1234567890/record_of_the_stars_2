# Third-Party Notices

[日本語](THIRD_PARTY_NOTICES.md) | **English**

This document identifies third-party material used in "Hoshi no Kiroku 2" ("星のきろく2").

The project's custom [English License](LICENSE.en.md) does not apply to third-party material. Each item must be used in accordance with the terms established by its respective rights holder.

## Font

The title, menus, dialogue and battle interface use **Hoshi Maru**, a subset of [Kiwi Maru Medium](https://github.com/Kiwi-KawagotoKajiru/Kiwi-Maru) version 1.100. We selected characters for the game, renamed the font internally and converted it to [WOFF2](assets/fonts/hoshi-maru-medium.woff2). The browser uses a fallback font for other symbols and player input outside that set.

Copyright 2020 The Kiwi Maru Project Authors (https://github.com/Kiwi-KawagotoKajiru/Kiwi-Maru)

- The [SIL Open Font License 1.1](assets/fonts/OFL.txt) permits commercial game and web use. When redistributing the font file, retain its copyright notice, the full license and the same licensing terms. The font may not be sold on its own.
- Showing the font in a YouTube stream or monetized gameplay video requires no additional font permission or attribution. See sections 1.1, 1.1.2 and 1.4 of the [official SIL FAQ](https://openfontlicense.org/ofl-faq/). The game and other assets have their own terms.

## Battle music

The seven instrumental themes that play during pilot selection and battle were created with ElevenLabs Music. The files are in `assets/music/`.

| Pilot | Theme | File |
| --- | --- | --- |
| Kakeru | I Hear It Again! | `kakeru.mp3` |
| Minaho | White Crayon Orbit | `minaho.mp3` |
| Sou | Stop and Turn! | `sou.mp3` |
| Okyou | Jump to Eight | `okyou.mp3` |
| Yumi | Through the Gap! | `yumi.mp3` |
| Ayumi | Half a Biscuit Each | `ayumi.mp3` |
| Sora | Blue Arrows, Red Way Home | `sora.mp3` |

Created in collaboration with ElevenLabs. [ElevenLabs Music Terms](https://elevenlabs.io/music-terms)

**For streamers and video creators**

- The game synthesizes its sound effects. To leave music out of a recording, open **Settings** on the title screen and set **BGM** to **0%** before opening the launch screen. You can adjust **SFX** independently. Check both levels before going live because the game remembers your settings.
- If you include the music, check the music terms above and your platform’s rules. YouTube lists AI-generated music as an example that requires disclosure. Follow [YouTube’s disclosure guidance](https://support.google.com/youtube/answer/14328491?hl=en).
- [Permission to stream the game](LICENSE.en.md#streaming-and-gameplay-videos) does not grant the right to extract and distribute individual tracks.

## Archive film and previous soundtrack

The previous battle theme “Our Orbit” (ぼくたちの軌道), created with ElevenLabs Music, remains in `assets/move/bokutachi-no-kido.mp3`. It no longer plays in the game.

**Archive → Files → 03** opens the [original film](https://www.youtube.com/watch?v=xx4ktCNrGfQ) in a separate tab. Neither the film nor the former battle track plays during Hoshi no Kiroku 2 gameplay. If you include footage or audio from that video, check its terms separately.

The local copy of the first game’s film includes audio under the Pixabay Content License. The table also preserves the credit and certificate for “Sport Techno”, the previous battle track.

| Track | Creator | Pixabay page | Certificate |
| --- | --- | --- | --- |
| Wonders of the Earth | grand_project | [Track page](https://pixabay.com/music/550792/) | [`assets/move/pixabay.txt`](assets/move/pixabay.txt) |
| Technology - Tech Technology | apalonbeats | [Track page](https://pixabay.com/music/549463/) | [`assets/move/pixabay2.txt`](assets/move/pixabay2.txt) |
| Sport Techno | watermello | [Track page](https://pixabay.com/music/477131/) | [`assets/move/watermello.txt`](assets/move/watermello.txt) |

Related files:

- `assets/move/星のきろく_フル.mp4`
- `assets/move/pixabay.txt`
- `assets/move/pixabay2.txt`
- `assets/move/watermello.txt`

Pixabay Content License and Terms of Service:

- <https://pixabay.com/service/license-summary/>
- <https://pixabay.com/service/terms/>

These audio tracks may not be extracted from the project and redistributed or sold on a standalone basis.

## Original Material

The source code, in-game Canvas drawings, text, story, screen layout, and independently created images are governed by [LICENSE.en.md](LICENSE.en.md).
