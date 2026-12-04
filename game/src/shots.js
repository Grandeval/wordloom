// Wordloom's screenshot presets: ?shot=start, ?shot=play or ?shot=end on the
// page URL stages a fixed, readable state for a screenshot — the how-to
// screen, a round in progress with a word half-woven, or the round's end.
// A ?seed= number keeps the board behind the staged state deterministic.
import { setBoardLetters } from './board.js';

// A staged board for the play shot, with FLOWER woven across the top rows.
const PLAY_BOARD = [
  ['F', 'L', 'O', 'W', 'S'],
  ['A', 'R', 'W', 'E', 'T'],
  ['P', 'I', 'E', 'R', 'N'],
  ['D', 'O', 'G', 'C', 'A'],
  ['M', 'U', 'N', 'K', 'Y'],
];

// The tiles of FLOWER, in weaving order.
const FLOWER_PATH = [
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  { row: 0, col: 2 },
  { row: 1, col: 2 },
  { row: 2, col: 2 },
  { row: 2, col: 3 },
];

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
    state.path = FLOWER_PATH.map((cell) => ({ ...cell }));
    state.threadLetter = 'E';
    state.chain = 2;
    state.score = 32;
    state.wordsLeft = 8;
    state.wordsPlayed = [
      { word: 'GARDEN', points: 8, chain: 1 },
      { word: 'MEADOW', points: 24, chain: 2 },
    ];
    state.feedback = {
      text: 'MEADOW woven! +24 pts — chain ×2',
      kind: 'good',
      until: Number.MAX_SAFE_INTEGER,
    };
  } else if (shot === 'end') {
    state.screen = 'end';
    state.score = 225;
    state.longestChain = 4;
    state.bestWord = { word: 'RAINBOW', points: 48 };
    state.wordsPlayed = [
      { word: 'GARDEN', points: 8, chain: 1 },
      { word: 'MEADOW', points: 24, chain: 2 },
      { word: 'FLOWER', points: 36, chain: 3 },
      { word: 'RAINBOW', points: 48, chain: 4 },
      { word: 'BRIDGE', points: 10, chain: 1 },
      { word: 'CASTLE', points: 16, chain: 2 },
      { word: 'LANTERN', points: 21, chain: 3 },
      { word: 'WHISPER', points: 30, chain: 2 },
      { word: 'JOURNEY', points: 17, chain: 1 },
      { word: 'MYSTERY', points: 15, chain: 1 },
    ];
  }
}
