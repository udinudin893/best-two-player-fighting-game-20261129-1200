// MAGMA & MIST — Twin Fury Arena. Game state machine, fixed-step loop,
// input mapping, mouse menus, ambient particles, screen shake.
import { makeRng } from './rng.js';
import { installInput, keys, pressed, mouse, endFrameInput, moveDir, held, justPressed, P1, P2, EMPTY_INPUT } from './input.js';
import { makeFighter, updateFighter, updateProjectiles, spawnSparks, GROUND_Y, ROUND_TIME, ATTACKS } from './fighters.js';
import { drawBackground, drawFighter, drawNameTags, drawProjectiles, drawParticles, drawHUD, drawTitle, drawOverlays, W, H } from './render.js';
import { unlockAudio, setMuted, sfx } from './audio.js';
import { runShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
installInput(canvas);

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const rng = makeRng(seed);
const shotName = params.get('shot');

export const PALETTES = {
  magma: { body: '#c0392b', dark: '#7a2418', trim: '#f39c12', glow: '#ff7a2f', skin: '#e8b08a', boot: '#4a1408' },
  mist: { body: '#2e86b8', dark: '#1a4a6b', trim: '#aee9ff', glow: '#5fd4ff', skin: '#d8ecf5', boot: '#0f3049' },
};

export const game = {
  phase: 'title', // title | intro | fightCall | fight | roundEnd | matchEnd | paused
  prevPhase: 'fight',
  phaseT: 0,
  round: 1,
  timer: ROUND_TIME,
  fighters: [],
  projectiles: [],
  particles: [],
  ambient: [],
  shake: 0,
  koTimer: 0,
  roundWinner: null,
  roundLeader: null,
  matchWinner: null,
  muted: false,
  frozen: false,
  t: 0,
};

function freshFighters() {
  return [
    makeFighter('magma', 'MAGMA', 420, 1, PALETTES.magma),
    makeFighter('mist', 'MIST', 860, -1, PALETTES.mist),
  ];
}

function startRound() {
  const wins = game.fighters.length ? [game.fighters[0].wins, game.fighters[1].wins] : [0, 0];
  game.fighters = freshFighters();
  game.fighters[0].wins = wins[0];
  game.fighters[1].wins = wins[1];
  game.projectiles = [];
  game.timer = ROUND_TIME;
  game.roundWinner = null;
  game.roundLeader = null;
  game.koTimer = 0;
  game.phase = 'intro';
  game.phaseT = 0;
}

export function startMatch() {
  game.round = 1;
  game.fighters = freshFighters();
  game.projectiles = [];
  game.particles = [];
  startRound();
  sfx.round();
}

function endRound(winner) {
  game.roundWinner = winner;
  if (winner) {
    winner.wins += 1;
    winner.state = 'win';
    winner.stateT = 0;
    sfx.ko();
    game.shake = 14;
  }
  game.phase = 'roundEnd';
  game.phaseT = 0;
}

function endMatch() {
  game.matchWinner = game.fighters[0].wins > game.fighters[1].wins ? game.fighters[0] : game.fighters[1];
  game.phase = 'matchEnd';
  game.phaseT = 0;
}

function timeUp() {
  const [a, b] = game.fighters;
  game.roundLeader = a.hp === b.hp ? null : (a.hp > b.hp ? a : b);
  if (game.roundLeader) game.roundLeader.wins += 1;
  game.phase = 'roundEnd';
  game.phaseT = 0;
}

// --- input mapping ---
function fighterInput(map, isP1) {
  return {
    move: moveDir(map),
    jump: justPressed(map.jump),
    block: held(map.block),
    punch: justPressed(map.punch),
    kick: justPressed(map.kick),
    special: justPressed(map.special),
  };
}

// --- mouse ---
function pointIn(x, y, rx, ry, rw, rh) {
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
}

function handleMouse() {
  if (!mouse.clicked) return;
  const { clickX: x, clickY: y } = mouse;
  unlockAudio();
  if (game.phase === 'title') {
    startMatch();
    return;
  }
  if (game.phase === 'matchEnd') {
    if (pointIn(x, y, 540, 440, 200, 52)) startMatch();
    return;
  }
  if (game.phase === 'paused') {
    game.phase = game.prevPhase;
    game.phaseT = 0;
    return;
  }
  // Pause button (top-right circle).
  if (Math.hypot(x - 1248, y - 26) < 20) {
    game.prevPhase = game.phase;
    game.phase = 'paused';
    game.phaseT = 0;
    return;
  }
  // Click a fighter to taunt (a real, punishable move).
  if (game.phase === 'fight') {
    for (const f of game.fighters) {
      if (Math.abs(x - f.x) < 60 && y > f.y - 190 && y < f.y + 10) {
        if (f.state === 'idle' || f.state === 'walk') {
          f.state = 'taunt';
          f.stateT = 0;
        }
      }
    }
  }
}

// --- ambient particles (embers left, snow right), seeded ---
function spawnAmbient() {
  if (game.ambient.length > 130) return;
  if (rng() < 0.55) {
    game.ambient.push({
      kind: 'ember', x: 120 + rng() * 220, y: GROUND_Y - 10 - rng() * 40,
      vx: (rng() - 0.5) * 0.4, vy: -0.6 - rng() * 0.9,
      life: 200, maxLife: 200, color: rng() < 0.5 ? '#ff8c1a' : '#ffd23e',
      size: 1.5 + rng() * 2,
    });
  } else {
    game.ambient.push({
      kind: 'snow', x: 950 + rng() * 300, y: 40 + rng() * 120,
      vx: -0.3 - rng() * 0.4, vy: 0.5 + rng() * 0.7,
      life: 400, maxLife: 400, color: '#dceeff',
      size: 1.5 + rng() * 2,
    });
  }
}

function updateAmbient() {
  spawnAmbient();
  spawnAmbient();
  for (let i = game.ambient.length - 1; i >= 0; i--) {
    const p = game.ambient[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 1;
    if (p.life <= 0 || p.y < -10 || p.y > GROUND_Y + 20) game.ambient.splice(i, 1);
  }
}

// --- one fixed step (1/60 s) ---
export function step(p1in, p2in) {
  game.t += 1;
  game.phaseT += 1;
  if (game.shake > 0) game.shake *= 0.88;
  updateAmbient();

  // Particles always animate.
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.kind === 'spark') p.vy += 0.25;
    p.life -= 1;
    if (p.life <= 0) game.particles.splice(i, 1);
  }

  if (game.phase === 'intro') {
    updateFighter(game.fighters[0], game.fighters[1], EMPTY_INPUT, game.projectiles, game.particles, []);
    updateFighter(game.fighters[1], game.fighters[0], EMPTY_INPUT, game.projectiles, game.particles, []);
    if (game.phaseT >= 95) {
      game.phase = 'fightCall';
      game.phaseT = 0;
      sfx.fight();
    }
    return;
  }
  if (game.phase === 'fightCall') {
    if (game.phaseT >= 38) {
      game.phase = 'fight';
      game.phaseT = 0;
    }
    return;
  }
  if (game.phase === 'fight') {
    game.timer -= 1 / 60;
    const events = [];
    updateFighter(game.fighters[0], game.fighters[1], p1in, game.projectiles, game.particles, events);
    updateFighter(game.fighters[1], game.fighters[0], p2in, game.projectiles, game.particles, events);
    updateProjectiles(game.projectiles, game.fighters, game.particles, events);
    if (events.includes('hit')) game.shake = Math.max(game.shake, 7);
    if (events.includes('block')) game.shake = Math.max(game.shake, 3);

    const [a, b] = game.fighters;
    const ko = a.state === 'ko' ? a : b.state === 'ko' ? b : null;
    if (ko) {
      if (game.koTimer === 0) game.koTimer = 55;
      game.koTimer -= 1;
      if (game.koTimer <= 0) {
        const winner = ko === a ? b : a;
        if (winner.wins + 1 >= 2) {
          winner.wins += 1;
          winner.state = 'win';
          game.matchWinner = winner;
          game.phase = 'matchEnd';
          game.phaseT = 0;
          sfx.ko();
        } else {
          endRound(winner);
        }
      }
    } else if (game.timer <= 0) {
      game.timer = 0;
      timeUp();
      if (game.roundLeader && game.roundLeader.wins >= 2) {
        game.matchWinner = game.roundLeader;
        game.phase = 'matchEnd';
        game.phaseT = 0;
      }
    }
    return;
  }
  if (game.phase === 'roundEnd') {
    // Loser stays down; winner celebrates.
    for (const f of game.fighters) {
      if (f.state === 'ko') { f.stateT += 1; }
    }
    if (game.phaseT >= 150) {
      if (game.fighters[0].wins >= 2 || game.fighters[1].wins >= 2) {
        endMatch();
      } else {
        game.round += 1;
        startRound();
      }
    }
    return;
  }
  // title / matchEnd / paused: fighters idle-pose only.
  if (game.phase === 'title' || game.phase === 'matchEnd') {
    for (const f of game.fighters) {
      if (f.state === 'idle' || f.state === 'walk') {
        f.stateT += 1;
      }
    }
  }
}

// --- render ---
function render() {
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, rng, game.t, game.shake);
  drawParticles(ctx, game.ambient);
  if (game.phase === 'title') {
    drawTitle(ctx, game, game.t);
  } else {
    for (const f of game.fighters) drawFighter(ctx, f, game.t);
    drawNameTags(ctx, game.fighters);
    drawProjectiles(ctx, game.projectiles, game.t);
    drawParticles(ctx, game.particles);
    drawHUD(ctx, game);
    drawOverlays(ctx, game, game.t);
  }
  if (game.phase === 'paused') drawOverlays(ctx, game, game.t);
}

// --- live loop ---
let last = 0;
let acc = 0;
function frame(now) {
  if (game.frozen) return;
  requestAnimationFrame(frame);
  if (!last) last = now;
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  acc += dt;

  // Global keys.
  if (justPressed('KeyM')) {
    game.muted = !game.muted;
    setMuted(game.muted);
  }
  if (justPressed('KeyP') || justPressed('Escape')) {
    if (game.phase === 'paused') {
      game.phase = game.prevPhase;
      game.phaseT = 0;
    } else if (['fight', 'intro', 'fightCall', 'roundEnd'].includes(game.phase)) {
      game.prevPhase = game.phase;
      game.phase = 'paused';
      game.phaseT = 0;
    }
  }
  if (justPressed('Enter') || justPressed('Space')) {
    unlockAudio();
    if (game.phase === 'title') startMatch();
  }
  if (justPressed('KeyR') && game.phase === 'matchEnd') startMatch();
  handleMouse();

  while (acc >= 1 / 60) {
    step(fighterInput(P1, true), fighterInput(P2, false));
    acc -= 1 / 60;
  }
  render();
  endFrameInput();
}

// --- boot ---
game.fighters = freshFighters();
game.fighters[0].x = 300;
game.fighters[1].x = 980;
// Seed the ambient field so the first frame is already alive.
for (let i = 0; i < 90; i++) updateAmbient();

if (shotName) {
  runShot(game, shotName, { step, startMatch, startRound });
  game.frozen = true;
  render();
  window.__shotDone = true;
} else {
  requestAnimationFrame(frame);
}
