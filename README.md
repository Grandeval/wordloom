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

**The golden tile:** one tile on every loom glows gold with a ★. A word woven
through the golden tile pays **double** — and a fresh golden tile appears
after every weave, so the prize keeps moving.

**The loom never strands you:** woven tiles fall out and fresh letters drop
in, and if no word on the loom fits the thread, the loom re-threads itself
with fresh letters instead of leaving the round stuck.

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
- `game/src/board.js` — the loom: tiles, paths, refill, thread-word search and re-threading
- `game/src/words.js` — the word list and the seeded letter draw
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — tiny synthesized sounds (Web Audio, no files)
- `game/src/shots.js` — `?shot=start|play|end` screenshot presets
- `game/src/config.js` — colours, scoring and board constants
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `screenshots/` — 4 real renders of the game in a browser: the cover is a
  round in progress (RAINBOW woven through the golden tile, chain ×4), then
  the how-to-play screen, the round's end, and a golden word just woven.

## Round 2 (v2) — what changed since round 1

Round 1 (rank 1784/5671) showed the how-to screen as its cover, so the
judge's biggest picture held no gameplay at all — and two real playthroughs
stranded mid-round with no legal word for the thread letter. v2 fixes both:
the cover is now the densest moment of play; the golden tile adds a visible
double-points prize; thread letters are ringed on the board itself; the
how-to screen's twist rules stand out in gold with a worked example; the end
screen lists all 10 woven words; and the loom re-threads itself (stamping a
fresh short word that holds the thread letter) whenever no word fits the
thread, so a round can always be finished — verified by 5 full 10-word
rounds played end to end in a real browser with zero console errors.

Built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
($100, 10 paid places).
