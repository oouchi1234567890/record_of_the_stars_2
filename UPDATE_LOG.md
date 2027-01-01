# Update Log

## Hoshi no Kiroku 2 · Loading screen, music and stage results

- The loading bar shows the percentage and data size for the title screen in all four languages. Local files count as they finish loading. On the web, the two large title images also report partial downloads.
- Background music starts muted. A gold label and a checked box show the current state. Unchecking the box in New Game plays the selected theme. The browser remembers the mute setting and volume separately.
- After the bosses in stages 1–5, the next stage and title buttons appear between the transmission and weapon unlocks.

When updating startup files, run `node tools/startup-sizes.cjs` and include the resulting `index.html` in the same release. Use `node tools/startup-sizes.cjs --check` to verify it.

## Hoshi no Kiroku 2 · French and Spanish

- The title screen now switches text and voices together in Japanese, English, French and Spanish. Choose **Français → Nouvelle partie** or **Español → Nueva partida** and press **▶** in the prologue to listen.
- French and Spanish each add 109 MP3s with the same 11 voices as the Japanese and English editions. All four languages share the same playback controls, volume settings and automatic line advancement.

## Hoshi no Kiroku 2 · Japanese and English voices

- The title screen’s language switch now changes both text and voices. Choose **English → New Game** and press **▶** in the prologue to hear the English dialogue.
- Added 109 English voice clips with the same 11 voices as the Japanese edition. They cover the prologue, all 18 transmissions and relay records, both endings, the homecoming greetings and Minaho’s diary quotes.
- Re-recorded three English lines. Sou’s line in relay record No. 011 has less low-frequency noise, Kakeru’s line in the true ending has a quieter pause, and Okyou now says “Beep!” aloud in relay record No. 008.
- The automated tests check both languages’ audio files, captions and speakers, including the eight-second recording and the group replies.

## Hoshi no Kiroku 2 · Gameplay videos and livestreams

- License 1.1 explicitly welcomes livestreams, edited videos and archived gameplay, with or without commentary. Creators may monetize their own gameplay without requesting separate permission from the game’s copyright holder.
- The Japanese and English guides explain how to adjust music and sound effects independently and where to find the terms for third-party materials. The restrictions on redistribution of the game and extracted assets remain in place.

## Hoshi no Kiroku 2 · Typography

- Japanese and English screens now use Hoshi Maru, a bundled WOFF2 subset of Kiwi Maru Medium. The font license and streaming guidance are included in both languages.

## Hoshi no Kiroku 2 · Archive

- The enemy guide now uses the same glowing outlines as combat for all 17 enemies. The Japanese and English guides include new screenshots.
- In Files, select **03　Hoshi no Kiroku · Original Film** to [watch on YouTube](https://www.youtube.com/watch?v=xx4ktCNrGfQ) in a new tab. The game no longer loads the local MP4.

## Hoshi no Kiroku 2 · Our Orbit

- “Our Orbit” (ぼくたちの軌道) replaces the previous battle track at the same 110 BPM. The film in the Archive keeps its original audio.
- Both READMEs now show the title screen, pilot selection, combat, ECHO, archive, pause menu, phone controls and a boss battle. The enemy guide describes the glowing outlines used in battle.
- The README and license now state that game streams, gameplay videos and rebroadcasts of music or video need no separate permission from the game’s author. Third-party materials retain their own terms.

## Hoshi no Kiroku 2 · Shorter Story battles

- Story battles now run at 1.5× speed, including boss fights. The six stages have 302 scheduled drones before their bosses, down from 453. Splitters and Carriers can produce up to 46 extra Minis in total, down from 69.
- Existing checkpoints, four upgrades per stage, specialist encounters and all six bosses remain available. Endless, Boss Rush and Training keep their original pace.

## Hoshi no Kiroku 2 · Landscape touch controls

- Phones now show a movement pad on the left and Fire and Missiles on the right. Move and shoot at the same time or tap a destination on the field to fly there and shoot.
- The dedicated missile button respects story unlocks, energy costs and firing intervals. It keeps your current weapon selected.
- A pause, screen rotation or interrupted touch clears the controls.

## Hoshi no Kiroku 2 · Pilot Selection

- All four modes now open with seven large portraits at the top of the launch screen. Choose a pilot by clicking, tapping or pressing the left and right arrow keys.
- On narrow screens the Launch button also shows the selected pilot’s portrait and name.

## Hoshi no Kiroku 2 · Together Under the Stars

- The seven children now appear with Gokuu, Rei and Rin on the title screen. The group sits beside the menu on wide screens and above the logo on narrow screens.

## Hoshi no Kiroku 2 · Rin

- Added Rin alongside Gokuu and Rei in the prologue and both endings, including the seaside illustration. Rin’s portrait and full character sheet are available in the Friends tab.

## Hoshi no Kiroku 2 · Earth’s Young Defenders

- Seven first graders who heard the same cry for help in their dreams now take flight together. Revised the prologue, six stages, 18 records, profiles, illustrations and both endings in Japanese and English.
- Select any of the seven children in all four modes. The HUD and Story checkpoints show your pilot, and the previous name field now holds the team name.
- Renamed the three ships AQUA-01, JADE-02 and FLARE-03. Their performance and internal save identifiers are unchanged. Earlier checkpoints default to Kakeru and retain the same ships, equipment and progress.

## Hoshi no Kiroku 2 · Morning on Two Worlds

- Rewrote the prologue, 18 records, family profiles and both endings in Japanese and English. Earth depends on its Element for stable rotation. Lyra needs power for drinking water and can use other sources.
- Illustrated the Element as a glowing white sphere on the title screen, in battle and in the ending. The armor signals danger while the sphere stays white.
- Gokuu and Rei appear in quiet scenes with the family. The Archive shows their portraits alongside narration.
- Preserved the existing save format, collection progress and ending requirements.

## Hoshi no Kiroku 2 · Gameplay and stability update

- Fast projectiles now resolve impacts in travel order, including shots crossing paths or leaving the screen. Corrected rear hits on IGNIS and the immediate gravity field bonus on GRAVITON.
- Stabilized automatic fire across frame rates and pauses. Normal shots, spread shots and bits now lead incoming Drillers. Adjusted overlapping formations from Jupiter through the Archive.
- Fire rate and energy regeneration upgrades now add fixed amounts. Capped shot speed at five upgrades and removed maxed upgrades from the choice pool. Existing saves retain their upgrade history.
- Added low-health Story resupply on Easy and before Normal bosses. Boss Rush restores full lives after each fight on Easy and before the final fight on Normal.
- Prevented stale tabs from silently replacing newer checkpoints and records. Fixed ending navigation and Archive refresh, added automatic pause on focus loss and improved layout on short displays.

## Hoshi no Kiroku 2 · Phase 8

- Added two illustrated endings. Finish Story for NORMAL END or collect all 18 records for TRUE END. Replay them from Archive → Endings, even if you finish collecting fragments in Endless after clearing Story.
- Added Boss Rush with six consecutive bosses, upgrades and repairs between battles, and a personal best time for each difficulty.
- Added 13 repeating Training drills. Switch ships and targets during practice, and toggle unlimited energy to compare weapon costs.
- Both new modes offer all ships and weapons immediately. They preserve the Story checkpoint, Archive collection and regular high score.

## Hoshi no Kiroku 2 · Phase 7

- Added three ships to New Game and Endless. Choose SHIN-01 for balanced handling, MIHO-02 for core repairs and a barrier, or KAKERU-03 for speed and rapid fire.
- Added piercing lasers, homing missiles and orbiting Bits on keys 4–6. Story unlocks them through Archive records or stage clears. Endless makes all six weapons available immediately.
- Extended ECHO to replay the selected ship and its new attacks. Missiles seek current enemies after launch, and Bits replay the shots they fired.
- Remembered the last ship choice and saved the ship in story checkpoints. Earlier saves resume with SHIN-01. Added tests for ships, weapon unlocks and combat.

## Hoshi no Kiroku 2 · Phase 6

- Added family conversations to the prologue and wave results. Players can go back and forth through the dialogue or launch and choose upgrades immediately.
- Added 18 collectible entries across six stages. Clear Story waves 1 and 5 in each stage for 12 transmissions and defeat the six special drone types in Story or Endless for memory fragments.
- Organized the Archive into four tabs for collected records, family profiles, enemy tactics and reference material including the original film. All eight profiles open the full artwork, including the crystal’s memory of young Kakeru.
- Saved the collection independently across runs and restored earned transmissions from earlier story checkpoints. Added tests for story content and collection persistence.

## Hoshi no Kiroku 2 · Phase 5

- Added six special drones to Story and Endless, from laser Snipers to Mirrors that copy your movements.
- Replaced the fifth wave of each story stage with a unique boss battle. Each boss has a weakness and briefly raises a shield before entering its second phase.
- Added attack warnings, boss HP, bilingual tactical hints and tests for drone behavior and boss battles.

## Hoshi no Kiroku 2 · Phase 4

- Added ECHO to Story and Endless. Press Q or click ECHO to replay eight seconds of movement, dashes, shots and EMP while flying independently.
- Added a mint-green hologram, distinct projectiles and EMP, a firing timeline, an activation sound and a bilingual field test log.
- Preserved the 30-second cooldown across waves and story checkpoints. Added tests for replay timing, combat, pause and earlier saves.

## Hoshi no Kiroku 2 · Phase 3

- Added six orbital backdrops, animated dust, aurora and satellite details. Endless cycles through the same locations.
- Rebuilt the fighter, drone armor, projectile trails and crystal core. Added impact debris, EMP arcs, gravity currents and critical core feedback.
- Added a persistent reduced-effects option, paused visual timers and battle rendering tests.

## Hoshi no Kiroku 2 · Phase 2

- Added a six-stage story route with 30 waves, distinct formations, stage repairs and final results.
- Added a versioned local story save, checkpoint preview, retry and overwrite confirmation. Endless stays independent.
- Added bilingual flight progress, stage reports and automated progression and storage tests.

## Hoshi no Kiroku 2 · Phase 1

- Introduced the orbital title screen, bilingual prologue, signal archive and the first incoming message.
- Added direct access to Endless, audio and pilot settings, keyboard navigation and in-page resume.
- Separated scores and settings from the original game.

# Hoshi no Kiroku · Original game

## 2026-08-30

- Added a Japanese / English switch below the title and localized the title screen, game HUD, status messages, overlays, weapons, and upgrade choices.
- Saved the selected display language in the browser for future visits.
- Moved normal and spread shot origins from the ship center to the triangular ship nose.
- Added `LICENSE.md` for personal, non-commercial use.
- Added `LICENSE.en.md` as an English translation, with language-switch links between both versions.
- Permitted non-commercial screenshots and use in regular school classes.
- Added `THIRD_PARTY_NOTICES.md` for Pixabay audio and Google Fonts.
- Added `THIRD_PARTY_NOTICES.en.md` and language-switch links for third-party notices.
- Added copyright and license references to the source files and documentation.

## 2026-07-04

- Updated `README.md` with story section images and table formatting.
- Added the following image assets under `assets/images/`:
  - `2026-07-03-175205.jpg`
  - `star_1.jpg`
  - `star_2.jpg`
  - `star_3.jpg`
  - `star_4.jpg`
