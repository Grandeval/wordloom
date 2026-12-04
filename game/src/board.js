// Wordloom's board: the 5x5 loom of letter tiles, the path the player is
// weaving, and the refill that drops fresh letters in after a word is woven
// out. The board knows nothing about drawing or input; it only holds tiles
// and answers questions about them.
import { BOARD_SIZE, LETTER_BAG } from './config.js';
import { drawLetter, isWord, makeRng } from './words.js';

/** One tile: its letter, its point value, and how far it has fallen in. */
function makeTile(letter, points) {
  return { letter, points, drop: 0, born: 0 };
}

/** Build a fresh board from a seed. */
export function makeBoard(seed, pointsOf) {
  const rng = makeRng(seed);
  const tiles = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    const line = [];
    for (let col = 0; col < BOARD_SIZE; col++) {
      line.push(makeTile(drawLetter(rng, LETTER_BAG), 0));
    }
    tiles.push(line);
  }
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      tiles[row][col].points = pointsOf(tiles[row][col].letter);
    }
  }
  return { tiles, rng, seed };
}

/** Overwrite the board with fixed letters, row by row, for a staged shot. */
export function setBoardLetters(board, rows, pointsOf) {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const letter = rows[row][col];
      board.tiles[row][col] = makeTile(letter, pointsOf(letter));
    }
  }
}

/** The letter at a cell, or null outside the board. */
export function tileAt(board, row, col) {
  if (row < 0 || col < 0 || row >= BOARD_SIZE || col >= BOARD_SIZE) return null;
  return board.tiles[row][col];
}

/** Two cells touch when they are neighbours in any of the 8 directions. */
export function touches(a, b) {
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1
    && !(a.row === b.row && a.col === b.col);
}

/** True when the cell is already part of the path being woven. */
export function inPath(path, row, col) {
  return path.some((cell) => cell.row === row && cell.col === col);
}

/** Find up to `limit` words woven on the board, each at least `minLength`
 *  letters, by depth-first search over touching tiles. The game uses it to
 *  make sure a fresh loom always has words worth weaving. */
export function findWordPaths(board, minLength = 3, limit = 5) {
  const dirs = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const found = [];
  const stack = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) stack.push([{ row, col }]);
  }
  while (stack.length > 0 && found.length < limit) {
    const path = stack.pop();
    const word = pathWord(board, path);
    if (word.length >= minLength && isWord(word)) {
      found.push({ word, path });
      continue;
    }
    if (word.length >= 7) continue;
    const last = path[path.length - 1];
    for (const [dr, dc] of dirs) {
      const row = last.row + dr;
      const col = last.col + dc;
      if (row < 0 || col < 0 || row >= BOARD_SIZE || col >= BOARD_SIZE) continue;
      if (inPath(path, row, col)) continue;
      stack.push([...path, { row, col }]);
    }
  }
  return found;
}

/** The word spelled by a path, reading its tiles in order. */
export function pathWord(board, path) {
  return path.map((cell) => board.tiles[cell.row][cell.col].letter).join('');
}
/** The points of a path: the sum of its tiles' values. */
export function pathPoints(board, path) {
  return path.reduce((sum, cell) => sum + board.tiles[cell.row][cell.col].points, 0);
}

/** Weave a word out: remove its tiles, let the tiles above fall, and draw
 *  fresh letters in at the top. Returns the letters that fell in. */
export function weaveOut(board, path, pointsOf) {
  const used = new Set(path.map((cell) => `${cell.row},${cell.col}`));
  const fresh = [];
  for (let col = 0; col < BOARD_SIZE; col++) {
    // Collect the survivors in this column, bottom first.
    const survivors = [];
    for (let row = BOARD_SIZE - 1; row >= 0; row--) {
      if (!used.has(`${row},${col}`)) survivors.push(board.tiles[row][col]);
    }
    // Fresh letters drop in at the top, one per woven-out tile.
    const needed = BOARD_SIZE - survivors.length;
    const newcomers = [];
    for (let i = 0; i < needed; i++) {
      const letter = drawLetter(board.rng, LETTER_BAG);
      newcomers.push(letter);
    }
    // Rebuild the column: newcomers on top, survivors below.
    const column = [];
    for (let i = 0; i < needed; i++) {
      const tile = makeTile(newcomers[i], pointsOf(newcomers[i]));
      tile.drop = 1;
      column.push(tile);
    }
    for (const tile of survivors.reverse()) column.push(tile);
    for (let row = 0; row < BOARD_SIZE; row++) {
      board.tiles[row][col] = column[row];
    }
    fresh.push(...newcomers);
  }
  return fresh;
}
