// Wordloom's input: mouse clicks on tiles and buttons, and the keyboard
// (Enter weaves, Esc clears, M mutes). It translates a pointer position into
// a board cell or a button id and hands the decision to the game; it never
// changes game state itself.
import { BOARD } from './config.js';
import { hitRegions } from './render.js';

/** Which board cell, if any, a view-space point falls on. */
export function cellAtPoint(x, y) {
  const { x: bx, y: by, cell, gap } = BOARD;
  const col = Math.floor((x - bx) / (cell + gap));
  const row = Math.floor((y - by) / (cell + gap));
  if (row < 0 || col < 0 || row >= 5 || col >= 5) return null;
  const px = bx + col * (cell + gap);
  const py = by + row * (cell + gap);
  if (x < px || x > px + cell || y < py || y > py + cell) return null;
  return { row, col };
}

/** Which button, if any, a view-space point falls on. */
export function buttonAtPoint(state, x, y) {
  for (const region of hitRegions(state)) {
    if (x >= region.x && x <= region.x + region.w
      && y >= region.y && y <= region.y + region.h) {
      return region.id;
    }
  }
  return null;
}

/** Wire the canvas and the keyboard up to the game's handlers. The handlers
 *  are the game's own verbs: pick a tile, weave the word, clear the path,
 *  start or restart, show the how-to screen, toggle sound. */
export function attachInput(canvas, state, handlers) {
  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toView(event);
    const button = buttonAtPoint(state, x, y);
    if (button) {
      handlers.onButton(button);
      return;
    }
    const cell = cellAtPoint(x, y);
    if (cell) handlers.onTile(cell);
  });

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toView(event);
    const cell = cellAtPoint(x, y);
    state.hoverCell = cell;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handlers.onButton('weave');
    else if (event.key === 'Escape') handlers.onButton('clear');
    else if (event.key === 'm' || event.key === 'M') handlers.onButton('mute');
    else if (event.key === 'Backspace') handlers.onButton('clear');
  });
}
