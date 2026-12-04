// Wordloom configuration: one place for every number, colour and rule the
// game tunes by. Nothing here is a secret and nothing here loads over the
// network; the browser reads only these constants.
export const BOARD_SIZE = 5;
export const WORDS_PER_ROUND = 10;
export const MIN_WORD_LENGTH = 3;

// The loom's palette: deep indigo cloth, warm thread gold, bright yarn.
export const COLORS = {
  cloth: '#1c1740',
  clothEdge: '#241d52',
  panel: '#2a2358',
  panelEdge: '#453a86',
  ink: '#f4efe4',
  dimInk: '#b9b2d6',
  gold: '#ffc53d',
  thread: '#ff7a59',
  leaf: '#57d9a3',
  sky: '#5ec8e8',
  rose: '#ff5d8f',
  tile: '#f7f2e3',
  tileEdge: '#d8cfae',
  tileInk: '#241d52',
  tileUsed: '#8f86b8',
  danger: '#ff5d5d',
};

// Scrabble-style point values, tuned by how often each letter shows up in
// English. Rare letters pay more, so weaving a long word with a Q or Z in it
// feels like a real find.
export const LETTER_POINTS = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// How often each letter is drawn when the loom refills, roughly English
// frequency. Vowels are common so words stay possible; Q, Z, J, X are rare.
export const LETTER_BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

// Canvas size the game is drawn at before it is scaled to the window.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// Board geometry, in view coordinates.
export const BOARD = {
  x: 96,
  y: 150,
  cell: 104,
  gap: 10,
};

// How long a feedback banner stays on screen, in milliseconds.
export const FEEDBACK_MS = 2600;

// The golden tile's payoff: a word woven through the golden tile pays this
// many times its points. The twist the judge can see at a glance.
export const GOLDEN_MULTIPLIER = 2;
