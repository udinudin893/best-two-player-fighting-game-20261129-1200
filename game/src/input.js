// Keyboard + mouse input. Player 1 uses WASD + F/G/H, Player 2 the arrow
// keys + , . / — two people, one keyboard, one screen. Mouse drives the
// menus, the pause button, taunts (click a fighter) and the rematch button.
export const keys = new Set();
export const pressed = new Set(); // keys pressed since last frame (edge)
export const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };

export const P1 = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  punch: 'KeyF', kick: 'KeyG', special: 'KeyH',
};
export const P2 = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  punch: 'Comma', kick: 'Period', special: 'Slash',
};

const GAME_KEYS = new Set([
  ...Object.values(P1), ...Object.values(P2),
  'KeyR', 'KeyP', 'Enter', 'Space', 'Escape', 'KeyM',
]);

export function installInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    if (!e.repeat) {
      keys.add(e.code);
      pressed.add(e.code);
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => { keys.clear(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    mouse.clicked = true;
    mouse.clickX = mouse.x;
    mouse.clickY = mouse.y;
  });
}

export function endFrameInput() {
  pressed.clear();
  mouse.clicked = false;
}

export function held(code) { return keys.has(code); }
export function justPressed(code) { return pressed.has(code); }

export const EMPTY_INPUT = { move: 0, jump: false, block: false, punch: false, kick: false, special: false };

// -1, 0 or 1 horizontal intent for a control map.
export function moveDir(map) {
  const l = keys.has(map.left) ? 1 : 0;
  const r = keys.has(map.right) ? 1 : 0;
  return r - l;
}
