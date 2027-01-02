# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A monorepo for small games that run on a phone. The game ideas live in `README.md` as a todo list, grouped by how long each takes (one evening, a weekend, or longer). Tick a game off there when it ships.

Each game picks its own stack. Ask before you choose one for a new game, then record it below.

### Games

- **Pocket Dungeon** (`pocket-dungeon/`): plain HTML, CSS and JS. No build step, no dependencies, no tests yet.
  - Run: `cd pocket-dungeon && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on a phone on the same Wi-Fi (`ipconfig getifaddr en0` prints the Mac's IP).
- **Gator Grab Auto 6** (`pocket-heist/`): a Florida-crime parody re-skin of Pocket Dungeon. Same stack: plain HTML, CSS and JS, no build step. Its storage keys start `pocket-heist.`, kept separate from Pocket Dungeon's.
  - Run: `cd pocket-heist && python3 -m http.server 8000`, then open it on a phone the same way.
- **Trail Ultra Manager** (`trail-ultra/`): plain HTML, CSS and JS, no build step. One effort choice per leg (Easy, Steady or Push) against stamina and a race cutoff. Storage keys (when added) start `trail-ultra.`.
  - Run: `cd trail-ultra && python3 -m http.server 8000`, then open it on a phone the same way.
- **Elder Scrolls Down** (`elder-scrolls-down/`): plain HTML, CSS and JS. No build step, no dependencies, no tests yet. Uses real page scroll; speed is read from `scrollY` each frame.
  - Run: `cd elder-scrolls-down && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone.
- **Dough or Die** (`dough-or-die/`): plain HTML, CSS and JS. No build step, no dependencies, no tests yet. Spin is the angle swept around the pad's centre (pointer events).
  - Run: `cd dough-or-die && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone.
- **Hole Foods** (`hole-foods/`): plain HTML, CSS and JS plus Three.js r180, bundled in `hole-foods/lib/`. No build step, no tests yet. Falling items are faked with simple maths, not a physics engine. Storage keys (when added) start `hole-foods.`.
  - Run: `cd hole-foods && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone.
- **Beast Intentions** (`beast-intentions/`): a bitmap monster-hunting RPG. Plain HTML, CSS and JS modules, no build step, no dependencies. All art is drawn in code (`pixel.js`, `art-*.js`); monster rules are in `monsters.js`. New files must also be added to the offline list in `sw.js`. Storage key: `beast-intentions.save`.
  - Run: `cd beast-intentions && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone.
  - Analytics: `analytics.js` sends GA4 events, all starting `bi_`, to the same property as Gator Grab Auto. Only the published copy sends (or any copy with `?debug`). Bump `VERSION` there with each release.
  - Undo one feature: `node revert.mjs <commit>` from the game folder. It merges word by word, because plain `git revert` often conflicts on the long lines.
  - Balance check after changing a monster: `node sim.mjs` (a player who knows the tricks should win, a random one should struggle).
- **The Pun Is Mightier** (`pun-is-mightier/`): an insult-duelling RPG. Plain HTML, CSS and JS modules, no build step, no dependencies. Puppets are SVG drawn in code (`puppets.js`), slapstick is in `moves.js`, insults and comebacks in `lines.js`, wordplay puzzles in `tricks.js`, foes and areas in `foes.js`, the last boss in `finale.js`. Rules are in `duel.js`, with no drawing. Each comeback must answer both its everyday jab and its boss line. New files must also be added to the offline list in `sw.js`. Raise `V` in `game.js` if line ids change. Storage key: `pun-is-mightier.save`.
  - Run: `cd pun-is-mightier && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone. Add `?fast` to skip the waiting when testing.
  - Analytics: `analytics.js` sends GA4 events, all starting `pm_`, to the shared property. Only the published copy sends (or any copy with `?debug`). Bump `VERSION` there with each release.
  - Music: `music.js` is a live band made in code, with one tune per area and per boss, keyed by their ids in `TUNES`. The user wants it to sound like a real band, never like an old console. `setMood` changes it with the duel.
  - Balance check after changing a foe or a line: `node sim.mjs` (it plays all 20 foes: a careful player should need one to three tries each, a guesser should struggle).
- **Half Past Here** (`half-past-here/`): a puzzle where time is a place. Plain HTML, CSS and JS modules, no build step, no dependencies. The hour runs in a straight line from the left edge (`A`) to the right edge (`B`). Rules, solver and day maker are in `core.js`, the WebGL shader in `scene.js`, story days in `levels.js`, screens and the map in `game.js`. The safe-hours rule exists twice, in `safe()` and in the shader's `open()`: change both together. New files must also be added to the offline list in `sw.js`. Storage key: `half-past-here.save`.
  - Run: `cd half-past-here && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone. Add `?test` to unlock every day and get `hp.auto()`, which plays the current day.
  - Analytics: `analytics.js` sends GA4 events, all starting `hp_`, to the shared property. Only the published copy sends (or any copy with `?debug`). Bump `VERSION` there with each release.
  - After changing a rule or a day: `node check.mjs` (about 10 seconds) proves every day and its letter can be won. `days.js` is written by `node bake.mjs`.
- **The Lesser of Two Evils** (`lesser-evils/`): a 2.5D platform RPG with two lanes. Plain HTML, CSS and JS modules plus Three.js r180, bundled in `lesser-evils/lib/`. No build step. Every shrine offers two powers: you take one, and your twin, the last boss, keeps the other. So each power in `data.js` needs both a `cast()` or `sheet()` effect for you and a `MOVES` or `dressTwin()` effect for the twin. Rules are in `world.js` and `foes.js` (no drawing), stages in `level.js`, your numbers in `stats.js`, drawing in `view.js`, `models.js` and `scenery.js`. The user wants a bitmap look and fantasy characters, not insects; ids like `snout`, `dew` and `aphid` are left over from an insect theme. New files must also be added to the offline list in `sw.js`. Storage key: `lesser-evils.save`.
  - Run: `cd lesser-evils && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone. Add `?test` to unlock every stage and get `lw.bot()`, which plays for you.
  - Look: `PIXELS` in `view.js` sets how chunky the picture is. `pixel.ttf` is written by `node font.mjs`; `icons.js` turns emoji into bitmaps.
  - Analytics: `analytics.js` sends GA4 events, all starting `le_`, to the shared property. Only the published copy sends (or any copy with `?debug`). Bump `VERSION` there with each release.
  - After changing a rule, foe or stage: `node sim.mjs 24 .35` plays 24 whole runs with a clumsy player. Every stage should be done 24/24.
- **Udder Chaos** (`udder-chaos/`): a knockout milking game for 2 to 4 players on one phone laid flat. Plain HTML, CSS and JS modules, no build step, no dependencies. Rules are in `core.js` (no drawing), the cow and udder are SVG in `cow.js`, names and jokes in `lines.js`, the band in `sound.js`, the group photo in `photo.js`, screens and thumbs in `game.js`. All four corners must stay equal: same reach, ring order dealt afresh each bar, and words turned to face each player. A bowl must never need more than 20 pulls. The cows are glamorous and feminine, and the sound should be soft and organic, never beepy. Sounds are real recordings in `sounds/` (licences in `sounds/CREDITS.md`; keep the credit line on the title screen). One tap must always be enough to start a round. The cow's SVG must be valid XML (no repeated attributes), because the photo loads it as an image. New files must also be added to the offline list in `sw.js`. Storage key: `udder-chaos.mute`.
  - Run: `cd udder-chaos && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone. The camera needs https, so photo mode only works on the published copy or on `localhost`. Add `?test` to get `uc.quick(4)` (skips the names) and `uc.bots()` (plays every corner).
  - Analytics: `analytics.js` sends GA4 events, all starting `uc_`, to the shared property. Only the published copy sends (or any copy with `?debug`). Photos and names are never sent. Bump `VERSION` there with each release.
  - Balance check after changing a rule or a cow: `node sim.mjs` (equal players should win equally often in every corner).
- **Climb and Punishment** (`climb-and-punishment/`): a side-on platform RPG in one connected world of 188 rooms (22 of them secret) and eleven lands. Plain HTML, CSS and JS modules, no build step, no dependencies. Rules with no drawing: movement in `move.js`, the map maker in `world.js`, fights in `play.js`, levels, gear, merchants and saves in `hero.js`, all names and numbers in `data.js`. Drawing: sprites in `art.js` (the five upper lands' foes and bosses in `art-high.js`), the world in `draw.js`. Screens are in `ui.js`, the loop and what each event does in `game.js`. Villagers talk face to face: close-up faces with seven expressions are in `faces.js`, and every line they say is in `talk.js`, as are the convicts on the mountain who split or steal a chest with you, and the bosses, who ask how you plead before each fight (each villager loves one style of reply, kind, cheeky or blunt, and hates another). Catching outlaws from the wanted posters (`posters` in `hero.js`) wins companions (`PETS` in `data.js`, pixel maps in `art.js`). The village auction (`auction.js`, every third day) is bid against neighbours with secret limits, which their faces give away; keep its prices above what shops pay, or it becomes free money. Two ideas drive it: gold in your sack is multiplied by your nerve until you bank it or fall, and each merchant plays one fixed strategy you can work out. The look follows the user's reference picture (bright daylight, blue mountains, dark pines, cobbled earth); keep it unlike Beast Intentions. Today's Climb (`dailyHero` in `hero.js`) gives everyone the same hero, mountain and starting fire, one go a day, four minutes; nothing in it may depend on the player's own save or on `rnd()`. Each weekday has its own twist (`TWISTS` in `data.js`). The notice board also holds the village fund (`FUND`, a big gold sink drawn in the village) and reopened bosses (`EASE` in `play.js` keeps those winnable). Room ids are coordinates and are stored in saves, so never move a room: the upper lands (`UPPER` in `world.js`, levels 55 to 99, behind the Judge) use rows -1 to -10, and each has its own random stream, so changing one leaves the others alone. Each land hides five treasures (`VAULTS` and `hide()` in `world.js`, rewards in `SETS`); Today's Climb leaves out secrets and the upper lands (`plain`). The boss order is `ORDER` in `data.js`. Retrials open after The Final Bill. Far scenery is painted in small slices (`slow` in `draw.js`), or phones stutter. Never tint a sprite by a smoothly changing amount (`tint` keeps every shade it makes). The lands above the Judge are made tougher in `spawn()` in `play.js` (`up`). The desktop help page (H or ?) is `help()` in `ui.js`: update it when a key, potion or relic changes. New files must also be added to the offline list in `sw.js`. The music is Game Boy style, which the user asked for here (unlike The Pun Is Mightier): four channels in `sound.js`, with hand-written tunes in `tunes.js`, one per land plus a boss theme. Storage keys: `climb-and-punishment.save`, and `climb-and-punishment.save.today` for a daily in progress.
  - Run: `cd climb-and-punishment && python3 -m http.server 8000`, then open `http://<mac-ip>:8000` on the phone. Add `?test` to get `cp.go('7,6', 9)`, which jumps to a room at a level.
  - Analytics: `analytics.js` sends GA4 events, all starting `cp_`, to the shared property. Only the published copy sends (or any copy with `?debug`). Open it once with `?me=1` to mark a device as the user's own (`?me=0` undoes it). Never name a parameter `source`, `medium` or `campaign`: GA reads those as its own. Bump `VERSION` there with each release.
  - After changing the map or movement: `node check.mjs` (about 30 seconds) proves every room and secret can be reached in all ten mountains, one boss stage at a time. Only proved seeds may go in `SEEDS`.
  - Balance check after changing a foe, weapon or price: `node sim.mjs journey .5` plays a whole game (run a few at once with different skills, .35 to .9). Every land should end `"won":true`. `node sim.mjs foes`, `bosses`, `weapons` and `merchants` check one part.

Requirements in the README that affect design:
- Daily Word Ladder must work offline, with the word list bundled in the app and a seeded puzzle each day.
- Idle Kampung needs progress to keep building while the app is closed.

## Development principles

- **Grill first.** For any feature build or change, run the `grill-me` skill (`.claude/skills/grill-me/SKILL.md`) before you write code.
- **Thin slices.** Make one small, playable change at a time. Each slice ends with a UAT step the user can do on their phone. Don't start the next slice until the user confirms this one.
- **Stop at UAT.** After a slice, tell the user how to test it, then wait. Don't keep building on work that hasn't been tested.
- **Read narrowly.** Open only the files the slice touches. Use grep and line ranges, not whole-repo reads.
- **Small diffs.** Change only what the slice needs: no drive-by refactors, no speculative abstractions, no shared code until a second game actually needs it.
- **One game per folder.** Keep each game self-contained so context stays small.
- **Commit per slice** once the user passes UAT, so a bad slice is a cheap revert.
- **Fix, don't flail.** If a fix fails twice, stop and explain what you tried instead of trying more guesses.

## Communication style

- **Be concise.** No padding, and no recap of what was just said. Get to the point.
- **Use plain language.**
- **Cite concrete sources.** Give file paths with line numbers (`path:line`), command output or links.
- **Ask if unclear.**
