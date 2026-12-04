// Wordloom's brain: the game state, the rules, and the loop. A round is ten
// woven words. The first word starts the thread; every word after it must
// contain the thread letter — the last letter of the previous word — and each
// word that keeps the thread grows the chain, which multiplies its points.
// Woven tiles fall out and fresh letters drop in.
import { FEEDBACK_MS, GOLDEN_MULTIPLIER, LETTER_POINTS, MIN_WORD_LENGTH, WORDS_PER_ROUND } from './config.js';
import { findWordPaths, hasWordWithLetter, inPath, makeBoard, pathPoints, pathWord, pickGoldenCell, stampThreadWord, tileAt, touches, weaveOut } from './board.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { isWord } from './words.js';
import { isMuted, playFinish, playPick, playReject, playWeave, toggleMute } from './audio.js';

const pointsOf = (letter) => LETTER_POINTS[letter] ?? 1;

function newState(seed) {
  // A fresh loom must be worth weaving: keep drawing boards until one holds
  // at least three words, so a round never starts on a barren board.
  let board = makeBoard(seed, pointsOf);
  let tries = 0;
  while (findWordPaths(board, 3, 3).length < 3 && tries < 25) {
    tries += 1;
    board = makeBoard(seed + tries * 7919, pointsOf);
  }
  const state = {
    screen: 'start',
    started: false,
    board,
    path: [],
    score: 0,
    chain: 0,
    longestChain: 0,
    threadLetter: null,
    // One golden tile per round, re-picked after every weave: a word woven
    // through it pays double, so the loom always holds a prize to reach for.
    goldenCell: pickGoldenCell(board),
    wordsLeft: WORDS_PER_ROUND,
    wordsPlayed: [],
    bestWord: null,
    feedback: null,
    hoverCell: null,
    muted: isMuted(),
    seed,
  };
  return state;
}

function setFeedback(state, text, kind) {
  state.feedback = { text, kind, until: performance.now() + FEEDBACK_MS };
}

/** Pick a tile: extend the path, or step back when it is the last tile. */
function onTile(state, cell) {
  if (state.screen !== 'play') return;
  const tile = tileAt(state.board, cell.row, cell.col);
  if (!tile) return;
  const last = state.path[state.path.length - 1];
  if (last && last.row === cell.row && last.col === cell.col) {
    state.path.pop();
    return;
  }
  if (inPath(state.path, cell.row, cell.col)) return;
  if (state.path.length > 0 && !touches(last, cell)) {
    setFeedback(state, 'Tiles must touch — pick a neighbour of the last tile.', 'bad');
    playReject();
    return;
  }
  state.path.push({ row: cell.row, col: cell.col });
  playPick(state.path.length);
}

/** After a weave, make sure the loom still holds a word the thread allows.
 *  A barren loom is redrawn with fresh letters, so a round can never strand
 *  the player with no legal word; returns true when the loom was re-threaded. */
function ensurePlayable(state, pointsOf) {
  const thread = state.threadLetter;
  for (let tries = 0; tries < 40; tries++) {
    // An exact check: the loom is re-threaded only when NO word on it holds
    // the thread letter — sampling the first few words found is not enough.
    const ok = thread
      ? hasWordWithLetter(state.board, thread)
      : findWordPaths(state.board, 3, 3).length > 0;
    if (ok) return tries > 0;
    // Thread a fresh word holding the thread letter onto the loom, so the
    // round continues with the board mostly intact — no full redraw.
    if (thread && stampThreadWord(state.board, thread, pointsOf)) return true;
    state.board = makeBoard(
      (state.seed + (WORDS_PER_ROUND - state.wordsLeft) * 104729 + tries * 7919) >>> 0,
      pointsOf);
  }
  return true;
}

/** Weave the word on the path, if it passes every rule. */
function weaveWord(state) {
  if (state.screen !== 'play') return;
  if (state.path.length === 0) return;
  const word = pathWord(state.board, state.path);
  if (word.length < MIN_WORD_LENGTH) {
    setFeedback(state, `Too short — weave at least ${MIN_WORD_LENGTH} letters.`, 'bad');
    playReject();
    return;
  }
  if (state.threadLetter && !word.includes(state.threadLetter)) {
    setFeedback(state, `The thread is ${state.threadLetter} — your word must contain it.`, 'bad');
    playReject();
    return;
  }
  if (!isWord(word)) {
    setFeedback(state, `${word} is not in the word list — try another weave.`, 'bad');
    playReject();
    return;
  }
  const base = pathPoints(state.board, state.path);
  const chain = state.chain + 1;
  // A word woven through the golden tile pays double — the loom's prize.
  const usesGolden = state.goldenCell
    && state.path.some((cell) => cell.row === state.goldenCell.row
      && cell.col === state.goldenCell.col);
  const earned = base * chain * (usesGolden ? GOLDEN_MULTIPLIER : 1);
  state.chain = chain;
  state.longestChain = Math.max(state.longestChain, chain);
  state.score += earned;
  state.threadLetter = word[word.length - 1];
  state.wordsPlayed.push({ word, points: earned, chain, golden: usesGolden });
  if (!state.bestWord || earned > state.bestWord.points) {
    state.bestWord = { word, points: earned };
  }
  state.wordsLeft -= 1;
  weaveOut(state.board, state.path, pointsOf);
  state.path = [];
  // A loom with no word for the thread is re-threaded with fresh letters,
  // and the golden tile is picked again on the loom that stays.
  const rethreaded = ensurePlayable(state, pointsOf);
  state.goldenCell = pickGoldenCell(state.board);
  playWeave(chain);
  if (state.wordsLeft <= 0) {
    state.screen = 'end';
    state.feedback = null;
    playFinish();
  } else {
    setFeedback(state,
      `${word} woven! +${earned} pts — chain ×${chain}`
      + (usesGolden ? ' · GOLDEN ×2' : '')
      + (rethreaded ? ' · loom re-threaded!' : ''),
      'good');
  }
}

/** One button press from the screen or the keyboard. */
function onButton(state, id) {
  if (id === 'mute') {
    state.muted = toggleMute();
    return;
  }
  if (id === 'start') {
    if (state.started && state.screen === 'start' && state.wordsLeft < WORDS_PER_ROUND) {
      state.screen = 'play';
    } else {
      const fresh = newState((Math.random() * 2147483647) | 0);
      Object.assign(state, fresh, { screen: 'play', started: true });
    }
    return;
  }
  if (id === 'again') {
    const fresh = newState((Math.random() * 2147483647) | 0);
    Object.assign(state, fresh, { screen: 'play', started: true });
    return;
  }
  if (id === 'howto') {
    state.screen = 'start';
    return;
  }
  if (id === 'weave') weaveWord(state);
  else if (id === 'clear') state.path = [];
}

/** Boot the game: build the state, stage a screenshot when asked, wire input,
 *  and paint every animation frame. */
function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') ?? Date.now() % 2147483647) || 7;
  const state = newState(seed);
  applyShot(state, pointsOf, params);
  // A read-only handle for automated checks and screenshots: lets a test
  // driver read the board and click real tiles. It changes nothing in play.
  window.__wordloom = state;
  attachInput(canvas, state, {
    onTile: (cell) => onTile(state, cell),
    onButton: (id) => onButton(state, id),
  });
  const status = document.getElementById('status');
  const loop = () => {
    draw(ctx, state, performance.now());
    if (status) {
      const word = state.path.length > 0 ? pathWord(state.board, state.path) : '';
      status.textContent = state.screen === 'play'
        ? `Score ${state.score}. ${state.wordsLeft} words left.`
          + (state.threadLetter ? ` Thread letter ${state.threadLetter}.` : '')
          + (word ? ` Weaving ${word}.` : '')
        : state.screen === 'end'
          ? `Round complete. Final score ${state.score}.`
          : 'Wordloom. Press Start to weave words.';
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

boot();
