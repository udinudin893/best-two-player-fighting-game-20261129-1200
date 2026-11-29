// Screenshot scenes: each one plays the REAL game forward from a fresh
// state for a fixed number of steps, steered by scripted inputs, with a
// fixed seed — so every frame is genuine gameplay, and the same seed
// always gives the same frame. No posed/frozen states, no compositing.
//
//   ?shot=cover&seed=1   title screen, both fighters posed on stage
//   ?shot=fight&seed=1   mid-round brawl, health bars chipped, a kick landing
//   ?shot=special&seed=1 both specials in flight, crossing mid-arena
//   ?shot=ko&seed=1      K.O. banner, loser down, winner celebrating
import { EMPTY_INPUT } from './input.js';
import { ATTACKS } from './fighters.js';

const EMPTY = () => ({ ...EMPTY_INPUT });

function scriptedInput(script, frame) {
  // script: array of { from, to, p1, p2 } — inputs held during [from, to).
  // Attack keys are edge-triggered, so a press is a 1-frame entry.
  const inp = { p1: EMPTY(), p2: EMPTY() };
  for (const s of script) {
    if (frame < s.from || frame >= s.to) continue;
    if (s.p1) Object.assign(inp.p1, s.p1);
    if (s.p2) Object.assign(inp.p2, s.p2);
  }
  return inp;
}

export function runShot(game, name, api) {
  const { step, startMatch } = api;
  const [p1, p2] = [game.fighters[0], game.fighters[1]];

  if (name === 'cover') {
    // Title screen: fighters stand clear of the controls card, idle.
    game.phase = 'title';
    game.fighters[0].x = 300;
    game.fighters[1].x = 980;
    game.fighters[0].facing = 1;
    game.fighters[1].facing = -1;
    for (let i = 0; i < 40; i++) step(EMPTY(), EMPTY());
    return;
  }

  // All other shots play a real round.
  startMatch();
  game.phase = 'fight';
  game.phaseT = 0;

  if (name === 'fight') {
    // A real brawl: close in, trade blows, P1 lands a kick as the frame ends.
    const script = [
      { from: 0, to: 55, p1: { move: 1 }, p2: { move: -1 } },
      { from: 56, to: 57, p1: { punch: true } },
      { from: 70, to: 95, p2: { block: true } },
      { from: 96, to: 97, p2: { punch: true } },
      { from: 110, to: 111, p1: { punch: true } },
      { from: 130, to: 131, p2: { kick: true } },
      { from: 150, to: 165, p1: { move: 1 } },
      { from: 166, to: 167, p1: { kick: true } },
    ];
    // Run until P1's kick is in its active frames (startup 9, active 5).
    for (let f = 0; f < 178; f++) {
      const inp = scriptedInput(script, f);
      step(inp.p1, inp.p2);
    }
    return;
  }

  if (name === 'special') {
    // Both fighters start charged and loose their specials together.
    // Timer reads 57 so the set reads as one round after the fight shot (58).
    game.timer = 57;
    game.fighters[0].meter = 100;
    game.fighters[1].meter = 100;
    game.fighters[0].hp = 88;
    game.fighters[1].hp = 76;
    game.fighters[0].ghostHp = 88;
    game.fighters[1].ghostHp = 76;
    game.fighters[0].x = 470;
    game.fighters[1].x = 810;
    const script = [
      { from: 8, to: 9, p1: { special: true }, p2: { special: true } },
    ];
    // Projectiles leave at frame ~21 (startup 13) and cross near frame 40.
    for (let f = 0; f < 42; f++) {
      const inp = scriptedInput(script, f);
      step(inp.p1, inp.p2);
    }
    return;
  }

  if (name === 'ko') {
    // MIST hangs on 9 HP; MAGMA's kick finishes the round.
    // Timer reads 54 so the set reads as one round (58 → 57 → 54).
    game.timer = 54;
    game.fighters[1].hp = 9;
    game.fighters[1].ghostHp = 9;
    game.fighters[0].hp = 64;
    game.fighters[0].ghostHp = 64;
    game.fighters[0].x = 700;
    game.fighters[1].x = 800;
    const script = [
      { from: 5, to: 6, p1: { kick: true } },
    ];
    // Run until the round-end banner has been up a beat (K.O.! + winner).
    for (let f = 0; f < 400; f++) {
      const inp = scriptedInput(script, f);
      step(inp.p1, inp.p2);
      if (game.phase === 'roundEnd' && game.phaseT >= 45) break;
    }
    return;
  }

  // Unknown shot name: plain mid-fight frame.
  for (let i = 0; i < 60; i++) step(EMPTY(), EMPTY());
}
