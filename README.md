# Wordloom — weave words, keep the thread alive

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Grandeval/wordloom/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Grandeval/wordloom/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

> NOTE FOR THE PUBLISHER: the rank and reward badges above assume the repo is
> `Grandeval/wordloom`. If the repo is created under a different owner or name,
> update the two badge URLs to match before submitting.

Wordloom is a small, complete, original word game that runs in desktop Chrome
from static files, with no install and no network.

## The game

A 5×5 loom of letter tiles. Click touching tiles to weave a word of 3 or more
letters, then press **Weave** (or Enter). Woven tiles fall out and fresh
letters drop in, so the loom keeps changing.

**The twist — the thread:** after your first word, every next word must
contain the **thread letter** — the last letter of the word you just wove.
A word that keeps the thread grows your **chain**, and the chain multiplies
its points: chain ×2 pays double, chain ×3 pays triple. A round is 10 woven
words; the end screen shows your score, best word and longest chain.

## Controls

- Mouse: click tiles to weave a word (tiles must touch, any direction)
- Enter: weave the word · Esc / Backspace: clear the path · M: mute sound
- Buttons on screen: Weave, Clear, How to Play, Sound on/off

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: every file the game loads lives under `game/`.

## Layout

- `game/index.html` — the page shell
- `game/src/main.js` — game state, rules and the loop
- `game/src/board.js` — the loom: tiles, paths, refill
- `game/src/words.js` — the word list and the seeded letter draw
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — tiny synthesized sounds (Web Audio, no files)
- `game/src/shots.js` — `?shot=start|play|end` screenshot presets
- `game/src/config.js` — colours, scoring and board constants
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `screenshots/` — 4 real renders of the game in a browser

Built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
($100, 10 paid places).
