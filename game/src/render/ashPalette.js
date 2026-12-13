// The ash-and-ember war-banner look: charcoal ground, ember orange,
// bone white, gold trim. Every screen draws from this one palette so the
// game reads as one banner, not a pile of panels.

export const PALETTE = {
  charcoal: '#17140f',
  charcoal2: '#221d16',
  panel: '#262019',
  panelEdge: '#8a6d3b',
  ember: '#e25822',
  emberBright: '#ff8a3c',
  bone: '#f3e9d2',
  boneDim: '#c9b995',
  gold: '#f2c14e',
  goldDim: '#a8842f',
  blood: '#b03030',
  heal: '#7fc46a',
  shieldBlue: '#6ab0d6',
  moveBlue: 'rgba(106,176,214,0.40)',
  attackRed: 'rgba(226,60,40,0.42)',
  ink: '#0d0b08',
};

export const FONT = {
  title: 'Georgia, "Times New Roman", serif',
  body: 'Verdana, Geneva, sans-serif',
};

export function panel(ctx, x, y, w, h, label = null) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,193,78,0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  if (label) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 12px ${FONT.body}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 10, y + 13);
    ctx.fillStyle = 'rgba(242,193,78,0.35)';
    ctx.fillRect(x + 10, y + 22, w - 20, 1);
  }
}

export function text(ctx, str, x, y, size, color, opts = {}) {
  ctx.fillStyle = color;
  ctx.font = `${opts.bold ? 'bold ' : ''}${size}px ${opts.serif ? FONT.title : FONT.body}`;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = 'middle';
  if (opts.shadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillText(str, x + 2, y + 2);
    ctx.fillStyle = color;
  }
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color, opts = {}) {
  ctx.font = `${opts.bold ? 'bold ' : ''}${size}px ${opts.serif ? FONT.title : FONT.body}`;
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      text(ctx, line, x, cy, size, color, opts);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  if (line) text(ctx, line, x, cy, size, color, opts);
  return cy + lineHeight;
}

export function bar(ctx, x, y, w, h, frac, fill, back = '#3a332a') {
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}
