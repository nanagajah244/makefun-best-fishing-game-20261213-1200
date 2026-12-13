// fishart.js — draws each species to look like itself: body plan, fins,
// pattern and colours all come from species.js. One function, used for the
// fight, the catch card, the log silhouettes and the dawn trophy.

// Body plans: length/height ratio, snout pointiness, tail size, fin placement.
const PLANS = {
  minnow:   { ratio: 3.4, snout: 0.5, tail: 0.34, dorsal: 0.5 },
  perch:    { ratio: 2.4, snout: 0.35, tail: 0.4, dorsal: 0.85 },
  bream:    { ratio: 1.9, snout: 0.3, tail: 0.42, dorsal: 0.7 },
  pike:     { ratio: 4.4, snout: 0.95, tail: 0.36, dorsal: 0.3 },
  herring:  { ratio: 3.8, snout: 0.6, tail: 0.44, dorsal: 0.4 },
  catfish:  { ratio: 3.0, snout: 0.25, tail: 0.4, dorsal: 0.45 },
  trout:    { ratio: 3.2, snout: 0.55, tail: 0.42, dorsal: 0.5 },
  eel:      { ratio: 6.2, snout: 0.45, tail: 0.22, dorsal: 0.18 },
  koi:      { ratio: 2.7, snout: 0.3, tail: 0.55, dorsal: 0.5 },
  sturgeon: { ratio: 4.0, snout: 0.8, tail: 0.5, dorsal: 0.55 },
  marlin:   { ratio: 4.6, snout: 1.0, tail: 0.52, dorsal: 0.95 },
};

export function drawFish(ctx, species, x, y, length, angle, opts = {}) {
  const plan = PLANS[species.shape] ?? PLANS.trout;
  const h = length / plan.ratio;
  const bend = opts.bend ?? 0;               // tail-beat curve while fighting
  const silhouette = opts.silhouette ?? false;
  const body = silhouette ? '#1a2447' : species.body;
  const belly = silhouette ? '#232f5c' : species.belly;
  const fin = silhouette ? '#141d3d' : species.fin;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (opts.flip) ctx.scale(-1, 1);

  // Tail fin, swept by the bend so the fish visibly works against the line.
  ctx.fillStyle = fin;
  ctx.beginPath();
  const tx = -length * 0.5;
  const sweep = bend * h * 0.9;
  ctx.moveTo(tx + length * 0.06, 0);
  ctx.lineTo(tx - length * plan.tail * 0.42, -h * (0.4 + plan.tail * 0.72) + sweep);
  ctx.lineTo(tx - length * plan.tail * 0.28, sweep * 0.6);
  ctx.lineTo(tx - length * plan.tail * 0.42, h * (0.4 + plan.tail * 0.72) + sweep);
  ctx.closePath();
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-length * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(length * 0.02, -h * (0.44 + plan.dorsal * 0.4), length * 0.22, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.3, -length * 0.18, -h * 0.42);
  ctx.fill();

  // Body: pointed snout for pike/gar/marlin, blunt head for bream and koi.
  const noseX = length * (0.5 + plan.snout * 0.22);
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(noseX, 0);
  ctx.quadraticCurveTo(length * 0.28, -h * 0.52, -length * 0.1, -h * 0.44);
  ctx.quadraticCurveTo(-length * 0.42, -h * 0.3, tx + length * 0.05, 0);
  ctx.quadraticCurveTo(-length * 0.42, h * 0.3, -length * 0.1, h * 0.44);
  ctx.quadraticCurveTo(length * 0.28, h * 0.52, noseX, 0);
  ctx.fill();

  if (!silhouette) drawPattern(ctx, species, length, h);

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(length * 0.16, h * 0.12);
  ctx.quadraticCurveTo(length * 0.02, h * 0.55, -length * 0.08, h * 0.42);
  ctx.quadraticCurveTo(length * 0.04, h * 0.18, length * 0.16, h * 0.12);
  ctx.fill();

  ctx.strokeStyle = 'rgba(10,14,34,0.45)';
  ctx.lineWidth = Math.max(1.2, length * 0.012);
  ctx.beginPath();
  ctx.arc(length * 0.3, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();

  if (species.shape === 'catfish' && !silhouette) {
    ctx.strokeStyle = belly;
    ctx.lineWidth = Math.max(1.2, length * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(noseX - length * 0.04, s * h * 0.1);
      ctx.quadraticCurveTo(noseX + length * 0.16, s * h * 0.34, noseX + length * 0.3, s * h * 0.2);
      ctx.stroke();
    }
  }
  if (species.shape === 'marlin') {
    ctx.strokeStyle = body;
    ctx.lineWidth = Math.max(2, length * 0.02);
    ctx.beginPath();
    ctx.moveTo(noseX - length * 0.05, -h * 0.05);
    ctx.lineTo(noseX + length * 0.42, -h * 0.12);
    ctx.stroke();
  }

  ctx.fillStyle = silhouette ? '#0d1430' : '#10142c';
  ctx.beginPath();
  ctx.arc(length * 0.36, -h * 0.14, Math.max(2, length * 0.032), 0, Math.PI * 2);
  ctx.fill();
  if (!silhouette) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(length * 0.37, -h * 0.17, Math.max(0.8, length * 0.012), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPattern(ctx, species, length, h) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, length * 0.48, h * 0.48, 0, 0, Math.PI * 2);
  ctx.clip();
  if (species.pattern === 'bars') {
    ctx.fillStyle = 'rgba(20,16,40,0.35)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-length * 0.34 + i * length * 0.16, -h / 2, length * 0.055, h);
  } else if (species.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(255,233,176,0.5)';
    ctx.fillRect(-length * 0.5, -h * 0.05, length, h * 0.1);
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(16,20,44,0.5)';
    for (let i = 0; i < 26; i++) {
      const px = -length * 0.42 + ((i * 37) % 100) / 100 * length * 0.84;
      const py = -h * 0.34 + ((i * 53) % 100) / 100 * h * 0.62;
      ctx.beginPath(); ctx.arc(px, py, length * 0.02, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.4;
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(-length * 0.4 + i * length * 0.1 + (row % 2) * length * 0.05, -h * 0.3 + row * h * 0.2, length * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = 'rgba(255,246,230,0.85)';
    for (const [px, py, r] of [[-0.28, -0.1, 0.16], [0.02, 0.14, 0.2], [0.3, -0.16, 0.13]]) {
      ctx.beginPath(); ctx.ellipse(px * length, py * h, r * length, r * h * 1.4, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'stars' || species.pattern === 'glowdot') {
    ctx.fillStyle = species.pattern === 'stars' ? '#ffeeb8' : '#ffd76a';
    for (let i = 0; i < 18; i++) {
      const px = -length * 0.44 + ((i * 41) % 100) / 100 * length * 0.88;
      const py = -h * 0.36 + ((i * 67) % 100) / 100 * h * 0.7;
      ctx.beginPath(); ctx.arc(px, py, length * 0.018, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'plates') {
    ctx.fillStyle = 'rgba(230,238,248,0.5)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(-length * 0.4 + i * length * 0.13, -h * 0.3);
      ctx.lineTo(-length * 0.34 + i * length * 0.13, -h * 0.08);
      ctx.lineTo(-length * 0.46 + i * length * 0.13, -h * 0.08);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}
