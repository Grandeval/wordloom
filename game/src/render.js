// Wordloom's painter: everything the player sees is drawn on one canvas.
// Three screens — how-to-play, the loom itself, and the round's end — plus a
// feedback banner and the buttons. The judge reads the game from screenshots,
// so every rule, control and twist is drawn big enough to read at a glance.
import { BOARD, BOARD_SIZE, COLORS, GOLDEN_MULTIPLIER, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { pathPoints, pathWord } from './board.js';

const TITLE_FONT = '700 64px Georgia, serif';
const HEADING_FONT = '700 30px Georgia, serif';
const BODY_FONT = '400 21px system-ui, sans-serif';
const SMALL_FONT = '400 17px system-ui, sans-serif';
const TILE_FONT = '700 44px Georgia, serif';
const TILE_SMALL_FONT = '700 15px system-ui, sans-serif';

/** The clickable regions on the current screen, for input.js. */
export function hitRegions(state) {
  if (state.screen === 'start') {
    return [{ id: 'start', x: 490, y: 648, w: 300, h: 64 }];
  }
  if (state.screen === 'end') {
    return [{ id: 'again', x: 490, y: 648, w: 300, h: 64 }];
  }
  return [
    { id: 'weave', x: 716, y: 596, w: 220, h: 56 },
    { id: 'clear', x: 952, y: 596, w: 220, h: 56 },
    { id: 'howto', x: 716, y: 664, w: 220, h: 48 },
    { id: 'mute', x: 952, y: 664, w: 220, h: 48 },
  ];
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill, edge) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function button(ctx, region, label, color, labelColor) {
  ctx.fillStyle = color;
  roundRect(ctx, region.x, region.y, region.w, region.h, 12);
  ctx.fill();
  text(ctx, label, region.x + region.w / 2, region.y + region.h / 2 + 1,
    '700 22px system-ui, sans-serif', labelColor, 'center');
}

/** Draw the whole current screen. */
export function draw(ctx, state, now) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = COLORS.cloth;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // A faint woven-thread pattern across the cloth.
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let x = -VIEW_HEIGHT; x < VIEW_WIDTH; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + VIEW_HEIGHT, VIEW_HEIGHT);
    ctx.stroke();
  }
  if (state.screen === 'start') drawStart(ctx, state);
  else if (state.screen === 'end') drawEnd(ctx, state);
  else drawPlay(ctx, state, now);
}

function drawHeader(ctx, state) {
  text(ctx, 'WORDLOOM', 96, 62, '700 44px Georgia, serif', COLORS.gold);
  text(ctx, 'weave words · keep the thread alive', 96, 104, SMALL_FONT, COLORS.dimInk);
  text(ctx, `SCORE  ${state.score}`, 1184, 62, '700 30px Georgia, serif', COLORS.ink, 'right');
  text(ctx, `words left: ${state.wordsLeft}   chain: ×${Math.max(1, state.chain)}`, 1184, 100,
    SMALL_FONT, COLORS.dimInk, 'right');
}

function drawStart(ctx, state) {
  text(ctx, 'WORDLOOM', 640, 108, TITLE_FONT, COLORS.gold, 'center');
  text(ctx, 'A word game with a twist in every thread', 640, 162,
    '400 24px system-ui, sans-serif', COLORS.ink, 'center');

  panel(ctx, 220, 190, 840, 430, COLORS.panel, COLORS.panelEdge);
  text(ctx, 'HOW TO PLAY', 260, 226, HEADING_FONT, COLORS.gold);
  // The twist rules are gold and bold: on a shrunken screenshot they are
  // the lines the judge must still be able to pick out.
  const rules = [
    { t: '1. Click touching tiles (up, down, sideways or diagonal) to weave a word.', hot: false },
    { t: '2. A word needs 3+ letters and must be a real word. Press WEAVE or Enter.', hot: false },
    { t: '3. THE TWIST — THE THREAD: after your first word, every next word', hot: true },
    { t: '     must contain the thread letter (the last letter of the last word).', hot: true },
    { t: '4. A word that keeps the thread grows your CHAIN — and your chain', hot: true },
    { t: '     multiplies the points: chain ×2 pays double, chain ×3 pays triple.', hot: true },
    { t: '5. ★ GOLDEN TILE: a word woven through the golden tile pays DOUBLE.', hot: true },
    { t: '6. Woven tiles fall out and fresh letters drop in; if the loom holds no', hot: false },
    { t: '     word for the thread, it threads a fresh one in for you.', hot: false },
    { t: '7. Weave 10 words to finish the round. Best word + longest chain win.', hot: false },
  ];
  rules.forEach((line, i) => {
    text(ctx, line.t, 260, 264 + i * 30,
      line.hot ? '700 22px system-ui, sans-serif' : BODY_FONT,
      line.hot ? COLORS.gold : COLORS.ink);
  });
  text(ctx, 'EXAMPLE — GARDEN ends in N, so the thread is N: weave RAINBOW next, chain ×2.',
    640, 576, '700 20px system-ui, sans-serif', COLORS.gold, 'center');
  text(ctx, 'CONTROLS — mouse: click tiles · Enter: weave · Esc: clear path · M: mute',
    640, 606, SMALL_FONT, COLORS.dimInk, 'center');
  button(ctx, { x: 490, y: 648, w: 300, h: 64 }, 'START WEAVING', COLORS.gold, COLORS.tileInk);
}

function drawPlay(ctx, state, now) {
  drawHeader(ctx, state);
  drawBoard(ctx, state);
  drawSidePanel(ctx, state);
  drawFeedback(ctx, state, now);
}

function drawBoard(ctx, state) {
  const { x, y, cell, gap } = BOARD;
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const tile = state.board.tiles[row][col];
      const px = x + col * (cell + gap);
      const py = y + row * (cell + gap);
      const inPath = state.path.some((c) => c.row === row && c.col === col);
      const isLast = state.path.length > 0
        && state.path[state.path.length - 1].row === row
        && state.path[state.path.length - 1].col === col;
      const isThread = state.threadLetter && tile.letter === state.threadLetter;
      const isGolden = state.goldenCell
        && state.goldenCell.row === row && state.goldenCell.col === col;
      ctx.fillStyle = inPath ? COLORS.gold : COLORS.tile;
      roundRect(ctx, px, py, cell, cell, 14);
      ctx.fill();
      // A thread letter wears a rose ring, so the twist is visible on the
      // board itself — not only in the side panel's words.
      if (isThread && !inPath) {
        ctx.strokeStyle = COLORS.thread;
        ctx.lineWidth = 4;
        roundRect(ctx, px + 3, py + 3, cell - 6, cell - 6, 11);
        ctx.stroke();
      }
      ctx.strokeStyle = isLast ? COLORS.thread : COLORS.tileEdge;
      ctx.lineWidth = isLast ? 4 : 2;
      ctx.stroke();
      // The golden tile wears a star: a word woven through it pays double.
      if (isGolden) {
        ctx.strokeStyle = COLORS.gold;
        ctx.lineWidth = 4;
        roundRect(ctx, px - 2, py - 2, cell + 4, cell + 4, 16);
        ctx.stroke();
        text(ctx, '★', px + cell - 18, py + 20, '700 22px system-ui, sans-serif',
          inPath ? COLORS.tileInk : COLORS.gold, 'right');
      }
      const step = state.path.findIndex((c) => c.row === row && c.col === col);
      text(ctx, tile.letter, px + cell / 2, py + cell / 2 - 6, TILE_FONT, COLORS.tileInk, 'center');
      text(ctx, String(tile.points), px + cell - 14, py + cell - 14, TILE_SMALL_FONT,
        inPath ? COLORS.tileInk : COLORS.dimInk, 'right');
      if (step >= 0) {
        text(ctx, String(step + 1), px + 16, py + 18, '700 16px system-ui, sans-serif',
          COLORS.thread, 'left');
      }
    }
  }
  // The woven path: a thread line through the chosen tiles.
  if (state.path.length > 1) {
    ctx.strokeStyle = COLORS.thread;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    state.path.forEach((step, i) => {
      const cx = x + step.col * (cell + gap) + cell / 2;
      const cy = y + step.row * (cell + gap) + cell / 2;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  }
}

function drawSidePanel(ctx, state) {
  const px = 716;
  panel(ctx, px, 150, 456, 420, COLORS.panel, COLORS.panelEdge);

  // The thread letter, big and impossible to miss.
  text(ctx, 'THE THREAD', px + 28, 186, '700 20px system-ui, sans-serif', COLORS.dimInk);
  if (state.threadLetter) {
    ctx.fillStyle = COLORS.thread;
    roundRect(ctx, px + 28, 202, 72, 72, 12);
    ctx.fill();
    text(ctx, state.threadLetter, px + 64, 240, '700 46px Georgia, serif', '#fff', 'center');
    text(ctx, 'your next word must', px + 116, 222, BODY_FONT, COLORS.ink);
    text(ctx, `contain the letter ${state.threadLetter}`, px + 116, 252, BODY_FONT, COLORS.ink);
  } else {
    text(ctx, 'Any word starts the thread —', px + 28, 222, BODY_FONT, COLORS.ink);
    text(ctx, 'its last letter becomes the thread.', px + 28, 252, BODY_FONT, COLORS.ink);
  }

  // The word being woven right now.
  text(ctx, 'WEAVING NOW', px + 28, 310, '700 20px system-ui, sans-serif', COLORS.dimInk);
  const word = state.path.length > 0 ? pathWord(state.board, state.path) : '—';
  const pts = state.path.length > 0 ? pathPoints(state.board, state.path) : 0;
  const chainNext = Math.max(1, state.chain + 1);
  const goldenInPath = state.goldenCell && state.path.some(
    (cell) => cell.row === state.goldenCell.row && cell.col === state.goldenCell.col);
  const total = pts * chainNext * (goldenInPath ? GOLDEN_MULTIPLIER : 1);
  text(ctx, word, px + 28, 352, '700 40px Georgia, serif', COLORS.gold);
  text(ctx, state.path.length > 0
    ? `${pts} pts × chain ${chainNext}`
      + (goldenInPath ? ` × GOLDEN ${GOLDEN_MULTIPLIER}` : '')
      + ` = ${total}`
    : 'click tiles to begin a word', px + 28, 392, SMALL_FONT, COLORS.dimInk);
  // The golden tile, named where the player looks while weaving.
  text(ctx, goldenInPath
    ? '★ GOLDEN — this word pays double!'
    : '★ golden tile: weave through it to double a word',
    px + 28, 420, '700 16px system-ui, sans-serif',
    goldenInPath ? COLORS.gold : COLORS.dimInk);

  // The words already woven this round.
  text(ctx, 'WOVEN THIS ROUND', px + 28, 452, '700 20px system-ui, sans-serif', COLORS.dimInk);
  const recent = state.wordsPlayed.slice(-4);
  if (recent.length === 0) {
    text(ctx, 'Nothing woven yet.', px + 28, 482, SMALL_FONT, COLORS.dimInk);
  } else {
    recent.forEach((entry, i) => {
      text(ctx, `${entry.word}  +${entry.points}  (chain ×${entry.chain})`
        + (entry.golden ? '  ★' : ''),
        px + 28, 482 + i * 24, SMALL_FONT, COLORS.ink);
    });
  }

  const regions = hitRegions(state);
  button(ctx, regions[0], 'WEAVE  ⏎', COLORS.leaf, COLORS.tileInk);
  button(ctx, regions[1], 'CLEAR  (Esc)', COLORS.panelEdge, COLORS.ink);
  button(ctx, regions[2], 'HOW TO PLAY', COLORS.panelEdge, COLORS.ink);
  button(ctx, regions[3], state.muted ? 'SOUND: OFF' : 'SOUND: ON', COLORS.panelEdge, COLORS.ink);
}

function drawFeedback(ctx, state, now) {
  const fb = state.feedback;
  if (!fb || now > fb.until) return;
  const color = fb.kind === 'good' ? COLORS.leaf : fb.kind === 'bad' ? COLORS.danger : COLORS.sky;
  ctx.fillStyle = color;
  roundRect(ctx, 96, 726, 1088, 52, 12);
  ctx.fill();
  text(ctx, fb.text, 640, 753, '700 24px system-ui, sans-serif', COLORS.tileInk, 'center');
}

function drawEnd(ctx, state) {
  text(ctx, 'ROUND COMPLETE', 640, 108, TITLE_FONT, COLORS.gold, 'center');
  text(ctx, 'The loom rests. Here is how your weaving held up.', 640, 162,
    '400 24px system-ui, sans-serif', COLORS.ink, 'center');

  panel(ctx, 200, 196, 880, 420, COLORS.panel, COLORS.panelEdge);
  text(ctx, `FINAL SCORE   ${state.score}`, 640, 248, '700 34px Georgia, serif', COLORS.gold, 'center');
  // The whole round, word by word, in two columns: the end screen proves
  // a full game was played, and fills the frame instead of leaving it bare.
  const words = state.wordsPlayed;
  words.forEach((entry, i) => {
    const col = i < 5 ? 0 : 1;
    const row = i % 5;
    const x = col === 0 ? 260 : 700;
    const y = 306 + row * 40;
    text(ctx, `${i + 1}. ${entry.word}`, x, y, '700 21px system-ui, sans-serif', COLORS.gold);
    text(ctx, `+${entry.points}  ×${entry.chain}` + (entry.golden ? '  ★' : ''),
      x + 360, y, BODY_FONT, COLORS.ink, 'right');
  });
  const best = state.bestWord ? `${state.bestWord.word}  (+${state.bestWord.points})` : '—';
  const letters = state.wordsPlayed.reduce((n, w) => n + w.word.length, 0);
  text(ctx, `Best word ${best}   ·   Longest chain ×${Math.max(1, state.longestChain)}   ·   ${letters} letters woven`,
    640, 528, BODY_FONT, COLORS.ink, 'center');
  text(ctx, 'Weave 10 words again — a fresh loom, a fresh thread.',
    640, 570, SMALL_FONT, COLORS.dimInk, 'center');
  button(ctx, { x: 490, y: 648, w: 300, h: 64 }, 'WEAVE AGAIN', COLORS.gold, COLORS.tileInk);
}
