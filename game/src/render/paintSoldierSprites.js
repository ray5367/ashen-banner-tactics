// Big readable soldier sprites, drawn from shapes: a cloaked body in the
// banner's cloth, a head, and a weapon silhouette that names the class at
// a glance — spear, bow, sword, staff, mace, dagger, crossbow, hammer,
// orb, wrench, axe, or the banner itself. Commanders stand taller and
// wear a gold crown-band; phase II sets their cloth alight at the hem.

import { bannerById } from '../content/bannersAndClasses.js';

function weapon(ctx, kind, cx, cy, s, trim, facing) {
  const f = facing;
  ctx.strokeStyle = '#2b2118';
  ctx.fillStyle = '#c9ced6';
  ctx.lineWidth = Math.max(2, s * 0.045);
  ctx.lineCap = 'round';
  const hx = cx + f * s * 0.3, hy = cy + s * 0.02;
  switch (kind) {
    case 'spear':
      ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.34); ctx.lineTo(hx + f * s * 0.1, hy - s * 0.52); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx + f * s * 0.1, hy - s * 0.66);
      ctx.lineTo(hx + f * s * 0.02, hy - s * 0.48);
      ctx.lineTo(hx + f * s * 0.19, hy - s * 0.48);
      ctx.closePath(); ctx.fill();
      break;
    case 'bow':
      ctx.strokeStyle = '#6e4a26';
      ctx.beginPath(); ctx.arc(hx, hy - s * 0.08, s * 0.3, -1.25, 1.25, f < 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(243,233,210,0.8)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hx + f * s * 0.1, hy - s * 0.36);
      ctx.lineTo(hx + f * s * 0.1, hy + s * 0.2);
      ctx.stroke();
      break;
    case 'sword':
      ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.1); ctx.lineTo(hx + f * s * 0.3, hy - s * 0.34); ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.beginPath(); ctx.moveTo(hx - f * s * 0.06, hy + s * 0.02); ctx.lineTo(hx + f * s * 0.1, hy + s * 0.14); ctx.stroke();
      break;
    case 'staff': case 'orb': {
      ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.36); ctx.lineTo(hx, hy - s * 0.42); ctx.stroke();
      ctx.fillStyle = kind === 'staff' ? '#ff8a3c' : '#9a6ae0';
      ctx.beginPath(); ctx.arc(hx, hy - s * 0.5, s * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(hx - s * 0.03, hy - s * 0.54, s * 0.035, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'mace': case 'hammer': {
      ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.16); ctx.lineTo(hx + f * s * 0.16, hy - s * 0.3); ctx.stroke();
      ctx.fillStyle = kind === 'mace' ? '#c9ced6' : '#8d8474';
      if (kind === 'mace') { ctx.beginPath(); ctx.arc(hx + f * s * 0.19, hy - s * 0.37, s * 0.11, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(hx + f * s * 0.05, hy - s * 0.48, s * 0.26, s * 0.17);
      break;
    }
    case 'dagger':
      ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.08); ctx.lineTo(hx + f * s * 0.24, hy - s * 0.14); ctx.stroke();
      break;
    case 'crossbow':
      ctx.strokeStyle = '#6e4a26';
      ctx.beginPath(); ctx.moveTo(hx - f * s * 0.1, hy); ctx.lineTo(hx + f * s * 0.34, hy - s * 0.06); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx + f * s * 0.3, hy - s * 0.24); ctx.lineTo(hx + f * s * 0.3, hy + s * 0.14); ctx.stroke();
      break;
    case 'wrench':
      ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.14); ctx.lineTo(hx + f * s * 0.14, hy - s * 0.24); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx + f * s * 0.17, hy - s * 0.3, s * 0.09, 0.6, 5.2); ctx.stroke();
      break;
    case 'axe':
      ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.3); ctx.lineTo(hx + f * s * 0.12, hy - s * 0.42); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx + f * s * 0.12, hy - s * 0.46);
      ctx.quadraticCurveTo(hx + f * s * 0.44, hy - s * 0.34, hx + f * s * 0.34, hy - s * 0.08);
      ctx.quadraticCurveTo(hx + f * s * 0.18, hy - s * 0.2, hx + f * s * 0.12, hy - s * 0.2);
      ctx.closePath(); ctx.fill();
      break;
    case 'banner': {
      ctx.beginPath(); ctx.moveTo(hx, hy + s * 0.38); ctx.lineTo(hx, hy - s * 0.62); ctx.stroke();
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.moveTo(hx, hy - s * 0.62);
      ctx.lineTo(hx + f * s * 0.42, hy - s * 0.5);
      ctx.lineTo(hx, hy - s * 0.34);
      ctx.closePath(); ctx.fill();
      break;
    }
    default:
      break;
  }
}

// Draws a soldier centred at (cx, cy) with body height ~s. facing: 1 right, -1 left.
export function paintSoldier(ctx, unit, cx, cy, s, opts = {}) {
  const banner = bannerById(unit.bannerId);
  const facing = unit.side === 'player' ? 1 : -1;
  const tall = unit.isCommander ? 1.18 : 1;
  const h = s * tall;
  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + h * 0.46, s * 0.34, s * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak body: a tapered banner of cloth.
  ctx.fillStyle = banner.clothDark;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.3, cy + h * 0.46);
  ctx.quadraticCurveTo(cx - s * 0.34, cy - h * 0.05, cx - s * 0.17, cy - h * 0.3);
  ctx.lineTo(cx + s * 0.17, cy - h * 0.3);
  ctx.quadraticCurveTo(cx + s * 0.34, cy - h * 0.05, cx + s * 0.3, cy + h * 0.46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = banner.cloth;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.22, cy + h * 0.46);
  ctx.quadraticCurveTo(cx - s * 0.24, cy - h * 0.02, cx - s * 0.12, cy - h * 0.3);
  ctx.lineTo(cx + s * 0.12, cy - h * 0.3);
  ctx.quadraticCurveTo(cx + s * 0.24, cy - h * 0.02, cx + s * 0.22, cy + h * 0.46);
  ctx.closePath();
  ctx.fill();
  // Trim sash + belt.
  ctx.strokeStyle = banner.trim;
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.14, cy - h * 0.26);
  ctx.lineTo(cx + s * 0.16, cy + h * 0.16);
  ctx.stroke();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(cx - s * 0.2, cy + h * 0.14, s * 0.4, s * 0.07);
  // Phase II hem fire.
  if (unit.phase2) {
    ctx.fillStyle = 'rgba(255,138,60,0.85)';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * s * 0.11 - s * 0.05, cy + h * 0.46);
      ctx.lineTo(cx + i * s * 0.11, cy + h * 0.46 - s * (0.14 + (i % 2 ? 0.06 : 0)));
      ctx.lineTo(cx + i * s * 0.11 + s * 0.05, cy + h * 0.46);
      ctx.closePath(); ctx.fill();
    }
  }
  // Head + helm band.
  ctx.fillStyle = banner.skin;
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.4, s * 0.155, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = unit.isCommander ? '#f2c14e' : banner.clothDark;
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.43, s * 0.165, Math.PI * 1.02, Math.PI * 1.98);
  ctx.lineTo(cx + s * 0.165, cy - h * 0.4);
  ctx.lineTo(cx - s * 0.165, cy - h * 0.4);
  ctx.closePath();
  ctx.fill();
  if (unit.isCommander) {
    ctx.fillStyle = '#f2c14e';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * s * 0.11 - s * 0.045, cy - h * 0.52);
      ctx.lineTo(cx + i * s * 0.11, cy - h * 0.66);
      ctx.lineTo(cx + i * s * 0.11 + s * 0.045, cy - h * 0.52);
      ctx.closePath(); ctx.fill();
    }
  }
  // Eye slit toward facing.
  ctx.fillStyle = '#17140f';
  ctx.fillRect(cx + facing * s * 0.05 - 1.5, cy - h * 0.42, 3, 3);
  weapon(ctx, unit.weapon, cx, cy - h * 0.05, s, banner.trim, facing);
  if (opts.dim) {
    ctx.fillStyle = 'rgba(23,20,15,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, s * 0.42, h * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A portrait bust for codex / turn-order chips.
export function paintPortrait(ctx, unitLike, cx, cy, s) {
  paintSoldier(ctx, { ...unitLike, side: unitLike.side || 'player' }, cx, cy + s * 0.1, s);
}
