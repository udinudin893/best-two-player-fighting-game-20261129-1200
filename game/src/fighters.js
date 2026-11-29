// Fighter model: two original characters, MAGMA (ember brawler) and MIST
// (frost duelist). Pure rules, no drawing here — render.js draws them.
// One fixed-step update per frame (60 Hz); positions in pixels, the stage
// floor at GROUND_Y, fighters face each other automatically.
import { sfx } from './audio.js';

export const GROUND_Y = 600;
export const STAGE_LEFT = 70;
export const STAGE_RIGHT = 1210;
export const ROUND_TIME = 60;

export const ATTACKS = {
  punch:   { startup: 5,  active: 4, recover: 9,  range: 100, dmg: 6,  meter: 9,  knock: 5,  hitstun: 13, height: 150 },
  kick:    { startup: 9,  active: 5, recover: 13, range: 125, dmg: 9,  meter: 12, knock: 8,  hitstun: 18, height: 150 },
  special: { startup: 13, active: 1, recover: 16, range: 0,   dmg: 12, meter: 0,  knock: 10, hitstun: 20, height: 150, cost: 50 },
};

const GRAVITY = 0.75;
const WALK_SPEED = 4.6;
const JUMP_VY = -13.5;

export function makeFighter(id, name, x, facing, palette) {
  return {
    id, name, palette,
    x, y: GROUND_Y, vx: 0, vy: 0, facing,
    hp: 100, maxHp: 100, meter: 0, wins: 0,
    state: 'idle', stateT: 0, onGround: true,
    attack: null, // { kind, hasHit } while an attack state runs
    walkPhase: 0, flashT: 0, tauntT: 0,
    ghostHp: 100, // delayed damage bar, chases hp
  };
}

export function bodyBox(f) {
  // Upright body box (used for hit tests); crouch/block is shorter.
  const h = (f.state === 'crouch' || f.state === 'block') ? 118 : 178;
  const w = 56;
  return { x: f.x - w / 2, y: f.y - h, w, h };
}

function setState(f, state) {
  f.state = state;
  f.stateT = 0;
}

function startAttack(f, kind) {
  f.attack = { kind, hasHit: false };
  setState(f, kind);
  if (kind === 'special') sfx.special();
}

function applyHit(att, def, kind, blocked) {
  const defn = ATTACKS[kind];
  if (blocked) {
    def.hp = Math.max(0, def.hp - 1);
    def.vx = (def.x < att.x ? -1 : 1) * 3;
    def.meter = Math.min(100, def.meter + 4);
    sfx.block();
    return 'block';
  }
  def.hp = Math.max(0, def.hp - defn.dmg);
  def.vx = (def.x < att.x ? -1 : 1) * defn.knock;
  def.vy = def.state === 'jump' ? def.vy : 0;
  if (def.hp <= 0) {
    setState(def, 'ko');
    def.vx = (def.x < att.x ? -1 : 1) * 9;
  } else {
    setState(def, 'hit');
  }
  att.meter = Math.min(100, att.meter + defn.meter);
  def.meter = Math.min(100, def.meter + defn.meter / 2);
  if (kind === 'punch') sfx.punch();
  else if (kind === 'kick') sfx.kick();
  else sfx.hit();
  return 'hit';
}

// One attack's active-frame test against the opponent. Returns 'hit',
// 'block', 'whiff' or null (not in active frames yet).
function testAttack(att, def, particles) {
  const a = att.attack;
  if (!a || att.stateT < ATTACKS[a.kind].startup) return null;
  if (att.stateT >= ATTACKS[a.kind].startup + ATTACKS[a.kind].active) return null;
  if (a.hasHit) return null;
  const defn = ATTACKS[a.kind];
  const dx = def.x - att.x;
  const facingDist = dx * att.facing; // positive when the foe is ahead
  const verticalGap = Math.abs(def.y - att.y);
  if (facingDist < -20 || facingDist > defn.range || verticalGap > 120) return null;
  a.hasHit = true;
  const blocked = (def.state === 'block' || def.state === 'crouch') &&
    Math.sign(def.x - att.x) === def.facing * -1 &&
    def.onGround;
  const result = applyHit(att, def, a.kind, blocked);
  const hx = att.x + att.facing * (defn.range - 14);
  const hy = att.y - 130;
  spawnSparks(particles, hx, hy, blocked ? '#9fd8ff' : '#ffd23e', blocked ? 6 : 14);
  return result;
}

export function spawnSparks(particles, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.6;
    const sp = 2 + Math.random() * 5;
    particles.push({
      kind: 'spark', x, y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1,
      life: 14 + Math.floor(Math.random() * 8), maxLife: 22,
      color, size: 2 + Math.random() * 3,
    });
  }
}

function spawnProjectile(projectiles, f) {
  const defn = ATTACKS.special;
  projectiles.push({
    owner: f.id, kind: f.id,
    x: f.x + f.facing * 55, y: f.y - 128,
    vx: f.facing * 8.5, vy: 0, dmg: defn.dmg, r: 20,
    life: 120,
  });
}

// Per-frame fighter update. `foe` is the opponent, `input` is
// { move, jump, block, punch, kick, special } (edge-triggered attacks).
// `events` collects 'hit' | 'block' | 'ko' | 'special' for the main loop.
export function updateFighter(f, foe, input, projectiles, particles, events) {
  f.stateT += 1;
  if (f.flashT > 0) f.flashT -= 1;
  f.ghostHp += (f.hp - f.ghostHp) * 0.06;

  // --- attack states run their own timeline ---
  if (f.state === 'punch' || f.state === 'kick') {
    const defn = ATTACKS[f.state];
    const res = testAttack(f, foe, particles);
    if (res === 'hit' || res === 'block') events.push(res);
    if (f.stateT >= defn.startup + defn.active + defn.recover) {
      setState(f, 'idle');
      f.attack = null;
    }
  } else if (f.state === 'special') {
    const defn = ATTACKS.special;
    if (f.stateT === defn.startup && f.attack && !f.attack.hasHit) {
      f.attack.hasHit = true;
      spawnProjectile(projectiles, f);
      events.push('special');
    }
    if (f.stateT >= defn.startup + defn.active + defn.recover) {
      setState(f, 'idle');
      f.attack = null;
    }
  } else if (f.state === 'hit') {
    if (f.stateT >= ATTACKS.punch.hitstun && f.hp > 0) setState(f, 'idle');
  } else if (f.state === 'ko' || f.state === 'win') {
    // stays down / celebrates until the round resets
  } else if (f.state === 'taunt') {
    if (f.stateT >= 42) setState(f, 'idle');
  } else {
    // --- free states: idle / walk / crouch / block / jump ---
    const canAct = f.onGround;
    if (input.punch && canAct) startAttack(f, 'punch');
    else if (input.kick && canAct) startAttack(f, 'kick');
    else if (input.special && canAct && f.meter >= ATTACKS.special.cost) {
      f.meter -= ATTACKS.special.cost;
      startAttack(f, 'special');
    } else if (input.jump && f.onGround) {
      f.vy = JUMP_VY;
      f.onGround = false;
      setState(f, 'jump');
      sfx.jump();
    } else if (input.block && f.onGround) {
      if (f.state !== 'block') setState(f, 'block');
    } else if (input.move !== 0 && f.onGround) {
      f.vx = input.move * WALK_SPEED;
      if (f.state !== 'walk') setState(f, 'walk');
      f.walkPhase += 0.35;
    } else if (f.onGround) {
      f.vx = 0;
      if (f.state !== 'idle') setState(f, 'idle');
    }
  }

  // --- physics ---
  f.vy += GRAVITY;
  f.x += f.vx;
  f.y += f.vy;
  if (f.y >= GROUND_Y) {
    f.y = GROUND_Y;
    f.vy = 0;
    if (!f.onGround) {
      f.onGround = true;
      if (f.state === 'jump') setState(f, 'idle');
    }
  } else {
    f.onGround = false;
  }
  // Friction / knockback decay.
  if (f.state === 'hit' || f.state === 'ko') f.vx *= 0.86;
  else if (f.state !== 'walk') f.vx *= 0.6;
  // Stage bounds + body push-apart.
  f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x));
  const gap = foe.x - f.x;
  if (Math.abs(gap) < 64 && Math.abs(f.y - foe.y) < 100) {
    const push = (64 - Math.abs(gap)) / 2;
    const dir = gap >= 0 ? 1 : -1;
    f.x -= dir * push;
    foe.x += dir * push;
    f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x));
    foe.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, foe.x));
  }
  // Face the foe (only when free).
  if (f.state !== 'ko' && f.state !== 'hit' && f.state !== 'win') {
    f.facing = foe.x >= f.x ? 1 : -1;
  }
}

// Projectiles: fly straight, hit the foe's body box, die on the stage edge.
export function updateProjectiles(projectiles, fighters, particles, events) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx;
    p.life -= 1;
    // trail
    particles.push({
      kind: 'trail', x: p.x, y: p.y, vx: 0, vy: 0,
      life: 10, maxLife: 10,
      color: p.kind === 'magma' ? '#ff7a2f' : '#5fd4ff', size: p.r * 0.7,
    });
    const foe = fighters.find((f) => f.id !== p.owner);
    if (foe && foe.state !== 'ko') {
      const b = bodyBox(foe);
      if (p.x > b.x - p.r && p.x < b.x + b.w + p.r && p.y > b.y - p.r && p.y < b.y + b.h + p.r) {
        const blocked = (foe.state === 'block' || foe.state === 'crouch') && foe.onGround;
        const attacker = fighters.find((f) => f.id === p.owner);
        applyHit(attacker, foe, 'special', blocked);
        spawnSparks(particles, p.x, p.y, blocked ? '#9fd8ff' : (p.kind === 'magma' ? '#ff9a3d' : '#7fe3ff'), blocked ? 6 : 16);
        events.push(blocked ? 'block' : 'hit');
        if (attacker) attacker.meter = Math.min(100, attacker.meter + 6);
        projectiles.splice(i, 1);
        continue;
      }
    }
    if (p.life <= 0 || p.x < 20 || p.x > 1260) projectiles.splice(i, 1);
  }
}
