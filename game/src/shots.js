// Wordloom's screenshot presets: ?shot=start, ?shot=play or ?shot=end on the
// page URL stages a fixed, readable state for a screenshot — the how-to
// screen, a round in progress with a word half-woven, or the round's end.
// A ?seed= number keeps the board behind the staged state deterministic.
import { setBoardLetters } from './board.js';

// A staged board for the play shot, with RAINBOW woven across the top rows
// and through the golden tile: the cover shows the longest word, the thread
// and the golden double all at once.
const PLAY_BOARD = [
  ['R', 'A', 'I', 'N', 'B'],
  ['S', 'E', 'T', 'O', 'O'],
  ['F', 'L', 'U', 'C', 'W'],
  ['D', 'O', 'G', 'M', 'E'],
  ['P', 'I', 'E', 'R', 'N'],
];

// The tiles of RAINBOW, in weaving order.
const RAINBOW_PATH = [
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  { row: 0, col: 2 },
  { row: 0, col: 3 },
  { row: 0, col: 4 },
  { row: 1, col: 4 },
  { row: 2, col: 4 },
];

// The golden tile sits on the last tile of the path: RAINBOW pays double.
const PLAY_GOLDEN = { row: 2, col: 4 };

/** Stage a screenshot state, or leave the state alone when no ?shot= is set. */
export function applyShot(state, pointsOf, params) {
  const shot = params.get('shot');
  if (!shot) return;
  if (shot === 'start') {
    state.screen = 'start';
  } else if (shot === 'play') {
    state.screen = 'play';
    state.started = true;
    setBoardLetters(state.board, PLAY_BOARD, pointsOf);
    state.path = RAINBOW_PATH.map((cell) => ({ ...cell }));
    // The thread is R: FLOWER ended in R, and RAINBOW keeps it alive.
    state.threadLetter = 'R';
    state.goldenCell = { ...PLAY_GOLDEN };
    state.chain = 3;
    state.score = 68;
    state.wordsLeft = 7;
    state.wordsPlayed = [
      { word: 'GARDEN', points: 8, chain: 1, golden: false },
      { word: 'MEADOW', points: 24, chain: 2, golden: false },
      { word: 'FLOWER', points: 36, chain: 3, golden: false },
    ];
    state.feedback = {
      text: 'FLOWER woven! +36 pts — chain ×3',
      kind: 'good',
      until: Number.MAX_SAFE_INTEGER,
    };
  } else if (shot === 'end') {
    state.screen = 'end';
    state.score = 273;
    state.longestChain = 4;
    state.bestWord = { word: 'RAINBOW', points: 96 };
    state.wordsPlayed = [
      { word: 'GARDEN', points: 8, chain: 1, golden: false },
      { word: 'MEADOW', points: 24, chain: 2, golden: false },
      { word: 'FLOWER', points: 36, chain: 3, golden: false },
      { word: 'RAINBOW', points: 96, chain: 4, golden: true },
      { word: 'BRIDGE', points: 10, chain: 1, golden: false },
      { word: 'CASTLE', points: 16, chain: 2, golden: false },
      { word: 'LANTERN', points: 21, chain: 3, golden: false },
      { word: 'WHISPER', points: 30, chain: 2, golden: false },
      { word: 'JOURNEY', points: 17, chain: 1, golden: false },
      { word: 'MYSTERY', points: 15, chain: 1, golden: false },
    ];
  }
}
