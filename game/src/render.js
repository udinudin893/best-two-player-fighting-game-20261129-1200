// All drawing: dusk arena, two vector fighters, HUD, banners, particles.
// No images, no fonts from the network — canvas primitives + system fonts.
import { GROUND_Y } from './fighters.js';

export const W = 1280;
export const H = 720;
// Fighters are drawn 35% larger than their collision boxes so the action
// reads at a glance; attack ranges in fighters.js match the scaled reach.
const FIGHTER_SCALE = 1.35;

const FONT = (px, weight = 900) => `${weight} ${px}px "Arial Black", "DejaVu Sans", sans-serif`;
const BODY_FONT = (px) => `700 ${px}px "DejaVu Sans", sans-serif`;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- background ----------
export function drawBackground(ctx, rng, t, shake) {
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1a0b2e');
  sky.addColorStop(0.45, '#4b1d52');
  sky.addColorStop(0.72, '#a83c3c');
  sky.addColorStop(1, '#e8703a');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, W + 40, H + 40);

  // Low sun.
  const sun = ctx.createRadialGradient(640, 430, 10, 640, 430, 190);
  sun.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
  sun.addColorStop(0.35, 'rgba(255, 150, 60, 0.55)');
  sun.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(380, 180, 520, 500);
  circle(ctx, 640, 430, 58, '#ffd678');
  circle(ctx, 640, 430, 46, '#ffedb0');

  // Stars up top.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 173.3) % W;
    const sy = (i * 97.7) % 150;
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 18;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Volcano (left) with a glowing lava cap.
  ctx.fillStyle = '#241028';
  ctx.beginPath();
  ctx.moveTo(-20, 620);
  ctx.lineTo(150, 300);
  ctx.lineTo(210, 300);
  ctx.lineTo(360, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff5a1f';
  ctx.beginPath();
  ctx.moveTo(150, 300);
  ctx.lineTo(210, 300);
  ctx.lineTo(200, 318);
  ctx.lineTo(180, 312);
  ctx.lineTo(162, 318);
  ctx.closePath();
  ctx.fill();
  const lavaGlow = ctx.createRadialGradient(180, 310, 4, 180, 310, 90);
  lavaGlow.addColorStop(0, 'rgba(255,110,40,0.5)');
  lavaGlow.addColorStop(1, 'rgba(255,110,40,0)');
  ctx.fillStyle = lavaGlow;
  ctx.fillRect(90, 220, 180, 180);

  // Glacier (right).
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.moveTo(960, 620);
  ctx.lineTo(1060, 330);
  ctx.lineTo(1120, 330);
  ctx.lineTo(1300, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8fd4e8';
  ctx.beginPath();
  ctx.moveTo(1060, 330);
  ctx.lineTo(1120, 330);
  ctx.lineTo(1108, 352);
  ctx.lineTo(1090, 344);
  ctx.lineTo(1072, 352);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(190,230,245,0.5)';
  ctx.beginPath();
  ctx.moveTo(1010, 620);
  ctx.lineTo(1075, 430);
  ctx.lineTo(1100, 620);
  ctx.closePath();
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(60, 20, 60, 0.55)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + t * 0.12) % (W + 300)) - 150;
    const cy = 90 + i * 55;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 90, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far cliffs.
  ctx.fillStyle = '#2c1233';
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.lineTo(0, 520);
  ctx.lineTo(120, 500);
  ctx.lineTo(260, 540);
  ctx.lineTo(420, 505);
  ctx.lineTo(560, 545);
  ctx.lineTo(720, 510);
  ctx.lineTo(900, 545);
  ctx.lineTo(1080, 505);
  ctx.lineTo(1280, 540);
  ctx.lineTo(1280, 620);
  ctx.closePath();
  ctx.fill();

  // Stone platform.
  const plat = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  plat.addColorStop(0, '#4a3a5e');
  plat.addColorStop(0.12, '#3a2c4c');
  plat.addColorStop(1, '#221634');
  ctx.fillStyle = plat;
  ctx.fillRect(-20, GROUND_Y, W + 40, H - GROUND_Y + 20);
  ctx.fillStyle = '#5d4a78';
  ctx.fillRect(-20, GROUND_Y, W + 40, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const sx = 60 + i * 140;
    ctx.beginPath();
    ctx.moveTo(sx, GROUND_Y + 8);
    ctx.lineTo(sx - 14, H);
    ctx.stroke();
  }
  // Arena edge glow: ember left, frost right.
  const eg = ctx.createLinearGradient(0, 0, W, 0);
  eg.addColorStop(0, 'rgba(255,110,40,0.35)');
  eg.addColorStop(0.5, 'rgba(255,110,40,0)');
  eg.addColorStop(1, 'rgba(90,200,255,0.35)');
  ctx.fillStyle = eg;
  ctx.fillRect(-20, GROUND_Y, W + 40, 10);

  // Torches.
  drawTorch(ctx, 130, GROUND_Y, t, '#ff7a2f');
  drawTorch(ctx, 1150, GROUND_Y, t, '#5fd4ff');

  ctx.restore();
}

function drawTorch(ctx, x, y, t, flame) {
  ctx.fillStyle = '#2a1a12';
  ctx.fillRect(x - 5, y - 52, 10, 52);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(x - 9, y - 56, 18, 8);
  const f = Math.sin(t * 0.3 + x) * 3;
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 56);
  ctx.quadraticCurveTo(x + f - 14, y - 78, x + f, y - 96);
  ctx.quadraticCurveTo(x + f + 14, y - 78, x + 9, y - 56);
  ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(x, y - 70, 4, x, y - 70, 70);
  glow.addColorStop(0, flame === '#ff7a2f' ? 'rgba(255,140,50,0.35)' : 'rgba(90,200,255,0.3)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 70, y - 140, 140, 140);
}

// ---------- fighters ----------
export function drawFighter(ctx, f, t) {
  const p = f.palette;
  const bob = f.state === 'idle' ? Math.sin(t * 0.12 + f.x * 0.01) * 2 : 0;
  const flash = f.flashT > 0;

  // Shadow.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 8, 68, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(f.x, f.y + bob);
  ctx.scale(f.facing * FIGHTER_SCALE, FIGHTER_SCALE);
  if (f.state === 'ko') {
    ctx.translate(0, -10);
    ctx.rotate(-Math.PI / 2 * 0.94);
  }
  if (flash) ctx.globalAlpha = 0.55;

  const S = f.state;
  const st = f.stateT;
  const crouch = S === 'block';
  const hipY = crouch ? -78 : -92;
  const headY = crouch ? -138 : -160;
  const lean = S === 'hit' ? -0.18 : S === 'walk' ? 0.08 : S === 'punch' || S === 'kick' ? 0.16 : 0;

  ctx.rotate(lean);

  // Legs.
  const legSwing = S === 'walk' ? Math.sin(f.walkPhase) * 16 : 0;
  const legSpread = S === 'jump' ? 14 : S === 'kick' ? 0 : 12;
  if (S === 'kick') {
    // Back leg planted, front leg extended horizontally.
    const ext = Math.min(1, st / 4);
    const kx = 30 + ext * 62;
    const ky = -118 - Math.sin(ext * Math.PI) * 8;
    limb(ctx, -6, hipY, -14 - legSpread, -6, 13, p.dark);
    limb(ctx, 6, hipY, kx, ky, 13, p.dark);
    circle(ctx, kx, ky, 10, p.boot);
  } else {
    limb(ctx, -4, hipY, -12 - legSpread + legSwing, -4, 13, p.dark);
    limb(ctx, 4, hipY, 12 + legSpread - legSwing, -4, 13, p.dark);
    circle(ctx, -12 - legSpread + legSwing, -4, 9, p.boot);
    circle(ctx, 12 + legSpread - legSwing, -4, 9, p.boot);
  }

  // Torso (armored chest).
  ctx.fillStyle = p.body;
  ctx.beginPath();
  ctx.moveTo(-24, hipY - 4);
  ctx.lineTo(-20, headY + 26);
  ctx.lineTo(20, headY + 26);
  ctx.lineTo(24, hipY - 4);
  ctx.closePath();
  ctx.fill();
  // Chest trim + glowing core.
  ctx.fillStyle = p.trim;
  ctx.fillRect(-20, headY + 30, 40, 5);
  circle(ctx, 0, headY + 52, 7, p.glow);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  circle(ctx, 0, headY + 52, 3, '#fff');

  // Shoulder pads.
  circle(ctx, -20, headY + 30, 11, p.dark);
  circle(ctx, 20, headY + 30, 11, p.dark);
  circle(ctx, -20, headY + 30, 5, p.trim);
  circle(ctx, 20, headY + 30, 5, p.trim);

  // Head.
  circle(ctx, 2, headY, 19, p.skin);
  // Helmet / hood.
  ctx.fillStyle = p.body;
  ctx.beginPath();
  ctx.arc(2, headY - 3, 20, Math.PI, 0);
  ctx.fill();
  if (f.id === 'magma') {
    // Flame crest.
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(-12, headY - 16);
    ctx.lineTo(-4, headY - 38);
    ctx.lineTo(2, headY - 20);
    ctx.lineTo(9, headY - 40);
    ctx.lineTo(15, headY - 16);
    ctx.closePath();
    ctx.fill();
    // Visor eyes.
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(6, headY - 4, 12, 4);
  } else {
    // Hood point + ice crystal.
    ctx.fillStyle = p.body;
    ctx.beginPath();
    ctx.moveTo(-16, headY - 8);
    ctx.lineTo(2, headY - 34);
    ctx.lineTo(20, headY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#aee9ff';
    ctx.beginPath();
    ctx.moveTo(2, headY - 38);
    ctx.lineTo(8, headY - 26);
    ctx.lineTo(2, headY - 18);
    ctx.lineTo(-4, headY - 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8fbff';
    ctx.fillRect(6, headY - 4, 12, 4);
  }

  // Arms.
  const shY = headY + 34;
  if (S === 'punch') {
    const ext = st < 5 ? st / 5 : st < 9 ? 1 : 1 - (st - 9) / 9;
    const px = 22 + ext * 52;
    limb(ctx, -14, shY + 6, -26, shY + 26, 11, p.dark); // rear arm tucked
    limb(ctx, 12, shY, px, shY - 6, 12, p.body);
    circle(ctx, px, shY - 6, 10, p.boot);
    // impact glow at full extension
    if (ext > 0.9) {
      ctx.fillStyle = 'rgba(255,210,62,0.5)';
      ctx.beginPath();
      ctx.arc(px + 6, shY - 6, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (S === 'special') {
    const charge = Math.min(1, st / 13);
    limb(ctx, 10, shY, 34 + charge * 6, shY - 4, 12, p.body);
    limb(ctx, -12, shY + 4, 26 + charge * 6, shY + 12, 11, p.dark);
    circle(ctx, 34 + charge * 6, shY - 4, 9, p.boot);
    circle(ctx, 26 + charge * 6, shY + 12, 9, p.boot);
    if (charge > 0.3) {
      ctx.fillStyle = p.glow;
      ctx.globalAlpha = 0.35 + charge * 0.5;
      ctx.beginPath();
      ctx.arc(48, shY + 2, 10 + charge * 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if (S === 'block') {
    limb(ctx, 12, shY, 34, shY - 26, 12, p.body);
    limb(ctx, -12, shY + 4, 30, shY - 10, 11, p.dark);
    circle(ctx, 34, shY - 26, 9, p.boot);
    circle(ctx, 30, shY - 10, 9, p.boot);
    // guard shimmer
    ctx.strokeStyle = 'rgba(160,220,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(38, shY - 14, 26, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (S === 'win') {
    const wave = Math.sin(t * 0.25) * 6;
    limb(ctx, 14, shY, 30, shY - 52 + wave, 12, p.body);
    circle(ctx, 30, shY - 52 + wave, 10, p.boot);
    limb(ctx, -14, shY + 4, -28, shY + 24, 11, p.dark);
  } else if (S === 'hit') {
    limb(ctx, 12, shY, 30, shY - 20, 12, p.body);
    limb(ctx, -12, shY + 4, -30, shY - 14, 11, p.dark);
  } else if (S === 'taunt') {
    limb(ctx, 12, shY, 34, shY - 8, 12, p.body);
    limb(ctx, -12, shY + 4, -24, shY + 26, 11, p.dark);
  } else {
    // Guard pose (idle / walk / jump).
    const guardBob = Math.sin(t * 0.12 + f.x * 0.01) * 2;
    limb(ctx, 12, shY, 30, shY - 2 + guardBob, 12, p.body);
    limb(ctx, -12, shY + 4, 24, shY + 18 + guardBob, 11, p.dark);
    circle(ctx, 30, shY - 2 + guardBob, 9, p.boot);
    circle(ctx, 24, shY + 18 + guardBob, 9, p.boot);
  }

  // Jump tuck.
  if (S === 'jump') {
    // (legs already spread; nothing extra)
  }
  ctx.restore();
}

// Name tags under the fighters. When the fighters are clinched the tags
// stack vertically instead of printing on top of each other.
export function drawNameTags(ctx, fighters) {
  const close = Math.abs(fighters[0].x - fighters[1].x) < 150;
  fighters.forEach((f, i) => {
    const label = `${f.name} · ${f.id === 'magma' ? 'P1' : 'P2'}`;
    const ty = GROUND_Y + 26 + (close && i === 1 ? 28 : 0);
    ctx.save();
    ctx.font = BODY_FONT(13);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    const tw = ctx.measureText(label).width;
    roundRect(ctx, f.x - tw / 2 - 8, ty, tw + 16, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(label, f.x, ty + 15);
    ctx.restore();
  });
}

// ---------- projectiles & particles ----------
export function drawProjectiles(ctx, projectiles, t) {
  for (const p of projectiles) {
    const pulse = 1 + Math.sin(t * 0.5) * 0.12;
    const col = p.kind === 'magma' ? '#ff7a2f' : '#5fd4ff';
    const core = p.kind === 'magma' ? '#ffd23e' : '#e8fbff';
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r * 2.2 * pulse);
    glow.addColorStop(0, core);
    glow.addColorStop(0.4, col);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    if (p.kind === 'mist') {
      ctx.fillStyle = '#bfefff';
      ctx.beginPath();
      ctx.moveTo(p.x + p.r, p.y);
      ctx.lineTo(p.x, p.y - p.r * 0.7);
      ctx.lineTo(p.x - p.r, p.y);
      ctx.lineTo(p.x, p.y + p.r * 0.7);
      ctx.closePath();
      ctx.fill();
    } else {
      circle(ctx, p.x, p.y, p.r * 0.75, core);
    }
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = a;
    if (p.kind === 'spark') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * 0.7;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
      ctx.stroke();
    } else if (p.kind === 'trail') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'ember') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'snow') {
      ctx.fillStyle = 'rgba(220,240,255,0.9)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- HUD ----------
function healthBar(ctx, x, y, w, flip, frac, ghostFrac, colorA, colorB) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  // Frame.
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w - 12, 26);
  ctx.lineTo(0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Ghost (recent damage).
  ctx.fillStyle = '#ffb3b3';
  ctx.fillRect(5, 4, (w - 10) * ghostFrac, 18);
  // Fill.
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, colorA);
  grad.addColorStop(1, colorB);
  ctx.fillStyle = grad;
  ctx.fillRect(5, 4, (w - 10) * frac, 18);
  // Segments.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(5 + (w - 10) * i / 10, 4);
    ctx.lineTo(5 + (w - 10) * i / 10, 22);
    ctx.stroke();
  }
  ctx.restore();
}

function meterBar(ctx, x, y, w, frac, color, label, full, flip) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x, y, w, 12, 6);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#ffffff');
  ctx.fillStyle = grad;
  if (frac > 0) {
    roundRect(ctx, x + 1, y + 1, (w - 2) * frac, 10, 5);
    ctx.fill();
  }
  if (full) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, 12, 6);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = BODY_FONT(11);
    if (flip) {
      ctx.textAlign = 'right';
      ctx.fillText(label + ' READY', x - 8, y + 11);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(label + ' READY', x + w + 8, y + 11);
    }
  }
  ctx.restore();
}

export function drawHUD(ctx, game) {
  const [p1, p2] = game.fighters;
  // Health bars.
  healthBar(ctx, 56, 26, 500, false, p1.hp / 100, p1.ghostHp / 100, '#ffcf3d', '#37d67a');
  healthBar(ctx, 724, 26, 500, true, p2.hp / 100, p2.ghostHp / 100, '#ffcf3d', '#37d67a');
  // Names.
  ctx.font = FONT(20);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb347';
  ctx.fillText('MAGMA', 60, 76);
  ctx.fillStyle = '#fff';
  ctx.font = BODY_FONT(13);
  ctx.fillText('P1 · EMBER BRAWLER', 168, 74);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7fe3ff';
  ctx.font = FONT(20);
  ctx.fillText('MIST', 1220, 76);
  ctx.fillStyle = '#fff';
  ctx.font = BODY_FONT(13);
  ctx.fillText('FROST DUELIST · P2', 1090, 74);
  // Super meters.
  meterBar(ctx, 56, 84, 220, p1.meter / 100, '#ff7a2f', 'FIREBALL', p1.meter >= 50, false);
  meterBar(ctx, 1004, 84, 220, p2.meter / 100, '#35b6d9', 'ICE SHARD', p2.meter >= 50, true);
  // Timer.
  ctx.save();
  ctx.translate(640, 52);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = game.timer <= 10 ? '#ff5252' : '#fff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = game.timer <= 10 ? '#ff8080' : '#fff';
  ctx.font = FONT(26);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timer))), 0, 1);
  ctx.restore();
  // Round pips.
  for (let i = 0; i < 2; i++) {
    circle(ctx, 596 + i * 18, 96, 7, p1.wins > i ? '#ffcf3d' : 'rgba(255,255,255,0.25)');
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(596 + i * 18, 96, 7, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, 666 + i * 18, 96, 7, p2.wins > i ? '#7fe3ff' : 'rgba(255,255,255,0.25)');
    ctx.beginPath();
    ctx.arc(666 + i * 18, 96, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = BODY_FONT(11);
  ctx.textAlign = 'center';
  ctx.fillText(`ROUND ${game.round}`, 640, 116);
  // Pause button (mouse).
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  circle(ctx, 1248, 26, 16, 'rgba(0,0,0,0.5)');
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1248, 26, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.fillRect(1242, 18, 4, 16);
  ctx.fillRect(1250, 18, 4, 16);
  // Controls hint.
  ctx.font = BODY_FONT(13);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.textAlign = 'left';
  ctx.fillText('P1  A/D move · W jump · S block · F punch · G kick · H fireball', 56, 706);
  ctx.textAlign = 'right';
  ctx.fillText('P2  ←/→ move · ↑ jump · ↓ block · , punch · . kick · / shard', 1224, 706);
}

// ---------- banners & screens ----------
function banner(ctx, big, small, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = color;
  ctx.font = FONT(84);
  ctx.fillText(big, 640, 300);
  ctx.shadowBlur = 0;
  if (small) {
    ctx.fillStyle = '#fff';
    ctx.font = FONT(26);
    ctx.fillText(small, 640, 348);
  }
  ctx.restore();
}

export function drawTitle(ctx, game, t) {
  ctx.fillStyle = 'rgba(10,4,24,0.45)';
  ctx.fillRect(0, 0, W, H);
  // Fighters stand clear of the controls card, in front of the dim layer.
  for (const f of game.fighters) drawFighter(ctx, f, t);
  drawNameTags(ctx, game.fighters);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ff5a1f';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#ff8c1a';
  ctx.font = FONT(96);
  ctx.fillText('MAGMA', 640, 210);
  ctx.shadowColor = '#35b6d9';
  ctx.fillStyle = '#7fe3ff';
  ctx.fillText('& MIST', 640, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff';
  ctx.font = FONT(30);
  ctx.fillText('T W I N   F U R Y   A R E N A', 640, 352);
  ctx.font = BODY_FONT(17);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Two fighters. One arena. Best of three rounds, 60 seconds each.', 640, 392);
  // Controls card.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, 340, 420, 600, 118, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 340, 420, 600, 118, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.font = FONT(16);
  ctx.textAlign = 'left';
  ctx.fillText('PLAYER 1 — MAGMA', 368, 452);
  ctx.fillStyle = '#7fe3ff';
  ctx.fillText('PLAYER 2 — MIST', 668, 452);
  ctx.fillStyle = '#fff';
  ctx.font = BODY_FONT(14);
  ctx.fillText('A / D move · W jump', 368, 480);
  ctx.fillText('S block · F punch · G kick', 368, 504);
  ctx.fillText('H fireball (50 meter)', 368, 526);
  ctx.fillText('← / → move · ↑ jump', 668, 480);
  ctx.fillText('↓ block · , punch · . kick', 668, 504);
  ctx.fillText('/ ice shard (50 meter)', 668, 526);
  // Start prompt (pulsing).
  const pulse = 0.65 + Math.sin(t * 0.2) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd23e';
  ctx.font = FONT(26);
  ctx.textAlign = 'center';
  ctx.fillText('— CLICK OR PRESS ENTER TO FIGHT —', 640, 600);
  ctx.globalAlpha = 1;
  ctx.font = BODY_FONT(13);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('Mouse: menus & taunts (click a fighter) · P pause · M mute · R rematch', 640, 676);
  ctx.restore();
}

export function drawOverlays(ctx, game, t) {
  const s = game.phase;
  if (s === 'intro') {
    banner(ctx, `ROUND ${game.round}`, game.round === 1 ? 'MAGMA vs MIST' : 'FIGHT FOR THE ARENA', '#fff');
  } else if (s === 'fightCall') {
    banner(ctx, 'FIGHT!', '', '#ffd23e');
  } else if (s === 'roundEnd') {
    if (game.roundWinner) {
      banner(ctx, 'K.O.!', `${game.roundWinner.name} TAKES ROUND ${game.round}`, '#ff5252');
    } else {
      banner(ctx, 'TIME!', `${game.roundLeader ? game.roundLeader.name + ' LEADS' : 'DEAD EVEN'} — ROUND ${game.round} TO ${game.roundLeader ? game.roundLeader.name : 'NO ONE'}`, '#ffd23e');
    }
  } else if (s === 'matchEnd') {
    ctx.fillStyle = 'rgba(10,4,24,0.55)';
    ctx.fillRect(0, 0, W, H);
    banner(ctx, `${game.matchWinner.name} WINS!`, 'CHAMPION OF THE TWIN FURY ARENA', game.matchWinner.id === 'magma' ? '#ff8c1a' : '#7fe3ff');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = BODY_FONT(17);
    ctx.fillText(`${game.fighters[0].wins} — ${game.fighters[1].wins}  ·  press R or click REMATCH to run it back`, 640, 400);
    ctx.fillStyle = '#ffd23e';
    ctx.font = FONT(22);
    const pulse = 0.65 + Math.sin(t * 0.2) * 0.35;
    ctx.globalAlpha = pulse;
    roundRect(ctx, 540, 440, 200, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#241028';
    ctx.fillText('REMATCH', 640, 474);
    ctx.restore();
  } else if (s === 'paused') {
    ctx.fillStyle = 'rgba(10,4,24,0.6)';
    ctx.fillRect(0, 0, W, H);
    banner(ctx, 'PAUSED', 'press P or click to resume', '#fff');
  }
}
