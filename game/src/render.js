// render.js — the lantern pier at night: sky by the hour, moon-path water,
// pier and angler silhouettes, the line, the bobber, and the fish itself.
import { VIEW } from './config.js';
import { PHASE_LOOKS } from './spots.js';
import { bobberFlightPos, ROD_TIP } from './cast.js';
import { drawFish } from './fishart.js';
import { gearOf } from './state.js';

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, t) {
  const ca = hexRgb(a); const cb = hexRgb(b);
  return `rgb(${ca.map((v, i) => Math.round(v + (cb[i] - v) * t)).join(',')})`;
}

// Blend dusk -> midnight -> dawn palettes across the night clock.
export function lookAt(minute) {
  const seg = (from, to, a, b) => {
    const t = Math.max(0, Math.min(1, (minute - from) / (to - from)));
    const out = {};
    for (const k of ['skyTop', 'skyMid', 'skyLow', 'waterTop', 'waterDeep']) out[k] = mix(a[k], b[k], t);
    out.moon = a.moon + (b.moon - a.moon) * t;
    out.stars = a.stars + (b.stars - a.stars) * t;
    return out;
  };
  if (minute < 22 * 60 + 30) return seg(20 * 60 + 30, 22 * 60 + 30, PHASE_LOOKS.dusk, PHASE_LOOKS.midnight);
  return seg(26 * 60 + 30, 29 * 60 + 20, PHASE_LOOKS.midnight, PHASE_LOOKS.dawn);
}

const STARS = Array.from({ length: 170 }, (_, i) => ({
  x: (i * 733) % 1280, y: (i * 389) % 330, r: 0.7 + ((i * 37) % 10) / 6, tw: (i % 7) / 7,
}));

export function drawScene(ctx, state) {
  const look = lookAt(state.minute);
  drawSky(ctx, state, look);
  drawWater(ctx, state, look);
  drawSpotDressing(ctx, state);
  drawPierAndAngler(ctx, state);
  drawLineAndTackle(ctx, state);
  drawParticles(ctx, state);
}

function drawSky(ctx, state, look) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.waterline);
  sky.addColorStop(0, look.skyTop);
  sky.addColorStop(0.55, look.skyMid);
  sky.addColorStop(1, look.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.waterline);

  for (const s of STARS) {
    const a = look.stars * (0.45 + 0.55 * Math.abs(Math.sin(state.time * 0.7 + s.tw * 6)));
    if (a < 0.03) continue;
    ctx.fillStyle = `rgba(235,240,255,${a.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }

  // Moon, high over the water, with a halo the lanterns answer.
  const mx = 1010; const my = 108;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 150);
  halo.addColorStop(0, `rgba(246,240,214,${0.5 * look.moon})`);
  halo.addColorStop(1, 'rgba(246,240,214,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 160, my - 160, 320, 320);
  ctx.fillStyle = '#f6f0d6';
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,185,160,0.5)';
  for (const [dx, dy, r] of [[-10, -6, 7], [12, 10, 5], [4, -16, 4]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2); ctx.fill();
  }

  // Far shore hills, two silhouetted ridges.
  ctx.fillStyle = 'rgba(16,22,52,0.75)';
  ridge(ctx, 372, 26, 0.011, 1.7);
  ctx.fillStyle = 'rgba(10,15,38,0.92)';
  ridge(ctx, 398, 18, 0.017, 4.2);
}

function ridge(ctx, base, amp, freq, phase) {
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterline);
  for (let x = 0; x <= VIEW.width; x += 16) {
    ctx.lineTo(x, base - Math.abs(Math.sin(x * freq + phase)) * amp - Math.sin(x * 0.003 + phase) * 8);
  }
  ctx.lineTo(VIEW.width, VIEW.waterline);
  ctx.closePath();
  ctx.fill();
}

function drawWater(ctx, state, look) {
  const water = ctx.createLinearGradient(0, VIEW.waterline, 0, VIEW.height);
  water.addColorStop(0, look.waterTop);
  water.addColorStop(1, look.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, VIEW.waterline, VIEW.width, VIEW.height - VIEW.waterline);

  // The moon-path: broken silver dashes under the moon.
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterline + 8 + i * 6.4;
    const spread = 26 + i * 3.4;
    const wob = Math.sin(state.time * 1.6 + i * 1.7) * 14;
    const len = 16 + ((i * 53) % 40);
    ctx.fillStyle = `rgba(246,240,214,${(0.34 * look.moon * (1 - i / 60)).toFixed(3)})`;
    ctx.fillRect(1010 - spread / 2 + wob + ((i * 97) % 60) - 30, y, len, 2.4);
  }

  // Lantern reflections: warm shimmering columns under each pier lantern.
  for (const lx of [96, 210, 330]) {
    for (let i = 0; i < 26; i++) {
      const y = VIEW.waterline + 14 + i * 9;
      const wob = Math.sin(state.time * 2.2 + i * 2.3 + lx) * (4 + i * 0.7);
      ctx.fillStyle = `rgba(255,178,84,${(0.30 * (1 - i / 30)).toFixed(3)})`;
      ctx.fillRect(lx - 16 + wob, y, 32 - i * 0.5, 3);
    }
  }

  // Wave strokes drifting across the tide.
  ctx.strokeStyle = 'rgba(170,195,255,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = VIEW.waterline + 26 + row * 34;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 211 + row * 97 + state.time * (9 + row * 2)) % 1400) - 60;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 26, y - 4, x + 54, y);
      ctx.stroke();
    }
  }
}

function drawSpotDressing(ctx, state) {
  // Reeds crowd the shallows; rocks break the drop-off. Both always exist,
  // the chosen spot stands forward.
  const reedAlpha = state.spotId === 'reeds' ? 1 : 0.2;
  ctx.strokeStyle = `rgba(46,84,52,${reedAlpha})`;
  ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) {
    const x = 700 + i * 13 + Math.sin(i * 7) * 6;
    const hgt = 90 + ((i * 61) % 90);
    const sway = Math.sin(state.time * 1.1 + i) * 7;
    ctx.beginPath();
    ctx.moveTo(x, 640);
    ctx.quadraticCurveTo(x + sway * 0.4, 640 - hgt * 0.6, x + sway, 640 - hgt);
    ctx.stroke();
    ctx.fillStyle = `rgba(120,86,44,${reedAlpha})`;
    ctx.beginPath(); ctx.ellipse(x + sway, 636 - hgt, 4, 13, sway * 0.02, 0, Math.PI * 2); ctx.fill();
  }

  const rockAlpha = state.spotId === 'rocks' ? 1 : 0.5;
  for (const [x, y, w, h] of [[1080, 560, 190, 74], [1170, 622, 240, 92], [990, 640, 150, 60]]) {
    ctx.fillStyle = `rgba(38,44,66,${rockAlpha})`;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h / 2);
    ctx.lineTo(x - w * 0.28, y - h / 2);
    ctx.lineTo(x + w * 0.18, y - h * 0.42);
    ctx.lineTo(x + w / 2, y + h * 0.2);
    ctx.lineTo(x + w * 0.3, y + h / 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(190,205,240,${0.35 * rockAlpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.28, y - h / 2);
    ctx.lineTo(x + w * 0.18, y - h * 0.42);
    ctx.stroke();
  }
}

function drawPierAndAngler(ctx, state) {
  // Deck planks running out from the left bank.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 438, 430, 16);
  ctx.fillStyle = '#5d4028';
  for (let x = 0; x < 430; x += 36) ctx.fillRect(x + 2, 438, 32, 6);
  ctx.fillStyle = '#33220f';
  for (const x of [36, 150, 264, 396]) ctx.fillRect(x, 452, 16, 190);
  ctx.fillRect(0, 500, 430, 8);

  // Lantern posts with warm glow.
  for (const lx of [96, 210, 330]) {
    ctx.fillStyle = '#2a1c0e';
    ctx.fillRect(lx - 3, 322, 6, 118);
    const flicker = 0.9 + Math.sin(state.time * 9 + lx) * 0.06;
    const glow = ctx.createRadialGradient(lx, 308, 4, lx, 308, 86);
    glow.addColorStop(0, `rgba(255,190,92,${0.75 * flicker})`);
    glow.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 90, 218, 180, 180);
    ctx.fillStyle = '#ffb254';
    ctx.beginPath(); ctx.arc(lx, 308, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath(); ctx.arc(lx, 308, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a1c0e'; ctx.lineWidth = 3;
    ctx.strokeRect(lx - 13, 293, 26, 30);
    ctx.beginPath(); ctx.moveTo(lx - 16, 293); ctx.lineTo(lx, 280); ctx.lineTo(lx + 16, 293); ctx.stroke();
  }

  // Tackle crate and bucket of the night's catch beside the angler.
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(120, 398, 58, 40);
  ctx.strokeStyle = '#3d2812'; ctx.lineWidth = 3; ctx.strokeRect(120, 398, 58, 40);
  ctx.fillStyle = '#8a929e';
  ctx.beginPath();
  ctx.moveTo(196, 404); ctx.lineTo(240, 404); ctx.lineTo(233, 440); ctx.lineTo(203, 440);
  ctx.closePath(); ctx.fill();
  if (state.catches > 0) {
    ctx.fillStyle = '#c9d4e8';
    ctx.beginPath(); ctx.ellipse(218, 402, 20, 6, 0.2, 0, Math.PI * 2); ctx.fill();
  }

  drawAngler(ctx, state);
}

function drawAngler(ctx, state) {
  const bend = rodBend(state);
  const hipX = 252; const hipY = 392;
  ctx.strokeStyle = '#141b38';
  ctx.lineCap = 'round';
  // Legs and coat.
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(hipX - 12, 438); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 6, hipY); ctx.lineTo(hipX + 26, 438); ctx.stroke();
  ctx.fillStyle = '#1d2a52';
  ctx.beginPath();
  ctx.moveTo(hipX - 20, hipY + 8);
  ctx.quadraticCurveTo(hipX - 24, 322, hipX - 2, 312);
  ctx.quadraticCurveTo(hipX + 26, 318, hipX + 24, hipY + 6);
  ctx.closePath(); ctx.fill();
  // Scarf in lantern amber — the one warm note on the figure.
  ctx.fillStyle = '#e88a2e';
  ctx.fillRect(hipX - 8, 306, 30, 10);
  ctx.beginPath();
  ctx.moveTo(hipX - 6, 314); ctx.lineTo(hipX - 22, 352 + Math.sin(state.time * 2) * 3); ctx.lineTo(hipX + 2, 318);
  ctx.closePath(); ctx.fill();
  // Head and wide hat.
  ctx.fillStyle = '#d9a878';
  ctx.beginPath(); ctx.arc(hipX + 8, 292, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#31406e';
  ctx.beginPath(); ctx.ellipse(hipX + 8, 282, 30, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hipX + 8, 280, 16, Math.PI, 0); ctx.fill();
  // Arms to the rod grip.
  ctx.strokeStyle = '#1d2a52'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(hipX + 16, 330); ctx.lineTo(292, 356); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 14, 342); ctx.lineTo(278, 368); ctx.stroke();

  // The rod itself, bending with charge power or line tension.
  const tip = rodTip(state);
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(268, 376);
  ctx.quadraticCurveTo(300, 300, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#a87c4c'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(292, 356);
  ctx.quadraticCurveTo(318 - bend * 30, 292, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath(); ctx.arc(284, 366, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4028';
  ctx.beginPath(); ctx.arc(284, 366, 4, 0, Math.PI * 2); ctx.fill();
}

export function rodBend(state) {
  if (state.mode === 'charging') return state.power * 0.8;
  if (state.fight) return Math.min(1, state.fight.tension / gearOf(state, 'line').tension) * 1.15;
  if (state.mode === 'waiting') return 0.16 + (state.bobber?.dip ?? 0) * 0.3;
  return 0.08;
}

export function rodTip(state) {
  const bend = rodBend(state);
  return { x: ROD_TIP.x + bend * 46, y: ROD_TIP.y + bend * 58 };
}

function drawLineAndTackle(ctx, state) {
  const tip = rodTip(state);
  let target = null;
  let taut = 0.25;

  if (state.mode === 'casting' && state.cast) {
    target = bobberFlightPos(state.cast);
    taut = 0.55;
    drawBobber(ctx, target.x, target.y, 0);
  } else if (state.bobber && (state.mode === 'waiting')) {
    const b = state.bobber;
    const bobY = b.y + Math.sin(state.time * 2.4) * 3 + b.dip * 17;
    target = { x: b.x, y: bobY };
    taut = 0.3 + b.dip * 0.6;
    // The fish circling under the bobber, a shadow with intent.
    if (state.bite) {
      const orbit = state.time * (state.bite.stage === 'strike' ? 3.4 : 1.1);
      ctx.globalAlpha = state.bite.stage === 'strike' ? 0.85 : 0.4;
      drawFish(ctx, state.bite.species,
        b.x + Math.cos(orbit) * 52, b.y + 30 + Math.sin(orbit * 1.3) * 9,
        92, Math.cos(orbit) > 0 ? 0.12 : Math.PI - 0.12, { silhouette: state.bite.stage !== 'strike' });
      ctx.globalAlpha = 1;
    }
    for (const ring of b.rings) {
      ctx.strokeStyle = `rgba(220,234,255,${ring.a.toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(b.x, b.y + 4, ring.r, ring.r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
    }
    drawBobber(ctx, b.x, bobY, b.dip);
  } else if (state.fight) {
    const f = state.fight;
    const leapY = Math.sin(Math.min(1, f.leap) * Math.PI) * 104;
    const fx = f.x; const fy = f.y - leapY;
    target = { x: fx + 40, y: fy - 8 };
    taut = 0.55 + Math.min(1, f.tension / gearOf(state, 'line').tension) * 0.45;
    // Wake and rings where the fish works the surface.
    ctx.strokeStyle = 'rgba(220,234,255,0.5)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const r = 34 + i * 26 + Math.sin(state.time * 4 + i) * 6;
      ctx.beginPath(); ctx.ellipse(f.x, f.y + 16, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const size = 150 + Math.min(120, f.kg * 16);
    drawFish(ctx, f.species, fx, fy, size,
      -0.5 + f.leap * 0.85 + Math.sin(state.time * 6) * 0.08,
      { bend: Math.sin(state.time * 9) });
    if (f.surge > 0) {
      ctx.fillStyle = 'rgba(255,209,102,0.95)';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SURGE — EASE OFF!', fx, fy - size * 0.55 - 26);
    }
  } else if (state.mode === 'caught' && state.lastCatch) {
    const c = state.lastCatch;
    target = { x: 470, y: 330 };
    taut = 0.8;
    drawFish(ctx, c.species, 470, 368, 190 + Math.min(110, c.kg * 14),
      Math.sin(state.time * 7) * 0.14, { bend: Math.sin(state.time * 11) });
  }

  if (target) {
    const sag = (1 - taut) * 90;
    ctx.strokeStyle = taut > 0.8 ? 'rgba(255,233,176,0.95)' : 'rgba(230,238,255,0.8)';
    ctx.lineWidth = taut > 0.8 ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + target.x) / 2, (tip.y + target.y) / 2 + sag, target.x, target.y);
    ctx.stroke();
  }

  // Aim marker on the water while choosing the cast.
  if (state.mode === 'aim' || state.mode === 'charging') {
    const ax = state.aimX;
    const ay = 520 + Math.sin(state.time * 2) * 4;
    ctx.strokeStyle = 'rgba(255,209,102,0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(ax, ay, 44, 14, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ax, ay, 20, 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,209,102,0.9)';
    ctx.beginPath(); ctx.arc(ax, ay, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(x * 0.1) * 0.1 + dip * 0.5);
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f6f0d6';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(-2, -24, 4, 14);
  ctx.beginPath(); ctx.arc(0, -26, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.fillStyle = p.colour;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.8));
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
