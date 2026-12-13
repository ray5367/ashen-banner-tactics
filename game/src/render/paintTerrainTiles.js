// Paints one battlefield tile: ash plain, cinderwood trees, broken ruins,
// ember hills, ash cliffs with a visible face, black river, old road.
// Height is drawn, not implied — taller ground literally stands taller,
// with contour chevrons so the one rule can be read at a glance.

import { TERRAIN } from '../content/terrain8.js';
import { makeRng } from '../sim/seededRng.js';

function speckles(ctx, x, y, s, color, seed, n = 7) {
  const rng = makeRng(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const px = x + 4 + rng.next() * (s - 8);
    const py = y + 4 + rng.next() * (s - 8);
    ctx.fillRect(px, py, 2.5, 2.5);
  }
}

function tree(ctx, cx, cy, s, dark) {
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(cx - 1.5, cy + s * 0.08, 3, s * 0.22);
  ctx.fillStyle = dark ? '#22382a' : '#2e4a34';
  ctx.beginPath();
  ctx.moveTo(cx, cy - s * 0.42);
  ctx.lineTo(cx - s * 0.2, cy + s * 0.14);
  ctx.lineTo(cx + s * 0.2, cy + s * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,138,60,0.5)';
  ctx.beginPath();
  ctx.arc(cx + s * 0.06, cy - s * 0.2, 2, 0, Math.PI * 2);
  ctx.fill();
}

export function paintTile(ctx, tile, x, y, s) {
  const t = TERRAIN[tile.terrain];
  const seed = tile.x * 131 + tile.y * 197 + 17;
  ctx.fillStyle = t.base;
  ctx.fillRect(x, y, s, s);
  speckles(ctx, x, y, s, t.speck, seed);

  const cx = x + s / 2, cy = y + s / 2;
  switch (tile.terrain) {
    case 'forest':
      tree(ctx, cx - s * 0.18, cy - s * 0.05, s * 0.9, false);
      tree(ctx, cx + s * 0.2, cy + s * 0.12, s * 0.75, true);
      tree(ctx, cx + s * 0.05, cy - s * 0.22, s * 0.6, false);
      break;
    case 'ruin': {
      ctx.fillStyle = '#8d8474';
      ctx.fillRect(x + s * 0.14, y + s * 0.3, s * 0.14, s * 0.55);
      ctx.fillRect(x + s * 0.68, y + s * 0.18, s * 0.14, s * 0.67);
      ctx.fillRect(x + s * 0.14, y + s * 0.22, s * 0.68, s * 0.12);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x + s * 0.14, y + s * 0.8, s * 0.68, 3);
      break;
    }
    case 'hill':
    case 'cliff': {
      // A raised plateau with a lit top and a dark south face.
      const lift = tile.terrain === 'cliff' ? s * 0.2 : s * 0.11;
      ctx.fillStyle = tile.terrain === 'cliff' ? '#4c2c1c' : '#543d26';
      ctx.fillRect(x + 3, y + s - lift - 2, s - 6, lift);
      ctx.fillStyle = tile.terrain === 'cliff' ? '#96603c' : '#85643f';
      ctx.fillRect(x + 3, y + 3, s - 6, s - lift - 5);
      speckles(ctx, x + 3, y + 3, s - 6, tile.terrain === 'cliff' ? '#b57a4c' : '#9a7748', seed + 5, 5);
      // Height chevrons: one per level, gold on cliff.
      ctx.strokeStyle = tile.terrain === 'cliff' ? '#f2c14e' : 'rgba(243,233,210,0.75)';
      ctx.lineWidth = 2.4;
      const levels = tile.terrain === 'cliff' ? 2 : 1;
      for (let i = 0; i < levels; i++) {
        const yy = y + s * 0.3 + i * s * 0.16;
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.16, yy + s * 0.07);
        ctx.lineTo(cx, yy - s * 0.05);
        ctx.lineTo(cx + s * 0.16, yy + s * 0.07);
        ctx.stroke();
      }
      break;
    }
    case 'water': {
      ctx.strokeStyle = 'rgba(160,210,235,0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const yy = y + s * (0.28 + i * 0.22);
        ctx.beginPath();
        ctx.moveTo(x + s * 0.12, yy);
        ctx.quadraticCurveTo(cx, yy - s * 0.09, x + s * 0.88, yy);
        ctx.stroke();
      }
      break;
    }
    case 'road': {
      ctx.fillStyle = '#7d6b50';
      ctx.fillRect(x, y + s * 0.34, s, s * 0.32);
      ctx.fillStyle = 'rgba(243,233,210,0.35)';
      for (let i = 0; i < 3; i++) ctx.fillRect(x + s * (0.14 + i * 0.32), cy - 1, s * 0.16, 2);
      break;
    }
    case 'ash': {
      ctx.fillStyle = 'rgba(201,206,214,0.16)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + s * 0.12, s * 0.34, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default:
      break;
  }
  ctx.strokeStyle = 'rgba(13,11,8,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
}
