// The title vista: a painted battlefield at ember-dusk — layered ash
// ridges, a black river, cinderwood silhouettes, three war-banners on
// three heights, and drifting embers. The highest banner is ours.

import { makeRng } from '../sim/seededRng.js';

function ridge(ctx, w, baseY, amp, color, seed) {
  const rng = makeRng(seed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  let x = 0;
  while (x < w) {
    const step = 60 + rng.next() * 90;
    ctx.lineTo(x + step / 2, baseY - amp * (0.4 + rng.next() * 0.9));
    ctx.lineTo(x + step, baseY - amp * rng.next() * 0.3);
    x += step;
  }
  ctx.lineTo(w, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
}

function warBanner(ctx, x, y, h, cloth, trim, flip = 1) {
  ctx.strokeStyle = '#17140f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.stroke();
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.quadraticCurveTo(x + flip * h * 0.55, y - h * 0.92, x + flip * h * 0.72, y - h * 0.72);
  ctx.quadraticCurveTo(x + flip * h * 0.4, y - h * 0.66, x, y - h * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y - h + 4);
  ctx.quadraticCurveTo(x + flip * h * 0.5, y - h * 0.9, x + flip * h * 0.66, y - h * 0.73);
  ctx.stroke();
  ctx.fillStyle = trim;
  ctx.beginPath();
  ctx.arc(x, y - h - 4, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function paintTitleVista(ctx, w, h, timeMs = 0) {
  // Ember-dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#241a20');
  sky.addColorStop(0.45, '#4a2430');
  sky.addColorStop(0.72, '#8a3b26');
  sky.addColorStop(1, '#2a1d16');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // Low sun, half-eaten by ash.
  ctx.fillStyle = 'rgba(255,170,90,0.9)';
  ctx.beginPath(); ctx.arc(w * 0.72, h * 0.52, 54, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,210,140,0.95)';
  ctx.beginPath(); ctx.arc(w * 0.72, h * 0.52, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(36,26,32,0.55)';
  ctx.fillRect(w * 0.72 - 60, h * 0.52 - 8, 120, 7);
  ctx.fillRect(w * 0.72 - 60, h * 0.52 + 8, 120, 5);

  ridge(ctx, w, h * 0.62, 90, '#3a2733', 41);
  ridge(ctx, w, h * 0.74, 80, '#2e1f26', 97);
  ridge(ctx, w, h * 0.88, 70, '#211812', 133);

  // The black river catching the light.
  ctx.strokeStyle = 'rgba(255,170,90,0.5)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h);
  ctx.quadraticCurveTo(w * 0.42, h * 0.86, w * 0.66, h * 0.78);
  ctx.quadraticCurveTo(w * 0.85, h * 0.72, w, h * 0.7);
  ctx.stroke();

  // Three banners, three heights. Ours highest, centre-left.
  warBanner(ctx, w * 0.13, h * 0.86, 210, '#5a5f6e', '#c9ced6', 1);
  warBanner(ctx, w * 0.9, h * 0.86, 195, '#8a6d1f', '#ffe9a3', -1);
  warBanner(ctx, w * 0.5, h * 0.9, 245, '#e25822', '#f2c14e', 1);

  // Cinderwood silhouettes along the bottom.
  const rng = makeRng(7);
  ctx.fillStyle = '#14100c';
  for (let i = 0; i < 26; i++) {
    const x = rng.next() * w;
    const th = 34 + rng.next() * 60;
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x - th * 0.22, h);
    ctx.lineTo(x, h - th);
    ctx.lineTo(x + th * 0.22, h);
    ctx.closePath();
    ctx.fill();
  }
  // Drifting embers.
  const erng = makeRng(23);
  for (let i = 0; i < 70; i++) {
    const ex = (erng.next() * w + timeMs * 0.012 * (0.5 + erng.next())) % w;
    const ey = h - ((erng.next() * h + timeMs * 0.02 * (0.4 + erng.next())) % h);
    ctx.fillStyle = `rgba(255,${140 + Math.floor(erng.next() * 70)},60,${0.35 + erng.next() * 0.5})`;
    ctx.fillRect(ex, ey, 2.4, 2.4);
  }
  // Vignette.
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}
