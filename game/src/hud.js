// hud.js — everything that is not water: title and clock up top, spot tabs
// and the message line below, power and tension meters, and the shop, log,
// catch card and dawn summary panels.
import { TITLE, TAGLINE, formatClock, GEAR } from './config.js';
import { phaseOf, gearOf, speciesSeen } from './state.js';
import { PHASE_LOOKS, SPOTS } from './spots.js';
import { SHOP_ROWS, nextTier } from './shop.js';
import { logRows, nightSummary } from './log.js';
import { SPOT_TABS, SHOP_BUY_BOXES } from './input.js';
import { drawFish } from './fishart.js';
import { tensionZone } from './fight.js';

const INK = '#eef1ff';
const DIM = '#aeb9e4';
const AMBER = '#ffb254';
const PANEL = 'rgba(10,16,42,0.92)';

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = 'rgba(255,178,84,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill(); ctx.stroke();
}

function text(ctx, str, x, y, size, colour = INK, align = 'left', bold = false) {
  ctx.fillStyle = colour;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawBottomBar(ctx, state);
  if (state.mode === 'charging') drawPowerMeter(ctx, state);
  if (state.mode === 'fight') drawTensionMeter(ctx, state);
  if (state.mode === 'waiting' && state.bite?.stage === 'strike') drawStrikeFlash(ctx, state);
  if (state.mode === 'caught' && state.lastCatch) drawCatchCard(ctx, state);
  if (state.mode === 'shop') drawShop(ctx, state);
  if (state.mode === 'log') drawLog(ctx, state);
  if (state.mode === 'dawn') drawDawn(ctx, state);
  if (state.banner > 0 && state.mode !== 'dawn') drawTitleBanner(ctx, state);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(7,11,30,0.82)';
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = 'rgba(255,178,84,0.6)';
  ctx.fillRect(0, 58, 1280, 2);
  text(ctx, `🏮 ${TITLE}`, 22, 38, 27, AMBER, 'left', true);
  const phase = phaseOf(state);
  text(ctx, `${formatClock(state.minute)} · ${PHASE_LOOKS[phase].label}`, 640, 37, 20, INK, 'center', true);
  text(ctx, `🎣 ${state.catches} caught · 🪙 ${state.coins} · 🐟 ${speciesSeen(state)}/18 species`,
    1258, 37, 20, INK, 'right', true);
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(7,11,30,0.82)';
  ctx.fillRect(0, 652, 1280, 68);
  ctx.fillStyle = 'rgba(255,178,84,0.6)';
  ctx.fillRect(0, 652, 1280, 2);
  // Spot tabs (click or 1/2/3).
  for (const tab of SPOT_TABS) {
    const spot = SPOTS.find((s) => s.id === tab.id);
    const active = state.spotId === tab.id;
    ctx.fillStyle = active ? 'rgba(255,178,84,0.9)' : 'rgba(38,50,96,0.9)';
    ctx.beginPath(); ctx.roundRect(tab.x, tab.y, tab.w, tab.h, 10); ctx.fill();
    text(ctx, `${spot.key} · ${spot.name}`, tab.x + tab.w / 2, tab.y + 28, 17,
      active ? '#241708' : INK, 'center', true);
  }
  text(ctx, 'B shop · L log · M mute', 1258, 692, 16, DIM, 'right');
  if (state.messageTimer > 0) {
    text(ctx, state.message, 22, 692, 18, '#ffe9b0', 'left', true);
  } else {
    text(ctx, 'Hold to charge · release to cast · strike on the plunge · hold to reel, ease on the surge',
      22, 692, 16, DIM);
  }
}

function drawTitleBanner(ctx, state) {
  const a = Math.min(1, state.banner / 1.2);
  ctx.save();
  ctx.globalAlpha = a;
  panel(ctx, 290, 84, 700, 118, 20);
  text(ctx, TITLE, 640, 140, 54, AMBER, 'center', true);
  text(ctx, TAGLINE, 640, 176, 21, INK, 'center');
  ctx.restore();
}

function drawPowerMeter(ctx, state) {
  panel(ctx, 440, 596, 400, 44, 12);
  text(ctx, 'CAST POWER', 640, 614, 14, DIM, 'center', true);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(460, 620, 360, 12, 6); ctx.fill();
  const grad = ctx.createLinearGradient(460, 0, 820, 0);
  grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.7, '#ffd76a'); grad.addColorStop(1, '#e4572e');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(460, 620, 360 * state.power, 12, 6); ctx.fill();
}

function drawTensionMeter(ctx, state) {
  const f = state.fight;
  const ceiling = gearOf(state, 'line').tension;
  const share = f.tension / ceiling;
  const zone = tensionZone(state);
  panel(ctx, 340, 560, 600, 84, 14);
  text(ctx, `LINE TENSION — ${gearOf(state, 'line').name}`, 640, 586, 16, DIM, 'center', true);
  // Green / working / danger bands, then the needle of live tension.
  const x = 372; const w = 536; const y = 596; const h = 20;
  ctx.fillStyle = '#2e7d4f'; ctx.fillRect(x, y, w * 0.58, h);
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(x + w * 0.58, y, w * 0.28, h);
  ctx.fillStyle = '#b23a2e'; ctx.fillRect(x + w * 0.86, y, w * 0.14, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * share - 3, y - 5, 6, h + 10);
  text(ctx, zone === 'danger' ? 'EASE OFF!' : zone === 'working' ? 'working…' : 'in the green — reel!',
    x, y + h + 22, 16, zone === 'danger' ? '#ff8a75' : '#bfe8c8', 'left', true);
  text(ctx, `${f.species.name} · ${f.metres.toFixed(0)} m out`, x + w, y + h + 22, 16, INK, 'right', true);
}

function drawStrikeFlash(ctx, state) {
  const pulse = 1 + Math.sin(state.time * 18) * 0.05;
  ctx.save();
  ctx.translate(640, 150);
  ctx.scale(pulse, pulse);
  panel(ctx, -230, -44, 460, 88, 18);
  text(ctx, '⚡ STRIKE! ⚡', 0, 8, 44, '#ffd76a', 'center', true);
  text(ctx, 'the bobber plunged — SPACE or click!', 0, 34, 17, INK, 'center');
  ctx.restore();
}

function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  panel(ctx, 800, 150, 420, 238, 18);
  text(ctx, c.isNew ? '★ NEW SPECIES ★' : 'CAUGHT!', 1010, 192, 24, AMBER, 'center', true);
  text(ctx, c.species.name, 1010, 230, 34, INK, 'center', true);
  text(ctx, `${c.kg.toFixed(2)} kg · worth ${c.value} coins`, 1010, 264, 21, '#ffe9b0', 'center');
  text(ctx, `Catch #${state.catches} · ${speciesSeen(state)}/18 species · night worth ${state.earned} coins`,
    1010, 296, 17, DIM, 'center');
  text(ctx, 'SPACE to cast again · B shop · L log', 1010, 340, 16, DIM, 'center');
}

function drawShop(ctx, state) {
  panel(ctx, 190, 92, 900, 500, 20);
  text(ctx, '🏮 THE TACKLE STALL', 640, 140, 34, AMBER, 'center', true);
  text(ctx, `You hold ${state.coins} coins · the night has earned ${state.earned}`, 640, 170, 19, INK, 'center');
  SHOP_ROWS.forEach((row, i) => {
    const y = 196 + i * 118;
    const current = GEAR[row.kind][state.gear[row.kind]];
    const next = nextTier(state, row.kind);
    text(ctx, row.label, 240, y + 8, 17, DIM, 'left', true);
    text(ctx, current.name, 240, y + 42, 26, INK, 'left', true);
    text(ctx, row.stat(current), 240, y + 68, 17, '#bfe8c8');
    if (next) {
      text(ctx, `→ ${next.name}`, 520, y + 34, 20, '#ffe9b0');
      text(ctx, row.stat(next), 520, y + 60, 16, DIM);
      const box = SHOP_BUY_BOXES[i];
      const afford = state.coins >= next.price;
      ctx.fillStyle = afford ? 'rgba(255,178,84,0.95)' : 'rgba(90,100,140,0.7)';
      ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 10); ctx.fill();
      text(ctx, `BUY ${next.price}🪙`, box.x + box.w / 2, box.y + 30, 19,
        afford ? '#241708' : DIM, 'center', true);
      text(ctx, `key ${'ZXC'[i]}`, box.x + box.w / 2, box.y + 66, 14, DIM, 'center');
    } else {
      text(ctx, 'finest on the pier ✓', 520, y + 42, 20, '#bfe8c8');
    }
  });
  text(ctx, 'Gear changes the cast: rod = distance, line = tension ceiling, lure = rarer bites. B or Esc to close.',
    640, 572, 16, DIM, 'center');
}

function drawLog(ctx, state) {
  panel(ctx, 90, 84, 1100, 516, 20);
  const s = nightSummary(state);
  text(ctx, '🐟 SPECIES LOG — what the night was worth', 640, 128, 30, AMBER, 'center', true);
  text(ctx, `${s.catches} catches · ${s.species}/18 species · earned ${s.earned} coins · holding ${s.coinsLeft}`,
    640, 158, 19, INK, 'center');
  const rows = logRows(state);
  rows.forEach((row, i) => {
    const col = i % 6; const r = Math.floor(i / 6);
    const x = 130 + col * 178; const y = 196 + r * 128;
    ctx.fillStyle = row.seen ? 'rgba(46,64,128,0.65)' : 'rgba(24,32,68,0.65)';
    ctx.beginPath(); ctx.roundRect(x, y, 164, 112, 12); ctx.fill();
    drawFish(ctx, row.species, x + 82, y + 38, 118, 0, { silhouette: !row.seen });
    text(ctx, row.seen ? row.species.name : '???', x + 82, y + 78, 15, row.seen ? INK : DIM, 'center', true);
    text(ctx, row.seen ? `×${row.count} · best ${row.bestKg.toFixed(2)}kg · ${row.totalValue}🪙` : 'not yet landed',
      x + 82, y + 98, 13.5, DIM, 'center');
  });
  text(ctx, 'Dusk, midnight and dawn each bring different fish — and so does every spot. L or Esc to close.',
    640, 588, 16, DIM, 'center');
}

function drawDawn(ctx, state) {
  const s = nightSummary(state);
  panel(ctx, 240, 96, 800, 470, 22);
  text(ctx, '🌅 DAWN — THE NIGHT WAS WORTH', 640, 152, 32, AMBER, 'center', true);
  text(ctx, `${s.earned} coins`, 640, 216, 58, '#ffe9b0', 'center', true);
  text(ctx, `${s.catches} catches landed · ${s.species} of 18 species in the log`, 640, 256, 22, INK, 'center');
  if (s.best) {
    drawFish(ctx, s.best.species, 640, 330, 260, -0.06, { bend: Math.sin(state.time * 5) * 0.5 });
    text(ctx, `Trophy: ${s.best.species.name}, ${s.best.bestKg.toFixed(2)} kg`, 640, 402, 22, INK, 'center', true);
  } else {
    text(ctx, 'An empty bucket — but the tide returns tomorrow night.', 640, 340, 21, DIM, 'center');
  }
  if (s.richest) {
    text(ctx, `Richest species: ${s.richest.species.name} earned ${s.richest.totalValue} coins`,
      640, 440, 19, DIM, 'center');
  }
  const verdict = s.species >= 14 ? 'A legendary night on the lantern pier.'
    : s.species >= 9 ? 'A fine night — the log is filling in.'
    : s.species >= 4 ? 'A quiet night. New spots and hours hide new fish.'
    : 'The fish read you better than you read them. Again?';
  text(ctx, verdict, 640, 484, 20, '#bfe8c8', 'center');
  text(ctx, 'Press R to fish another night', 640, 532, 19, AMBER, 'center', true);
}
