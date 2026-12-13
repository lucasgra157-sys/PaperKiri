import type { Sprite } from './types';

export const PAL = {
  cream: '#FAF1E0',
  paper: '#FFFBF2',
  kraft: '#C9A26B',
  kraftD: '#A87F4C',
  ink: '#4A3826',
  red: '#D9484B',
  redD: '#A93A3E',
  gold: '#E3B34C',
  goldD: '#C08F2F',
  navy: '#33507E',
  navyD: '#26395C',
  pink: '#F4B9C6',
  pinkD: '#E58FA6',
  mint: '#ACDCC5',
  mintD: '#7FBFA0',
  sky: '#A9CBE8',
  skyD: '#7FA8CF',
  butter: '#F6DFA0',
  butterD: '#E0BE6E',
  brown: '#8A5A3B',
  brownD: '#6E4429',
  blonde: '#E9C87E',
  blondeD: '#CBA452',
  skin: '#F6E3CE',
  skinD: '#C9A17C',
  white: '#FFFDF7',
  green: '#9CC9A8',
  greenD: '#7BAF8B',
  blush: '#F3A8B8',
};

export function clamp(v: number, a: number, b: number): number {
  return v < a ? a : v > b ? b : v;
}
export function clamp01(v: number): number {
  return clamp(v, 0, 1);
}
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
export function eio(t: number): number {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
export function eoc(t: number): number {
  t = clamp01(t);
  return 1 - Math.pow(1 - t, 3);
}
export function eic(t: number): number {
  t = clamp01(t);
  return t * t * t;
}
export function eob(t: number): number {
  t = clamp01(t);
  const c = 2.0;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}
export function ss(a: number, b: number, t: number): number {
  t = clamp01((t - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function bump(t: number, c: number, w: number): number {
  const d = (t - c) / w;
  return Math.exp(-d * d * 3);
}
export function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let texCanvas: HTMLCanvasElement | null = null;
function getTex(): HTMLCanvasElement {
  if (texCanvas) return texCanvas;
  const c = document.createElement('canvas');
  c.width = 288;
  c.height = 288;
  const t = c.getContext('2d')!;
  const rnd = mulberry(20261213);
  for (let i = 0; i < 980; i++) {
    const x = rnd() * 288;
    const y = rnd() * 288;
    const a = rnd() * Math.PI;
    const l = 1 + rnd() * 3.4;
    t.strokeStyle = `rgba(110,80,48,${(0.03 + rnd() * 0.075).toFixed(3)})`;
    t.lineWidth = 0.7 + rnd() * 0.8;
    t.beginPath();
    t.moveTo(x, y);
    t.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    t.stroke();
  }
  for (let i = 0; i < 520; i++) {
    const x2 = rnd() * 288;
    const y2 = rnd() * 288;
    const a2 = rnd() * Math.PI;
    const l2 = 1 + rnd() * 3;
    t.strokeStyle = `rgba(255,255,250,${(0.05 + rnd() * 0.09).toFixed(3)})`;
    t.lineWidth = 0.6 + rnd() * 0.7;
    t.beginPath();
    t.moveTo(x2, y2);
    t.lineTo(x2 + Math.cos(a2) * l2, y2 + Math.sin(a2) * l2);
    t.stroke();
  }
  for (let i = 0; i < 90; i++) {
    t.fillStyle = `rgba(96,64,32,${(0.04 + rnd() * 0.06).toFixed(3)})`;
    t.beginPath();
    t.arc(rnd() * 288, rnd() * 288, 0.5 + rnd() * 1.1, 0, Math.PI * 2);
    t.fill();
  }
  texCanvas = c;
  return c;
}

const patCache = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>();
export function patFor(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  let p = patCache.get(ctx);
  if (p === undefined) {
    p = ctx.createPattern(getTex(), 'repeat');
    patCache.set(ctx, p);
  }
  return p;
}

export function paper(tc: CanvasRenderingContext2D, w: number, h: number, alpha = 0.55) {
  tc.save();
  tc.globalCompositeOperation = 'source-atop';
  tc.globalAlpha = alpha;
  const pat = patFor(tc);
  if (pat) {
    tc.fillStyle = pat;
    tc.fillRect(0, 0, w, h);
  }
  tc.restore();
}

export function cutEdge(
  tc: CanvasRenderingContext2D,
  path: Path2D,
  o: { lw?: number; line?: string; hi?: string } = {}
) {
  tc.save();
  tc.lineWidth = o.lw || 3;
  tc.strokeStyle = o.line || 'rgba(96,64,32,0.38)';
  tc.stroke(path);
  tc.clip(path);
  tc.translate(-1.7, -1.7);
  tc.lineWidth = 1.6;
  tc.strokeStyle = o.hi || 'rgba(255,255,255,0.55)';
  tc.stroke(path);
  tc.restore();
}

export function crease(
  tc: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  o: { dark?: string; light?: string; w?: number } = {}
) {
  tc.save();
  tc.lineCap = 'round';
  tc.strokeStyle = o.dark || 'rgba(96,64,32,0.30)';
  tc.lineWidth = o.w || 2;
  tc.beginPath();
  tc.moveTo(x1, y1);
  tc.lineTo(x2, y2);
  tc.stroke();
  tc.strokeStyle = o.light || 'rgba(255,255,255,0.55)';
  tc.lineWidth = (o.w || 2) * 0.7;
  tc.beginPath();
  tc.moveTo(x1 + 1.6, y1 + 1.6);
  tc.lineTo(x2 + 1.6, y2 + 1.6);
  tc.stroke();
  tc.restore();
}

export function creaseCurve(
  tc: CanvasRenderingContext2D,
  fn: (c: CanvasRenderingContext2D) => void,
  o: { dark?: string; light?: string; w?: number } = {}
) {
  tc.save();
  tc.lineCap = 'round';
  tc.strokeStyle = o.dark || 'rgba(96,64,32,0.28)';
  tc.lineWidth = o.w || 2;
  tc.beginPath();
  fn(tc);
  tc.stroke();
  tc.translate(1.6, 1.6);
  tc.strokeStyle = o.light || 'rgba(255,255,255,0.5)';
  tc.lineWidth = (o.w || 2) * 0.7;
  tc.beginPath();
  fn(tc);
  tc.stroke();
  tc.restore();
}

export function punch(tc: CanvasRenderingContext2D, path: Path2D) {
  tc.save();
  tc.globalCompositeOperation = 'destination-out';
  tc.fill(path);
  tc.restore();
  tc.save();
  tc.lineWidth = 2;
  tc.strokeStyle = 'rgba(96,64,32,0.16)';
  tc.stroke(path);
  tc.restore();
}

export function rr(x: number, y: number, w: number, h: number, r: number): Path2D {
  const p = new Path2D();
  const rad = Math.min(r, w / 2, h / 2);
  p.moveTo(x + rad, y);
  p.lineTo(x + w - rad, y);
  p.arcTo(x + w, y, x + w, y + rad, rad);
  p.lineTo(x + w, y + h - rad);
  p.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  p.lineTo(x + rad, y + h);
  p.arcTo(x, y + h, x, y + h - rad, rad);
  p.lineTo(x, y + rad);
  p.arcTo(x, y, x + rad, y, rad);
  p.closePath();
  return p;
}

export function ell(cx0: number, cy0: number, rx: number, ry: number): Path2D {
  const p = new Path2D();
  p.ellipse(cx0, cy0, rx, ry, 0, 0, Math.PI * 2);
  return p;
}

export function starP(
  cx0: number,
  cy0: number,
  rO: number,
  rI: number,
  n: number,
  rot: number
): Path2D {
  const p = new Path2D();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? rO : rI;
    const a = rot + (i * Math.PI) / n;
    const x = cx0 + Math.cos(a) * r;
    const y = cy0 + Math.sin(a) * r;
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}

export function heartP(cx0: number, cy0: number, s: number): Path2D {
  const p = new Path2D();
  p.moveTo(cx0, cy0 + s * 0.62);
  p.bezierCurveTo(cx0 - s, cy0 - s * 0.1, cx0 - s * 0.62, cy0 - s * 0.85, cx0, cy0 - s * 0.28);
  p.bezierCurveTo(cx0 + s * 0.62, cy0 - s * 0.85, cx0 + s, cy0 - s * 0.1, cx0, cy0 + s * 0.62);
  p.closePath();
  return p;
}

export function flowerP(cx0: number, cy0: number, r: number, pet = 5): Path2D {
  const p = new Path2D();
  for (let i = 0; i < pet; i++) {
    const a = (i / pet) * Math.PI * 2 - Math.PI / 2;
    const px = cx0 + Math.cos(a) * r * 0.62;
    const py = cy0 + Math.sin(a) * r * 0.62;
    p.moveTo(px + r * 0.5, py);
    p.arc(px, py, r * 0.5, 0, Math.PI * 2);
  }
  p.moveTo(cx0 + r * 0.3, cy0);
  p.arc(cx0, cy0, r * 0.3, 0, Math.PI * 2);
  return p;
}

export function tabAt(tc: CanvasRenderingContext2D, x: number, y: number, side: number, w = 34, h = 26) {
  const p = new Path2D();
  p.moveTo(x, y - h / 2);
  p.lineTo(x + side * w, y - h / 2 + 6);
  p.lineTo(x + side * w, y + h / 2 - 6);
  p.lineTo(x, y + h / 2);
  p.closePath();
  tc.fillStyle = '#FFF6E4';
  tc.fill(p);
  paper(tc, tc.canvas.width, tc.canvas.height, 0.4);
  cutEdge(tc, p, { lw: 2, line: 'rgba(96,64,32,0.3)' });
  crease(tc, x, y - h / 2 + 2, x, y + h / 2 - 2, { w: 1.6 });
}

export function foldShade(
  tc: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  vert: boolean,
  alpha = 0.16
) {
  const g = vert ? tc.createLinearGradient(x, y, x + w, y) : tc.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, `rgba(96,64,32,${alpha})`);
  g.addColorStop(1, 'rgba(96,64,32,0)');
  tc.fillStyle = g;
  tc.fillRect(x, y, w, h);
}

export function bake(
  w: number,
  h: number,
  ax: number,
  ay: number,
  fn: (tc: CanvasRenderingContext2D) => void,
  opts: { shadow?: boolean; pad?: number; sa?: number; blur?: number; dx?: number; dy?: number } = {}
): Sprite {
  const pad = opts.pad ?? 54;
  const t = document.createElement('canvas');
  t.width = w;
  t.height = h;
  const tc = t.getContext('2d')!;
  fn(tc);
  const c = document.createElement('canvas');
  c.width = w + pad * 2;
  c.height = h + pad * 2;
  const oc = c.getContext('2d')!;
  if (opts.shadow !== false) {
    oc.save();
    oc.shadowColor = `rgba(70,45,20,${opts.sa ?? 0.3})`;
    oc.shadowBlur = opts.blur ?? 16;
    oc.shadowOffsetX = opts.dx ?? 10;
    oc.shadowOffsetY = opts.dy ?? 16;
    oc.drawImage(t, pad, pad);
    oc.restore();
  } else {
    oc.drawImage(t, pad, pad);
  }
  return { c, pad, ax, ay, w, h };
}

export function drawSpr(
  ctx: CanvasRenderingContext2D,
  s: Sprite,
  x: number,
  y: number,
  o: { r?: number; sx?: number; sy?: number; a?: number } = {}
) {
  ctx.save();
  ctx.translate(x, y);
  if (o.r) ctx.rotate(o.r);
  const sx = o.sx ?? 1;
  const sy = o.sy ?? 1;
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  if (o.a !== undefined) ctx.globalAlpha = ctx.globalAlpha * clamp01(o.a);
  ctx.drawImage(s.c, -s.ax - s.pad, -s.ay - s.pad);
  ctx.restore();
}

export function thumbOf(sprites: Sprite | Sprite[], size: number): string {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const t = c.getContext('2d')!;
  const list = Array.isArray(sprites) ? sprites : [sprites];
  for (const s of list) {
    const sc = Math.min((size - 6) / s.w, (size - 6) / s.h);
    t.save();
    t.translate(size / 2, size / 2);
    t.scale(sc, sc);
    t.drawImage(s.c, -s.ax - s.pad, -s.ay - s.pad);
    t.restore();
  }
  return c.toDataURL();
}

export function goldDot(tc: CanvasRenderingContext2D, x: number, y: number, r: number, slit = true) {
  const g = tc.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.2, x, y, r);
  g.addColorStop(0, '#F6DC96');
  g.addColorStop(1, PAL.goldD);
  tc.fillStyle = g;
  tc.beginPath();
  tc.arc(x, y, r, 0, Math.PI * 2);
  tc.fill();
  tc.lineWidth = Math.max(1.6, r * 0.22);
  tc.strokeStyle = PAL.goldD;
  tc.stroke();
  if (slit) {
    tc.save();
    tc.translate(x, y);
    tc.rotate(0.4);
    tc.strokeStyle = 'rgba(96,64,32,0.55)';
    tc.lineWidth = Math.max(1.4, r * 0.18);
    tc.beginPath();
    tc.moveTo(-r * 0.55, 0);
    tc.lineTo(r * 0.55, 0);
    tc.stroke();
    tc.restore();
  }
}

export function bow(tc: CanvasRenderingContext2D, x: number, y: number, s: number, col: string, colD: string) {
  const l = new Path2D();
  l.moveTo(x, y);
  l.lineTo(x - s, y - s * 0.62);
  l.lineTo(x - s * 0.86, y + s * 0.58);
  l.closePath();
  const r = new Path2D();
  r.moveTo(x, y);
  r.lineTo(x + s, y - s * 0.62);
  r.lineTo(x + s * 0.86, y + s * 0.58);
  r.closePath();
  tc.fillStyle = col;
  tc.fill(l);
  tc.fill(r);
  cutEdge(tc, l, { lw: 2 });
  cutEdge(tc, r, { lw: 2 });
  crease(tc, x - s * 0.7, y - s * 0.3, x - s * 0.15, y, { w: 1.4 });
  crease(tc, x + s * 0.7, y - s * 0.3, x + s * 0.15, y, { w: 1.4 });
  tc.fillStyle = colD;
  tc.beginPath();
  tc.arc(x, y, s * 0.24, 0, Math.PI * 2);
  tc.fill();
}

function scallopBack(p: Path2D, x0: number, y0: number, x1: number, y1: number, n: number, depth: number) {
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const xa = x0 + step * i;
    const xb = x0 + step * (i + 1);
    p.quadraticCurveTo((xa + xb) / 2, y0 + depth, xb, y1);
  }
}

function p3scallop(p: Path2D, ax1: number, ay1: number, bx1: number, by1: number, n: number) {
  p.lineTo(ax1, ay1);
  scallopBack(p, ax1, ay1, bx1, by1, n, 30);
}

export interface SpriteBank {
  head: Sprite;
  torso: Sprite;
  undTop: Sprite;
  undBot: Sprite;
  armU: Sprite;
  armL: Sprite;
  legU: Sprite;
  legL: Sprite;
  brad: Sprite;
  hairBack0: Sprite;
  hairFront0: Sprite;
  hairBack1: Sprite;
  hairFront1: Sprite;
  hairBun: Sprite;
  top0: Sprite;
  top1: Sprite;
  top2: Sprite;
  top2Sleeve: Sprite;
  top3: Sprite;
  top3SleeveU: Sprite;
  top3SleeveL: Sprite;
  bot0: Sprite;
  bot1: Sprite;
  bot2: Sprite;
  bot3: Sprite;
  shoe0: Sprite;
  shoe1: Sprite;
  shoe2: Sprite;
  shoe3: Sprite;
  hat: Sprite;
  necklace: Sprite;
  boa: Sprite;
  gloves: Sprite;
  fan: Sprite;
  glasses: Sprite;
  parasol: Sprite;
  packet: Sprite;
  card: Sprite;
  banner: Sprite;
  ornament: Sprite;
  letters1: Sprite[];
  letters2: Sprite[];
}

function makeLetter(ch: string, size: number, bg: string): Sprite {
  const h = Math.round(size * 1.16);
  return bake(
    size,
    h,
    size / 2,
    h / 2,
    (tc) => {
      const p = rr(3, 3, size - 6, h - 6, 10);
      tc.fillStyle = bg;
      tc.fill(p);
      paper(tc, size, h, 0.5);
      cutEdge(tc, p, { lw: 2 });
      if (ch !== ' ') {
        tc.fillStyle = PAL.navy;
        tc.font = `800 ${Math.round(size * 0.7)}px "Baloo 2", Nunito, sans-serif`;
        tc.textAlign = 'center';
        tc.textBaseline = 'middle';
        tc.fillText(ch, size / 2, h * 0.56);
      }
    },
    { pad: 22, blur: 8, dx: 4, dy: 7, sa: 0.3 }
  );
}

export function buildAllSprites(): SpriteBank {
  const head = bake(340, 380, 170, 196, (tc) => {
    const p = ell(170, 192, 148, 162);
    tc.fillStyle = PAL.skin;
    tc.fill(p);
    paper(tc, 340, 380, 0.5);
    cutEdge(tc, p);
    tc.save();
    tc.clip(p);
    tc.strokeStyle = 'rgba(255,255,255,0.35)';
    tc.lineWidth = 10;
    tc.beginPath();
    tc.arc(150, 180, 132, Math.PI * 1.05, Math.PI * 1.55);
    tc.stroke();
    tc.restore();
  });

  const torso = bake(300, 380, 150, 20, (tc) => {
    tabAt(tc, 248, 84, 1);
    tabAt(tc, 52, 84, -1);
    tabAt(tc, 246, 318, 1);
    tabAt(tc, 54, 318, -1);
    const neck = rr(124, -8, 52, 62, 10);
    tc.fillStyle = PAL.skin;
    tc.fill(neck);
    paper(tc, 300, 380, 0.5);
    cutEdge(tc, neck, { lw: 2.4 });
    const p = new Path2D();
    p.moveTo(124, 40);
    p.bezierCurveTo(150, 52, 210, 54, 248, 84);
    p.bezierCurveTo(252, 140, 216, 196, 212, 240);
    p.bezierCurveTo(210, 286, 248, 300, 246, 332);
    p.bezierCurveTo(244, 352, 196, 360, 150, 360);
    p.bezierCurveTo(104, 360, 56, 352, 54, 332);
    p.bezierCurveTo(52, 300, 90, 286, 88, 240);
    p.bezierCurveTo(84, 196, 48, 140, 52, 84);
    p.bezierCurveTo(90, 54, 150, 52, 124, 40);
    p.closePath();
    tc.fillStyle = PAL.skin;
    tc.fill(p);
    paper(tc, 300, 380, 0.5);
    cutEdge(tc, p);
    creaseCurve(tc, (c) => {
      c.moveTo(112, 244);
      c.quadraticCurveTo(150, 252, 188, 244);
    }, { w: 1.6 });
  });

  const undTop = bake(220, 110, 110, 10, (tc) => {
    const p = new Path2D();
    p.moveTo(30, 12);
    p.lineTo(190, 12);
    p.lineTo(190, 58);
    const xs = [190, 163, 136, 110, 83, 56, 30];
    for (let i = 0; i < 6; i++) {
      p.quadraticCurveTo((xs[i] + xs[i + 1]) / 2, 80, xs[i + 1], 58);
    }
    p.closePath();
    tc.fillStyle = PAL.white;
    tc.fill(p);
    paper(tc, 220, 110, 0.5);
    cutEdge(tc, p, { lw: 2.4 });
    crease(tc, 40, 20, 40, 52, { w: 1.4 });
    crease(tc, 180, 20, 180, 52, { w: 1.4 });
    bow(tc, 110, 24, 15, PAL.red, PAL.redD);
  });

  const undBot = bake(230, 150, 115, 10, (tc) => {
    const p = new Path2D();
    p.moveTo(37, 26);
    p.lineTo(193, 26);
    p.quadraticCurveTo(206, 80, 200, 112);
    const xs = [200, 182, 164, 146, 128];
    for (let i = 0; i < 4; i++) p.quadraticCurveTo((xs[i] + xs[i + 1]) / 2, 126, xs[i + 1], 112);
    p.lineTo(115, 84);
    p.lineTo(102, 112);
    const xs2 = [102, 84, 66, 48, 30];
    for (let i = 0; i < 4; i++) p.quadraticCurveTo((xs2[i] + xs2[i + 1]) / 2, 126, xs2[i + 1], 112);
    p.quadraticCurveTo(24, 80, 37, 26);
    p.closePath();
    tc.fillStyle = '#F2E4C8';
    tc.fill(p);
    paper(tc, 230, 150, 0.55);
    cutEdge(tc, p, { lw: 2.4 });
    const band = rr(33, 6, 164, 22, 9);
    tc.fillStyle = '#E8D3B0';
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
    for (let i = 0; i < 5; i++) {
      punch(tc, ell(44 + i * 13, 102, 3.4, 3.4));
      punch(tc, ell(134 + i * 13, 102, 3.4, 3.4));
    }
    crease(tc, 115, 30, 115, 80, { w: 1.5 });
  });

  // Braço superior: pivô (40,26) fica DENTRO do ombro; extremidade inferior vai até +164 (passando do cotovelo l1=150)
  const armU = bake(80, 210, 40, 26, (tc) => {
    const p = rr(18, 4, 44, 186, 22);
    tc.fillStyle = PAL.skin;
    tc.fill(p);
    paper(tc, 80, 210, 0.5);
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 22, 172, 58, 172, { w: 1.6 });
  });

  // Antebraço + mão com pivô (44,18) exatamente no cotovelo; palma centrada em dy=176 (l2=140, l3=36)
  const armL = bake(88, 228, 44, 18, (tc) => {
    const f = rr(26, 2, 36, 158, 18);
    tc.fillStyle = PAL.skin;
    tc.fill(f);
    const h = new Path2D();
    h.moveTo(24, 148);
    h.bezierCurveTo(13, 166, 12, 190, 24, 203);
    h.quadraticCurveTo(30, 209, 36, 206);
    h.quadraticCurveTo(40, 212, 46, 208);
    h.quadraticCurveTo(52, 212, 58, 205);
    h.quadraticCurveTo(66, 200, 68, 188);
    h.bezierCurveTo(72, 172, 70, 160, 64, 150);
    h.quadraticCurveTo(62, 146, 58, 148);
    h.closePath();
    const th = new Path2D();
    th.moveTo(64, 158);
    th.quadraticCurveTo(78, 158, 80, 170);
    th.quadraticCurveTo(80, 180, 70, 180);
    th.quadraticCurveTo(64, 176, 62, 168);
    th.closePath();
    tc.fillStyle = PAL.skin;
    tc.fill(th);
    tc.fill(h);
    paper(tc, 88, 228, 0.5);
    cutEdge(tc, f, { lw: 2.4 });
    cutEdge(tc, h, { lw: 2.4 });
    cutEdge(tc, th, { lw: 2 });
    punch(tc, rr(33, 190, 3, 16, 2));
    punch(tc, rr(45, 192, 3, 16, 2));
    punch(tc, rr(57, 188, 3, 14, 2));
    crease(tc, 28, 150, 60, 150, { w: 1.5 });
    crease(tc, 66, 164, 74, 172, { w: 1.2 });
  });

  const legU = bake(96, 330, 48, 24, (tc) => {
    const p = new Path2D();
    p.moveTo(18, 26);
    p.bezierCurveTo(18, 4, 78, 4, 78, 26);
    p.lineTo(72, 300);
    p.quadraticCurveTo(70, 316, 48, 316);
    p.quadraticCurveTo(26, 316, 24, 300);
    p.closePath();
    tc.fillStyle = PAL.skin;
    tc.fill(p);
    paper(tc, 96, 330, 0.5);
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 28, 300, 68, 300, { w: 1.6 });
  });

  // Perna inferior + pé: joelho em (54,20), tornozelo em (54,290) -> l2=270, sola em y=334 (dy=+44 do tornozelo)
  const legL = bake(124, 354, 54, 20, (tc) => {
    const c = rr(32, 2, 44, 286, 22);
    tc.fillStyle = PAL.skin;
    tc.fill(c);
    const f = new Path2D();
    f.moveTo(36, 276);
    f.lineTo(72, 276);
    f.quadraticCurveTo(80, 286, 94, 292);
    f.quadraticCurveTo(110, 298, 110, 314);
    f.quadraticCurveTo(110, 330, 94, 334);
    f.lineTo(36, 334);
    f.quadraticCurveTo(24, 334, 24, 316);
    f.quadraticCurveTo(24, 296, 32, 286);
    f.closePath();
    tc.fillStyle = PAL.skin;
    tc.fill(f);
    paper(tc, 124, 354, 0.5);
    cutEdge(tc, c, { lw: 2.6 });
    cutEdge(tc, f, { lw: 2.6 });
    punch(tc, rr(95, 304, 3, 17, 2));
    punch(tc, rr(84, 308, 3, 16, 2));
    crease(tc, 34, 272, 72, 272, { w: 1.5 });
    crease(tc, 30, 328, 100, 328, { w: 1.3 });
  });

  const brad = bake(
    30,
    30,
    15,
    15,
    (tc) => {
      goldDot(tc, 15, 15, 11);
    },
    { pad: 16, blur: 6, dx: 3, dy: 5, sa: 0.3 }
  );

  // Cabelos
  const hairBack0 = bake(560, 760, 280, 200, (tc) => {
    const p = new Path2D();
    p.moveTo(280, 14);
    p.bezierCurveTo(430, 30, 510, 140, 506, 300);
    p.quadraticCurveTo(524, 400, 498, 470);
    p.quadraticCurveTo(526, 560, 478, 620);
    p.quadraticCurveTo(500, 690, 440, 716);
    p.quadraticCurveTo(380, 742, 330, 712);
    p.quadraticCurveTo(280, 748, 228, 712);
    p.quadraticCurveTo(176, 744, 118, 714);
    p.quadraticCurveTo(60, 688, 82, 618);
    p.quadraticCurveTo(36, 558, 64, 468);
    p.quadraticCurveTo(38, 398, 56, 298);
    p.bezierCurveTo(52, 140, 130, 30, 280, 14);
    p.closePath();
    tc.fillStyle = PAL.brown;
    tc.fill(p);
    paper(tc, 560, 760, 0.6);
    cutEdge(tc, p, { lw: 3.4 });
    tc.save();
    tc.clip(p);
    tc.fillStyle = 'rgba(160,107,71,0.85)';
    const rib = new Path2D();
    rib.moveTo(120, 90);
    rib.quadraticCurveTo(80, 300, 120, 520);
    rib.quadraticCurveTo(140, 640, 110, 700);
    rib.lineTo(160, 700);
    rib.quadraticCurveTo(190, 560, 150, 380);
    rib.quadraticCurveTo(130, 200, 170, 80);
    rib.closePath();
    tc.fill(rib);
    const rib2 = new Path2D();
    rib2.moveTo(420, 90);
    rib2.quadraticCurveTo(470, 300, 430, 520);
    rib2.quadraticCurveTo(410, 640, 445, 700);
    rib2.lineTo(395, 700);
    rib2.quadraticCurveTo(365, 560, 405, 380);
    rib2.quadraticCurveTo(425, 200, 385, 80);
    rib2.closePath();
    tc.fill(rib2);
    tc.restore();
    for (let i = 0; i < 5; i++) {
      const x0 = 140 + i * 70;
      creaseCurve(
        tc,
        (c) => {
          c.moveTo(x0, 120);
          c.quadraticCurveTo(x0 - 30, 340, x0 + 16, 520);
          c.quadraticCurveTo(x0 + 34, 620, x0 - 8, 690);
        },
        { dark: 'rgba(78,48,26,0.4)', light: 'rgba(226,180,140,0.35)', w: 2.4 }
      );
    }
    punch(tc, ell(96, 330, 13, 20));
    punch(tc, ell(468, 330, 13, 20));
    punch(tc, ell(84, 520, 11, 16));
    punch(tc, ell(482, 520, 11, 16));
    punch(tc, ell(150, 640, 9, 13));
    punch(tc, ell(414, 640, 9, 13));
    punch(tc, ell(280, 700, 8, 8));
  });

  const hairFront0 = bake(400, 360, 200, 190, (tc) => {
    const p = new Path2D();
    p.moveTo(56, 170);
    p.bezierCurveTo(40, 60, 120, 6, 200, 6);
    p.bezierCurveTo(280, 6, 360, 60, 344, 170);
    p.quadraticCurveTo(354, 240, 334, 320);
    p.quadraticCurveTo(322, 338, 310, 322);
    p.quadraticCurveTo(320, 240, 312, 178);
    p.quadraticCurveTo(290, 198, 266, 168);
    p.quadraticCurveTo(244, 200, 222, 168);
    p.quadraticCurveTo(200, 198, 178, 168);
    p.quadraticCurveTo(156, 200, 134, 168);
    p.quadraticCurveTo(112, 196, 96, 174);
    p.quadraticCurveTo(88, 240, 96, 322);
    p.quadraticCurveTo(84, 338, 72, 320);
    p.quadraticCurveTo(50, 240, 56, 170);
    p.closePath();
    tc.fillStyle = PAL.brown;
    tc.fill(p);
    paper(tc, 400, 360, 0.6);
    cutEdge(tc, p, { lw: 3 });
    creaseCurve(tc, (c) => {
      c.moveTo(150, 40);
      c.quadraticCurveTo(130, 110, 140, 164);
    }, { dark: 'rgba(78,48,26,0.4)', light: 'rgba(226,180,140,0.3)' });
    creaseCurve(tc, (c) => {
      c.moveTo(250, 40);
      c.quadraticCurveTo(272, 110, 262, 164);
    }, { dark: 'rgba(78,48,26,0.4)', light: 'rgba(226,180,140,0.3)' });
    const band = new Path2D();
    band.moveTo(74, 96);
    band.quadraticCurveTo(200, 26, 326, 96);
    band.lineTo(318, 120);
    band.quadraticCurveTo(200, 52, 82, 120);
    band.closePath();
    tc.fillStyle = PAL.mint;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
    punch(tc, ell(160, 72, 4, 4));
    punch(tc, ell(200, 64, 4, 4));
    punch(tc, ell(240, 72, 4, 4));
    bow(tc, 96, 104, 17, PAL.pink, PAL.pinkD);
  });

  const hairBack1 = bake(460, 480, 230, 190, (tc) => {
    const p = new Path2D();
    p.moveTo(230, 8);
    p.bezierCurveTo(360, 16, 420, 90, 416, 190);
    p.quadraticCurveTo(436, 260, 404, 330);
    p.quadraticCurveTo(430, 362, 394, 372);
    p.quadraticCurveTo(350, 382, 330, 344);
    p.quadraticCurveTo(290, 376, 230, 368);
    p.quadraticCurveTo(170, 376, 130, 344);
    p.quadraticCurveTo(110, 382, 66, 372);
    p.quadraticCurveTo(30, 362, 56, 330);
    p.quadraticCurveTo(24, 260, 44, 190);
    p.bezierCurveTo(40, 90, 100, 16, 230, 8);
    p.closePath();
    tc.fillStyle = PAL.blonde;
    tc.fill(p);
    paper(tc, 460, 480, 0.6);
    cutEdge(tc, p, { lw: 3.2 });
    for (let i = 0; i < 4; i++) {
      const x0 = 120 + i * 74;
      creaseCurve(
        tc,
        (c) => {
          c.moveTo(x0, 60);
          c.quadraticCurveTo(x0 - 16, 190, x0 + 10, 330);
        },
        { dark: 'rgba(160,120,50,0.42)', light: 'rgba(255,240,200,0.4)', w: 2.2 }
      );
    }
    punch(tc, ell(110, 300, 7, 10));
    punch(tc, ell(350, 300, 7, 10));
    punch(tc, ell(230, 330, 6, 8));
    punch(tc, ell(66, 240, 6, 9));
    punch(tc, ell(396, 240, 6, 9));
  });

  const hairBun = bake(260, 240, 130, 110, (tc) => {
    const b = ell(130, 104, 86, 84);
    tc.fillStyle = PAL.blonde;
    tc.fill(b);
    paper(tc, 260, 240, 0.6);
    cutEdge(tc, b, { lw: 3 });
    creaseCurve(tc, (c) => c.arc(130, 104, 56, 0.4, 4.6), {
      dark: 'rgba(160,120,50,0.45)',
      light: 'rgba(255,240,200,0.4)',
    });
    creaseCurve(tc, (c) => c.arc(130, 104, 30, 2.2, 6.2), {
      dark: 'rgba(160,120,50,0.45)',
      light: 'rgba(255,240,200,0.4)',
    });
    bow(tc, 130, 196, 52, PAL.red, PAL.redD);
    const t1 = new Path2D();
    t1.moveTo(120, 206);
    t1.quadraticCurveTo(104, 228, 112, 238);
    t1.lineTo(128, 232);
    t1.closePath();
    const t2 = new Path2D();
    t2.moveTo(140, 206);
    t2.quadraticCurveTo(156, 228, 148, 238);
    t2.lineTo(132, 232);
    t2.closePath();
    tc.fillStyle = PAL.red;
    tc.fill(t1);
    tc.fill(t2);
    cutEdge(tc, t1, { lw: 1.6 });
    cutEdge(tc, t2, { lw: 1.6 });
  });

  const hairFront1 = bake(380, 240, 190, 170, (tc) => {
    const p = new Path2D();
    p.moveTo(44, 180);
    p.bezierCurveTo(34, 60, 110, 6, 190, 6);
    p.bezierCurveTo(272, 6, 346, 64, 336, 180);
    p.quadraticCurveTo(302, 150, 258, 168);
    p.quadraticCurveTo(206, 192, 152, 150);
    p.quadraticCurveTo(112, 120, 70, 168);
    p.quadraticCurveTo(54, 176, 44, 180);
    p.closePath();
    tc.fillStyle = PAL.blonde;
    tc.fill(p);
    paper(tc, 380, 240, 0.6);
    cutEdge(tc, p, { lw: 3 });
    creaseCurve(tc, (c) => {
      c.moveTo(120, 36);
      c.quadraticCurveTo(180, 90, 250, 140);
    }, { dark: 'rgba(160,120,50,0.42)', light: 'rgba(255,240,200,0.4)' });
    creaseCurve(tc, (c) => {
      c.moveTo(90, 60);
      c.quadraticCurveTo(150, 110, 210, 150);
    }, { dark: 'rgba(160,120,50,0.42)', light: 'rgba(255,240,200,0.4)' });
    punch(tc, ell(300, 120, 5, 7));
    punch(tc, ell(84, 120, 5, 7));
    punch(tc, ell(200, 60, 4, 5));
  });

  // Blusas
  const top0 = bake(340, 330, 170, 26, (tc) => {
    tabAt(tc, 246, 200, 1);
    tabAt(tc, 94, 200, -1);
    const p = new Path2D();
    p.moveTo(128, 14);
    p.quadraticCurveTo(170, 54, 212, 14);
    p.lineTo(256, 28);
    p.quadraticCurveTo(318, 52, 322, 100);
    p.quadraticCurveTo(296, 140, 262, 132);
    p.quadraticCurveTo(250, 160, 246, 190);
    p.quadraticCurveTo(240, 240, 256, 292);
    p.quadraticCurveTo(226, 316, 196, 296);
    p.quadraticCurveTo(170, 320, 144, 296);
    p.quadraticCurveTo(114, 316, 84, 292);
    p.quadraticCurveTo(100, 240, 94, 190);
    p.quadraticCurveTo(90, 160, 78, 132);
    p.quadraticCurveTo(44, 140, 18, 100);
    p.quadraticCurveTo(22, 52, 84, 28);
    p.closePath();
    tc.fillStyle = PAL.white;
    tc.fill(p);
    paper(tc, 340, 330, 0.55);
    cutEdge(tc, p);
    creaseCurve(tc, (c) => {
      c.moveTo(128, 16);
      c.quadraticCurveTo(170, 56, 212, 16);
    }, { w: 1.6 });
    punch(tc, flowerP(130, 150, 16));
    punch(tc, flowerP(210, 150, 16));
    punch(tc, flowerP(170, 222, 18));
    punch(tc, ell(110, 208, 15, 6));
    punch(tc, ell(230, 208, 15, 6));
    punch(tc, ell(146, 266, 14, 6));
    punch(tc, ell(194, 266, 14, 6));
    for (let i = 0; i < 6; i++) punch(tc, ell(110 + i * 24, 278, 4, 4));
    crease(tc, 130, 70, 126, 282, { w: 1.4 });
    crease(tc, 170, 80, 170, 286, { w: 1.4 });
    crease(tc, 210, 70, 214, 282, { w: 1.4 });
    bow(tc, 170, 58, 13, PAL.mint, PAL.mintD);
  });

  const top1 = bake(320, 320, 160, 24, (tc) => {
    tabAt(tc, 244, 200, 1);
    tabAt(tc, 76, 200, -1);
    const p = new Path2D();
    p.moveTo(128, 10);
    p.lineTo(160, 120);
    p.lineTo(192, 10);
    p.lineTo(250, 26);
    p.quadraticCurveTo(232, 90, 238, 140);
    p.quadraticCurveTo(246, 170, 244, 200);
    p.lineTo(250, 282);
    p.lineTo(160, 308);
    p.lineTo(70, 282);
    p.lineTo(76, 200);
    p.quadraticCurveTo(74, 170, 82, 140);
    p.quadraticCurveTo(88, 90, 70, 26);
    p.closePath();
    tc.fillStyle = PAL.kraft;
    tc.fill(p);
    paper(tc, 320, 320, 0.6);
    cutEdge(tc, p);
    const lapL = new Path2D();
    lapL.moveTo(128, 10);
    lapL.lineTo(160, 120);
    lapL.lineTo(112, 86);
    lapL.closePath();
    const lapR = new Path2D();
    lapR.moveTo(192, 10);
    lapR.lineTo(160, 120);
    lapR.lineTo(208, 86);
    lapR.closePath();
    tc.fillStyle = 'rgba(168,127,76,0.9)';
    tc.fill(lapL);
    tc.fill(lapR);
    cutEdge(tc, lapL, { lw: 2 });
    cutEdge(tc, lapR, { lw: 2 });
    crease(tc, 160, 124, 160, 300, { w: 1.8 });
    goldDot(tc, 160, 152, 9);
    goldDot(tc, 160, 198, 9);
    goldDot(tc, 160, 244, 9);
    tc.save();
    tc.setLineDash([6, 5]);
    tc.strokeStyle = 'rgba(96,64,32,0.5)';
    tc.lineWidth = 2;
    tc.stroke(rr(96, 224, 52, 34, 6));
    tc.stroke(rr(172, 224, 52, 34, 6));
    tc.restore();
    crease(tc, 96, 232, 148, 232, { w: 1.5 });
    crease(tc, 172, 232, 224, 232, { w: 1.5 });
  });

  const top2 = bake(300, 300, 150, 24, (tc) => {
    tabAt(tc, 228, 180, 1);
    tabAt(tc, 72, 180, -1);
    const p = new Path2D();
    p.moveTo(108, 12);
    p.quadraticCurveTo(130, 46, 150, 32);
    p.quadraticCurveTo(170, 46, 192, 12);
    p.lineTo(240, 26);
    p.quadraticCurveTo(264, 60, 258, 96);
    p.quadraticCurveTo(244, 106, 232, 102);
    p.quadraticCurveTo(226, 140, 228, 170);
    p.quadraticCurveTo(232, 220, 240, 262);
    p.quadraticCurveTo(210, 284, 180, 266);
    p.quadraticCurveTo(150, 288, 120, 266);
    p.quadraticCurveTo(90, 284, 60, 262);
    p.quadraticCurveTo(68, 220, 72, 170);
    p.quadraticCurveTo(74, 140, 68, 102);
    p.quadraticCurveTo(56, 106, 42, 96);
    p.quadraticCurveTo(36, 60, 60, 26);
    p.closePath();
    tc.fillStyle = PAL.pink;
    tc.fill(p);
    paper(tc, 300, 300, 0.55);
    cutEdge(tc, p);
    tc.save();
    tc.strokeStyle = PAL.sky;
    tc.lineWidth = 8;
    tc.lineCap = 'round';
    tc.beginPath();
    tc.moveTo(64, 258);
    tc.quadraticCurveTo(150, 286, 236, 258);
    tc.stroke();
    tc.restore();
    crease(tc, 110, 60, 104, 250, { w: 1.4 });
    crease(tc, 150, 70, 150, 254, { w: 1.4 });
    crease(tc, 190, 60, 196, 250, { w: 1.4 });
    bow(tc, 150, 36, 12, PAL.sky, PAL.skyD);
  });

  const top2Sleeve = bake(150, 150, 75, 24, (tc) => {
    const p = new Path2D();
    p.moveTo(30, 14);
    p.quadraticCurveTo(75, -8, 120, 14);
    p.quadraticCurveTo(150, 50, 128, 104);
    p.quadraticCurveTo(100, 132, 75, 128);
    p.quadraticCurveTo(50, 132, 22, 104);
    p.quadraticCurveTo(0, 50, 30, 14);
    p.closePath();
    tc.fillStyle = PAL.pink;
    tc.fill(p);
    paper(tc, 150, 150, 0.55);
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 52, 20, 44, 116, { w: 1.4 });
    crease(tc, 75, 16, 75, 120, { w: 1.4 });
    crease(tc, 98, 20, 106, 116, { w: 1.4 });
    const cuff = rr(48, 112, 54, 20, 8);
    tc.fillStyle = PAL.sky;
    tc.fill(cuff);
    cutEdge(tc, cuff, { lw: 2 });
    punch(tc, ell(52, 96, 4, 4));
    punch(tc, ell(75, 100, 4, 4));
    punch(tc, ell(98, 96, 4, 4));
  });

  const top3 = bake(340, 340, 170, 26, (tc) => {
    tabAt(tc, 252, 210, 1);
    tabAt(tc, 88, 210, -1);
    const collar = rr(120, -6, 100, 42, 10);
    tc.fillStyle = PAL.navyD;
    tc.fill(collar);
    paper(tc, 340, 340, 0.5);
    cutEdge(tc, collar, { lw: 2.4 });
    const p = new Path2D();
    p.moveTo(126, 26);
    p.lineTo(214, 26);
    p.lineTo(252, 36);
    p.quadraticCurveTo(260, 140, 254, 220);
    p.lineTo(252, 300);
    p.quadraticCurveTo(170, 316, 88, 300);
    p.lineTo(86, 220);
    p.quadraticCurveTo(80, 140, 88, 36);
    p.closePath();
    tc.fillStyle = PAL.navy;
    tc.fill(p);
    paper(tc, 340, 340, 0.55);
    cutEdge(tc, p);
    const lapL = new Path2D();
    lapL.moveTo(128, 28);
    lapL.lineTo(170, 120);
    lapL.lineTo(112, 92);
    lapL.closePath();
    const lapR = new Path2D();
    lapR.moveTo(212, 28);
    lapR.lineTo(170, 120);
    lapR.lineTo(228, 92);
    lapR.closePath();
    tc.fillStyle = PAL.navyD;
    tc.fill(lapL);
    tc.fill(lapR);
    cutEdge(tc, lapL, { lw: 2 });
    cutEdge(tc, lapR, { lw: 2 });
    crease(tc, 170, 124, 170, 298, { w: 2 });
    punch(tc, starP(120, 180, 14, 6, 5, -Math.PI / 2));
    punch(tc, starP(220, 180, 14, 6, 5, -Math.PI / 2));
    punch(tc, starP(120, 252, 14, 6, 5, -Math.PI / 2));
    punch(tc, starP(220, 252, 14, 6, 5, -Math.PI / 2));
    tc.fillStyle = PAL.gold;
    tc.fill(starP(170, 214, 11, 5, 5, -Math.PI / 2));
    tc.save();
    tc.setLineDash([4, 6]);
    tc.strokeStyle = PAL.gold;
    tc.lineWidth = 2.4;
    tc.beginPath();
    tc.moveTo(170, 130);
    tc.lineTo(170, 296);
    tc.stroke();
    tc.restore();
  });

  // Manga da jaqueta dividida em superior + inferior para dobrar perfeitamente no cotovelo
  const top3SleeveU = bake(110, 196, 55, 24, (tc) => {
    const p = rr(27, 4, 56, 176, 26);
    tc.fillStyle = PAL.navy;
    tc.fill(p);
    paper(tc, 110, 196, 0.55);
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 55, 20, 55, 166, { w: 1.4 });
    punch(tc, starP(55, 86, 9, 4, 5, -Math.PI / 2));
  });

  const top3SleeveL = bake(110, 172, 55, 18, (tc) => {
    const p = rr(29, 2, 52, 148, 22);
    tc.fillStyle = PAL.navy;
    tc.fill(p);
    paper(tc, 110, 172, 0.55);
    cutEdge(tc, p, { lw: 2.6 });
    const cuff = rr(29, 132, 52, 18, 8);
    tc.fillStyle = PAL.gold;
    tc.fill(cuff);
    cutEdge(tc, cuff, { lw: 2 });
    crease(tc, 55, 18, 55, 128, { w: 1.4 });
  });

  // Saias & Calças
  const bot0 = bake(560, 600, 280, 24, (tc) => {
    tabAt(tc, 350, 16, 1);
    tabAt(tc, 210, 16, -1);
    const p = new Path2D();
    p.moveTo(210, 10);
    p.lineTo(350, 10);
    p.bezierCurveTo(368, 180, 470, 380, 505, 540);
    p.quadraticCurveTo(455, 585, 405, 548);
    p.quadraticCurveTo(355, 588, 305, 548);
    p.quadraticCurveTo(255, 588, 205, 548);
    p.quadraticCurveTo(155, 585, 105, 548);
    p.quadraticCurveTo(75, 575, 55, 540);
    p.bezierCurveTo(90, 380, 192, 180, 210, 10);
    p.closePath();
    tc.fillStyle = PAL.pink;
    tc.fill(p);
    paper(tc, 560, 600, 0.55);
    cutEdge(tc, p, { lw: 3.2 });
    const band = rr(206, 2, 148, 26, 10);
    tc.fillStyle = PAL.gold;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2.2 });
    for (let i = 0; i < 6; i++) {
      const xt = 224 + i * 22;
      const xb = 90 + i * 76;
      creaseCurve(
        tc,
        (c) => {
          c.moveTo(xt, 36);
          c.quadraticCurveTo((xt + xb) / 2 - 14, 300, xb, 528);
        },
        { dark: 'rgba(150,70,90,0.30)', light: 'rgba(255,235,240,0.5)', w: 2 }
      );
    }
    const fx = [130, 205, 280, 355, 430];
    for (let i = 0; i < 5; i++) punch(tc, flowerP(fx[i], 470, 15));
    for (let i = 0; i < 4; i++) punch(tc, ell(168 + i * 75, 506, 5, 5));
  });

  const bot1 = bake(460, 720, 230, 24, (tc) => {
    tabAt(tc, 302, 10, 1);
    tabAt(tc, 158, 10, -1);
    const L = new Path2D();
    L.moveTo(160, 30);
    L.lineTo(228, 30);
    L.bezierCurveTo(226, 240, 222, 460, 218, 650);
    L.quadraticCurveTo(146, 672, 74, 650);
    L.bezierCurveTo(88, 460, 120, 240, 160, 30);
    L.closePath();
    const R = new Path2D();
    R.moveTo(232, 30);
    R.lineTo(300, 30);
    R.bezierCurveTo(340, 240, 372, 460, 386, 650);
    R.quadraticCurveTo(314, 672, 242, 650);
    R.bezierCurveTo(238, 460, 234, 240, 232, 30);
    R.closePath();
    tc.fillStyle = PAL.sky;
    tc.fill(L);
    tc.fill(R);
    paper(tc, 460, 720, 0.55);
    cutEdge(tc, L, { lw: 3 });
    cutEdge(tc, R, { lw: 3 });
    creaseCurve(tc, (c) => {
      c.moveTo(148, 70);
      c.quadraticCurveTo(140, 360, 144, 634);
    }, { dark: 'rgba(60,90,130,0.35)', light: 'rgba(235,245,255,0.55)', w: 2 });
    creaseCurve(tc, (c) => {
      c.moveTo(312, 70);
      c.quadraticCurveTo(320, 360, 316, 634);
    }, { dark: 'rgba(60,90,130,0.35)', light: 'rgba(235,245,255,0.55)', w: 2 });
    const band = rr(156, -14, 148, 46, 10);
    tc.fillStyle = PAL.skyD;
    tc.fill(band);
    paper(tc, 460, 720, 0.4);
    cutEdge(tc, band, { lw: 2.4 });
    goldDot(tc, 212, 8, 8);
    goldDot(tc, 248, 8, 8);
    crease(tc, 80, 644, 214, 648, { w: 1.6 });
    crease(tc, 246, 648, 380, 644, { w: 1.6 });
  });

  const bot2 = bake(320, 240, 160, 22, (tc) => {
    tabAt(tc, 236, 60, 1);
    tabAt(tc, 84, 60, -1);
    const p = new Path2D();
    p.moveTo(88, 26);
    p.lineTo(232, 26);
    p.quadraticCurveTo(252, 90, 246, 150);
    const xs = [246, 228, 210, 192, 174];
    for (let i = 0; i < 4; i++) p.quadraticCurveTo((xs[i] + xs[i + 1]) / 2, 166, xs[i + 1], 150);
    p.lineTo(160, 110);
    p.lineTo(146, 150);
    const xs2 = [146, 128, 110, 92, 74];
    for (let i = 0; i < 4; i++) p.quadraticCurveTo((xs2[i] + xs2[i + 1]) / 2, 166, xs2[i + 1], 150);
    p.quadraticCurveTo(68, 90, 88, 26);
    p.closePath();
    tc.fillStyle = '#E8D3B0';
    tc.fill(p);
    paper(tc, 320, 240, 0.6);
    cutEdge(tc, p, { lw: 2.8 });
    const band = rr(84, 4, 152, 24, 9);
    tc.fillStyle = PAL.kraft;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
    goldDot(tc, 160, 16, 7);
    for (let i = 0; i < 5; i++) {
      punch(tc, ell(88 + i * 14, 140, 4.4, 4.4));
      punch(tc, ell(180 + i * 14, 140, 4.4, 4.4));
    }
    tc.save();
    tc.setLineDash([6, 5]);
    tc.strokeStyle = 'rgba(96,64,32,0.5)';
    tc.lineWidth = 2;
    tc.stroke(rr(100, 44, 44, 36, 8));
    tc.stroke(rr(176, 44, 44, 36, 8));
    tc.restore();
    crease(tc, 160, 30, 160, 106, { w: 1.6 });
  });

  const bot3 = bake(520, 460, 260, 22, (tc) => {
    tabAt(tc, 326, 16, 1);
    tabAt(tc, 194, 16, -1);
    const t3 = new Path2D();
    t3.moveTo(120, 232);
    t3.lineTo(400, 232);
    p3scallop(t3, 420, 368, 100, 368, 5);
    t3.lineTo(100, 368);
    t3.quadraticCurveTo(96, 300, 120, 232);
    t3.closePath();
    tc.fillStyle = PAL.pink;
    tc.fill(t3);
    paper(tc, 520, 460, 0.55);
    cutEdge(tc, t3, { lw: 3 });
    foldShade(tc, 100, 232, 320, 30, false, 0.2);
    const t2 = new Path2D();
    t2.moveTo(150, 120);
    t2.lineTo(370, 120);
    t2.quadraticCurveTo(392, 180, 398, 240);
    scallopBack(t2, 398, 240, 122, 240, 4, 26);
    t2.quadraticCurveTo(128, 180, 150, 120);
    t2.closePath();
    tc.fillStyle = PAL.mint;
    tc.fill(t2);
    paper(tc, 520, 460, 0.5);
    cutEdge(tc, t2, { lw: 3 });
    punch(tc, starP(180, 200, 11, 5, 5, -Math.PI / 2));
    punch(tc, starP(260, 206, 11, 5, 5, -Math.PI / 2));
    punch(tc, starP(340, 200, 11, 5, 5, -Math.PI / 2));
    foldShade(tc, 140, 120, 240, 26, false, 0.2);
    const t1 = new Path2D();
    t1.moveTo(196, 24);
    t1.lineTo(324, 24);
    t1.quadraticCurveTo(352, 80, 360, 128);
    scallopBack(t1, 360, 128, 160, 128, 4, 24);
    t1.quadraticCurveTo(168, 80, 196, 24);
    t1.closePath();
    tc.fillStyle = PAL.butter;
    tc.fill(t1);
    paper(tc, 520, 460, 0.5);
    cutEdge(tc, t1, { lw: 3 });
    const band = rr(190, 2, 140, 24, 10);
    tc.fillStyle = PAL.red;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2.2 });
    for (let i = 0; i < 4; i++) crease(tc, 214 + i * 30, 34, 206 + i * 38, 116, { w: 1.4 });
    for (let i = 0; i < 4; i++) crease(tc, 176 + i * 56, 132, 168 + i * 62, 228, { w: 1.4 });
    for (let i = 0; i < 5; i++) crease(tc, 140 + i * 60, 244, 128 + i * 66, 356, { w: 1.4 });
  });

  // SAPATOS CALIBRADOS AO TORNOZELO (ax=54, cobrindo exatamente dx=-34..+64, dy=-16..+50)
  const shoe0 = bake(160, 108, 54, 34, (tc) => {
    const p = new Path2D();
    p.moveTo(22, 14);
    p.quadraticCurveTo(16, 44, 18, 66);
    p.lineTo(20, 76);
    p.quadraticCurveTo(44, 84, 76, 84);
    p.lineTo(108, 82);
    p.quadraticCurveTo(126, 76, 124, 56);
    p.quadraticCurveTo(122, 38, 96, 30);
    p.quadraticCurveTo(72, 22, 54, 32);
    p.quadraticCurveTo(36, 36, 22, 14);
    p.closePath();
    tc.fillStyle = PAL.white;
    tc.fill(p);
    paper(tc, 160, 108, 0.5);
    cutEdge(tc, p, { lw: 2.6 });
    const sole = rr(20, 75, 102, 10, 5);
    tc.fillStyle = '#E8D3B0';
    tc.fill(sole);
    cutEdge(tc, sole, { lw: 1.8 });
    creaseCurve(tc, (c) => {
      c.moveTo(28, 34);
      c.quadraticCurveTo(60, 52, 104, 42);
    }, { w: 1.6 });
    bow(tc, 98, 38, 13, PAL.red, PAL.redD);
    punch(tc, ell(40, 54, 3, 3));
    punch(tc, ell(56, 58, 3, 3));
    punch(tc, ell(72, 60, 3, 3));
  });

  const shoe1 = bake(160, 270, 54, 196, (tc) => {
    const p = new Path2D();
    p.moveTo(26, 16);
    p.lineTo(80, 16);
    p.quadraticCurveTo(86, 106, 82, 194);
    p.quadraticCurveTo(96, 210, 110, 218);
    p.quadraticCurveTo(126, 226, 124, 240);
    p.quadraticCurveTo(122, 248, 106, 250);
    p.lineTo(24, 250);
    p.quadraticCurveTo(16, 250, 16, 236);
    p.quadraticCurveTo(16, 216, 22, 202);
    p.quadraticCurveTo(20, 106, 26, 16);
    p.closePath();
    tc.fillStyle = PAL.kraft;
    tc.fill(p);
    paper(tc, 160, 270, 0.6);
    cutEdge(tc, p, { lw: 2.8 });
    const cuff = rr(22, 8, 62, 24, 8);
    tc.fillStyle = PAL.kraftD;
    tc.fill(cuff);
    cutEdge(tc, cuff, { lw: 2 });
    const sole = rr(16, 238, 110, 14, 6);
    tc.fillStyle = PAL.kraftD;
    tc.fill(sole);
    cutEdge(tc, sole, { lw: 2 });
    tc.save();
    tc.setLineDash([7, 6]);
    tc.strokeStyle = 'rgba(255,246,225,0.8)';
    tc.lineWidth = 2;
    tc.beginPath();
    tc.moveTo(78, 38);
    tc.quadraticCurveTo(82, 112, 78, 188);
    tc.stroke();
    tc.restore();
    for (let i = 0; i < 3; i++) {
      const y = 78 + i * 34;
      crease(tc, 38, y, 68, y + 12, { w: 2, dark: 'rgba(255,246,225,0.75)', light: 'rgba(96,64,32,0.3)' });
      crease(tc, 68, y, 38, y + 12, { w: 2, dark: 'rgba(255,246,225,0.75)', light: 'rgba(96,64,32,0.3)' });
    }
    creaseCurve(tc, (c) => {
      c.moveTo(92, 222);
      c.quadraticCurveTo(108, 218, 120, 232);
    }, { w: 1.5 });
  });

  // Sandálias: sola abaixo do pé (dy=+40..+56), tiras envolvem peito do pé e tornozelo perfeitamente
  const shoe2 = bake(160, 114, 54, 36, (tc) => {
    const sole = rr(18, 76, 104, 16, 8);
    tc.fillStyle = PAL.skyD;
    tc.fill(sole);
    paper(tc, 160, 114, 0.5);
    cutEdge(tc, sole, { lw: 2.4 });
    const strap = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.sqrt(dx * dx + dy * dy);
      const ang = Math.atan2(dy, dx);
      tc.save();
      tc.translate(x0, y0);
      tc.rotate(ang);
      const p = rr(0, -w / 2, len, w, w / 2);
      tc.fillStyle = PAL.sky;
      tc.fill(p);
      cutEdge(tc, p, { lw: 1.8 });
      tc.restore();
    };
    strap(26, 74, 82, 34, 13);
    strap(48, 76, 104, 42, 13);
    strap(74, 78, 116, 56, 12);
    const ank = rr(28, 14, 50, 15, 7);
    tc.fillStyle = PAL.sky;
    tc.fill(ank);
    cutEdge(tc, ank, { lw: 1.8 });
    tc.strokeStyle = PAL.gold;
    tc.lineWidth = 3.4;
    tc.beginPath();
    tc.arc(72, 21, 7, 0, Math.PI * 2);
    tc.stroke();
  });

  // Bico estrela: envolve completamente o pé (dy=-18..+50)
  const shoe3 = bake(176, 114, 54, 34, (tc) => {
    const heel = rr(22, 68, 18, 16, 4);
    tc.fillStyle = PAL.navyD;
    tc.fill(heel);
    cutEdge(tc, heel, { lw: 2 });
    const p = new Path2D();
    p.moveTo(22, 16);
    p.quadraticCurveTo(16, 40, 20, 66);
    p.quadraticCurveTo(22, 78, 36, 80);
    p.lineTo(84, 82);
    p.lineTo(150, 78);
    p.quadraticCurveTo(158, 72, 148, 64);
    p.lineTo(96, 48);
    p.quadraticCurveTo(74, 36, 56, 34);
    p.quadraticCurveTo(36, 36, 22, 16);
    p.closePath();
    tc.fillStyle = PAL.navy;
    tc.fill(p);
    paper(tc, 176, 114, 0.55);
    cutEdge(tc, p, { lw: 2.6 });
    tc.fillStyle = PAL.gold;
    tc.fill(starP(116, 62, 9, 4, 5, -Math.PI / 2));
    punch(tc, starP(70, 56, 7, 3, 5, -Math.PI / 2));
    creaseCurve(tc, (c) => {
      c.moveTo(26, 32);
      c.quadraticCurveTo(54, 48, 92, 46);
    }, { w: 1.5 });
  });

  // Acessórios
  const hat = bake(420, 230, 210, 150, (tc) => {
    const fe = new Path2D();
    fe.moveTo(306, 112);
    fe.quadraticCurveTo(352, 60, 370, 16);
    fe.quadraticCurveTo(384, 52, 352, 96);
    fe.quadraticCurveTo(332, 120, 306, 112);
    fe.closePath();
    tc.fillStyle = PAL.gold;
    tc.fill(fe);
    paper(tc, 420, 230, 0.5);
    cutEdge(tc, fe, { lw: 2 });
    creaseCurve(tc, (c) => {
      c.moveTo(310, 108);
      c.quadraticCurveTo(346, 64, 368, 20);
    }, { w: 1.6 });
    for (let i = 0; i < 4; i++) punch(tc, ell(330 + i * 10, 86 - i * 16, 2.6, 7));
    const brim = ell(210, 150, 200, 46);
    tc.fillStyle = '#F6EBD6';
    tc.fill(brim);
    paper(tc, 420, 230, 0.55);
    cutEdge(tc, brim, { lw: 3 });
    tc.save();
    tc.setLineDash([9, 8]);
    tc.strokeStyle = 'rgba(168,127,76,0.6)';
    tc.lineWidth = 2;
    tc.stroke(ell(210, 150, 176, 34));
    tc.restore();
    const cr = new Path2D();
    cr.moveTo(96, 148);
    cr.quadraticCurveTo(100, 40, 210, 34);
    cr.quadraticCurveTo(320, 40, 324, 148);
    cr.quadraticCurveTo(210, 170, 96, 148);
    cr.closePath();
    tc.fillStyle = PAL.paper;
    tc.fill(cr);
    paper(tc, 420, 230, 0.5);
    cutEdge(tc, cr, { lw: 2.8 });
    creaseCurve(tc, (c) => {
      c.moveTo(150, 52);
      c.quadraticCurveTo(146, 100, 150, 146);
    }, { w: 1.5 });
    creaseCurve(tc, (c) => {
      c.moveTo(270, 52);
      c.quadraticCurveTo(274, 100, 270, 146);
    }, { w: 1.5 });
    const band = new Path2D();
    band.moveTo(98, 120);
    band.quadraticCurveTo(210, 142, 322, 120);
    band.lineTo(324, 146);
    band.quadraticCurveTo(210, 168, 96, 146);
    band.closePath();
    tc.fillStyle = PAL.red;
    tc.fill(band);
    paper(tc, 420, 230, 0.4);
    cutEdge(tc, band, { lw: 2.2 });
    bow(tc, 296, 134, 20, PAL.red, PAL.redD);
  });

  const necklace = bake(260, 140, 130, 16, (tc) => {
    const qp = (t: number) => {
      const x = (1 - t) * (1 - t) * 24 + 2 * (1 - t) * t * 130 + t * t * 236;
      const y = (1 - t) * (1 - t) * 14 + 2 * (1 - t) * t * 120 + t * t * 14;
      return [x, y];
    };
    for (let i = 0; i <= 10; i++) {
      const pt = qp(i / 10);
      goldDot(tc, pt[0], pt[1], 6, false);
    }
    const pd = new Path2D();
    pd.moveTo(130, 88);
    pd.quadraticCurveTo(154, 104, 130, 130);
    pd.quadraticCurveTo(106, 104, 130, 88);
    pd.closePath();
    tc.fillStyle = PAL.red;
    tc.fill(pd);
    paper(tc, 260, 140, 0.45);
    cutEdge(tc, pd, { lw: 2.2 });
    punch(tc, ell(130, 110, 6, 6));
    goldDot(tc, 130, 86, 5, false);
  });

  const boa = bake(460, 260, 230, 20, (tc) => {
    tc.save();
    tc.strokeStyle = 'rgba(229,143,166,0.55)';
    tc.lineWidth = 18;
    tc.lineCap = 'round';
    tc.beginPath();
    tc.moveTo(28, 16);
    tc.quadraticCurveTo(230, 230, 432, 16);
    tc.stroke();
    tc.restore();
    const cols = [PAL.pink, PAL.gold, PAL.white, PAL.pinkD];
    const rnd = mulberry(777);
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = (1 - t) * (1 - t) * 28 + 2 * (1 - t) * t * 230 + t * t * 432;
      const y = (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 212 + t * t * 16;
      const dx = 2 * (1 - t) * (230 - 28) + 2 * t * (432 - 230);
      const dy = 2 * (1 - t) * (212 - 16) + 2 * t * (16 - 212);
      const ang = Math.atan2(dy, dx) + Math.PI / 2 + (rnd() - 0.5) * 0.5;
      tc.save();
      tc.translate(x, y);
      tc.rotate(ang);
      const p = rr(-8, -6, 16, 54 + rnd() * 14, 8);
      tc.fillStyle = cols[i % 4];
      tc.fill(p);
      cutEdge(tc, p, { lw: 1.6 });
      crease(tc, 0, 0, 0, 44, { w: 1.2 });
      tc.restore();
    }
    paper(tc, 460, 260, 0.45);
  });

  // Luvas: âncora (44,18) igual a armL para encaixar exatamente sem sobra de pele!
  const gloves = bake(88, 228, 44, 18, (tc) => {
    const f = rr(22, 0, 44, 160, 21);
    tc.fillStyle = PAL.white;
    tc.fill(f);
    const h = new Path2D();
    h.moveTo(20, 148);
    h.bezierCurveTo(9, 168, 11, 194, 28, 210);
    h.quadraticCurveTo(44, 218, 60, 210);
    h.bezierCurveTo(74, 194, 76, 170, 67, 150);
    h.quadraticCurveTo(64, 145, 60, 148);
    h.closePath();
    const th = ell(72, 168, 10, 13);
    tc.fillStyle = PAL.white;
    tc.fill(th);
    tc.fill(h);
    paper(tc, 88, 228, 0.5);
    cutEdge(tc, f, { lw: 2.4 });
    cutEdge(tc, h, { lw: 2.4 });
    cutEdge(tc, th, { lw: 2 });
    const cuff = new Path2D();
    cuff.moveTo(20, 10);
    cuff.quadraticCurveTo(31, 22, 42, 10);
    cuff.quadraticCurveTo(53, 22, 66, 10);
    cuff.lineTo(66, 0);
    cuff.lineTo(20, 0);
    cuff.closePath();
    tc.fillStyle = PAL.pink;
    tc.fill(cuff);
    cutEdge(tc, cuff, { lw: 1.6 });
    punch(tc, ell(36, 170, 3.4, 3.4));
    punch(tc, ell(46, 174, 3.4, 3.4));
    punch(tc, ell(56, 170, 3.4, 3.4));
    bow(tc, 44, 32, 10, PAL.red, PAL.redD);
    crease(tc, 33, 192, 36, 206, { w: 1.3 });
    crease(tc, 45, 194, 46, 209, { w: 1.3 });
    crease(tc, 57, 192, 58, 205, { w: 1.3 });
  });

  const fan = bake(300, 220, 150, 200, (tc) => {
    const n = 12;
    const a0 = -Math.PI * 0.88;
    const a1 = -Math.PI * 0.12;
    const R = 170;
    const cols = [PAL.mint, PAL.white, PAL.mintD, PAL.white];
    for (let i = 0; i < n; i++) {
      const aa = a0 + ((a1 - a0) * i) / n;
      const ab = a0 + ((a1 - a0) * (i + 1)) / n;
      const p = new Path2D();
      p.moveTo(150, 200);
      p.lineTo(150 + Math.cos(aa) * R, 200 + Math.sin(aa) * R);
      p.arc(150, 200, R, aa, ab);
      p.closePath();
      tc.fillStyle = cols[i % 4];
      tc.fill(p);
      crease(tc, 150, 200, 150 + Math.cos(aa) * R, 200 + Math.sin(aa) * R, { w: 1.4 });
    }
    const out = new Path2D();
    out.moveTo(150, 200);
    out.lineTo(150 + Math.cos(a0) * R, 200 + Math.sin(a0) * R);
    out.arc(150, 200, R, a0, a1);
    out.closePath();
    paper(tc, 300, 220, 0.5);
    cutEdge(tc, out, { lw: 2.6 });
    for (let i = 0; i < 8; i++) {
      const am = a0 + ((a1 - a0) * (i + 0.5)) / 8;
      punch(tc, ell(150 + Math.cos(am) * 120, 200 + Math.sin(am) * 120, 5, 5));
    }
    tc.strokeStyle = PAL.goldD;
    tc.lineWidth = 5;
    tc.lineCap = 'round';
    tc.beginPath();
    tc.moveTo(150, 200);
    tc.lineTo(150 + Math.cos(a0) * R, 200 + Math.sin(a0) * R);
    tc.stroke();
    tc.beginPath();
    tc.moveTo(150, 200);
    tc.lineTo(150 + Math.cos(a1) * R, 200 + Math.sin(a1) * R);
    tc.stroke();
    goldDot(tc, 150, 200, 10);
  });

  const glasses = bake(300, 110, 150, 55, (tc) => {
    tc.fillStyle = 'rgba(255,253,247,0.20)';
    tc.beginPath();
    tc.arc(94, 55, 42, 0, Math.PI * 2);
    tc.fill();
    tc.beginPath();
    tc.arc(206, 55, 42, 0, Math.PI * 2);
    tc.fill();
    tc.strokeStyle = PAL.navy;
    tc.lineWidth = 6;
    tc.lineCap = 'round';
    tc.beginPath();
    tc.arc(94, 55, 44, 0, Math.PI * 2);
    tc.stroke();
    tc.beginPath();
    tc.arc(206, 55, 44, 0, Math.PI * 2);
    tc.stroke();
    tc.beginPath();
    tc.moveTo(138, 50);
    tc.quadraticCurveTo(150, 40, 162, 50);
    tc.stroke();
    tc.beginPath();
    tc.moveTo(50, 50);
    tc.lineTo(12, 42);
    tc.stroke();
    tc.beginPath();
    tc.moveTo(250, 50);
    tc.lineTo(288, 42);
    tc.stroke();
    tc.strokeStyle = 'rgba(255,255,255,0.65)';
    tc.lineWidth = 3;
    tc.beginPath();
    tc.moveTo(72, 72);
    tc.lineTo(88, 44);
    tc.stroke();
    tc.beginPath();
    tc.moveTo(184, 72);
    tc.lineTo(200, 44);
    tc.stroke();
    tc.fillStyle = PAL.gold;
    tc.fill(starP(56, 24, 7, 3, 5, -Math.PI / 2));
    tc.fill(starP(244, 24, 7, 3, 5, -Math.PI / 2));
  });

  const parasol = bake(500, 360, 250, 330, (tc) => {
    const n = 6;
    const x0 = 10;
    const x1 = 490;
    const yb = 300;
    const apex: [number, number] = [250, 26];
    const cols = [PAL.red, PAL.white];
    for (let i = 0; i < n; i++) {
      const xa = x0 + ((x1 - x0) * i) / n;
      const xb = x0 + ((x1 - x0) * (i + 1)) / n;
      const p = new Path2D();
      p.moveTo(apex[0], apex[1]);
      p.quadraticCurveTo(xa + (xb - xa) * 0.1, yb - 140, xa, yb);
      p.quadraticCurveTo((xa + xb) / 2, yb + 34, xb, yb);
      p.quadraticCurveTo(xb - (xb - xa) * 0.1, yb - 140, apex[0], apex[1]);
      p.closePath();
      tc.fillStyle = cols[i % 2];
      tc.fill(p);
      cutEdge(tc, p, { lw: 2 });
      crease(tc, apex[0], apex[1], xa, yb, { w: 1.6 });
    }
    const whole = new Path2D();
    whole.moveTo(apex[0], apex[1]);
    whole.quadraticCurveTo(x0 + 10, yb - 150, x0, yb);
    for (let i = 0; i < n; i++) {
      const xa2 = x0 + ((x1 - x0) * i) / n;
      const xb2 = x0 + ((x1 - x0) * (i + 1)) / n;
      whole.quadraticCurveTo((xa2 + xb2) / 2, yb + 34, xb2, yb);
    }
    whole.quadraticCurveTo(x1 - 10, yb - 150, apex[0], apex[1]);
    whole.closePath();
    paper(tc, 500, 360, 0.5);
    cutEdge(tc, whole, { lw: 3 });
    for (let i = 0; i < n; i++) {
      const am = x0 + ((x1 - x0) * (i + 0.5)) / n;
      punch(tc, ell(am, yb - 60, 4.4, 4.4));
    }
    const tip = rr(246, 0, 8, 30, 4);
    tc.fillStyle = PAL.goldD;
    tc.fill(tip);
    goldDot(tc, 250, 10, 8, false);
  });

  const packet = bake(
    180,
    130,
    90,
    65,
    (tc) => {
      const p = rr(10, 14, 160, 102, 8);
      tc.fillStyle = PAL.paper;
      tc.fill(p);
      paper(tc, 180, 130, 0.55);
      cutEdge(tc, p, { lw: 2.4 });
      const flap = new Path2D();
      flap.moveTo(170, 14);
      flap.lineTo(118, 14);
      flap.lineTo(170, 62);
      flap.closePath();
      tc.fillStyle = '#F6EAD2';
      tc.fill(flap);
      cutEdge(tc, flap, { lw: 1.8 });
      crease(tc, 12, 66, 168, 52, { w: 1.8 });
    },
    { pad: 36, blur: 12, dx: 7, dy: 11, sa: 0.28 }
  );

  const card = bake(240, 300, 120, 150, (tc) => {
    const p = rr(8, 8, 224, 284, 14);
    tc.fillStyle = PAL.white;
    tc.fill(p);
    paper(tc, 240, 300, 0.5);
    cutEdge(tc, p, { lw: 2.6 });
    tc.save();
    tc.setLineDash([8, 7]);
    tc.strokeStyle = 'rgba(168,127,76,0.55)';
    tc.lineWidth = 2;
    tc.stroke(rr(20, 20, 200, 260, 10));
    tc.restore();
    goldDot(tc, 120, 30, 9);
  });

  const banner = bake(960, 230, 480, 115, (tc) => {
    const tl = new Path2D();
    tl.moveTo(70, 52);
    tl.lineTo(6, 40);
    tl.lineTo(34, 115);
    tl.lineTo(6, 192);
    tl.lineTo(70, 180);
    tl.closePath();
    const tr = new Path2D();
    tr.moveTo(890, 52);
    tr.lineTo(954, 40);
    tr.lineTo(926, 115);
    tr.lineTo(954, 192);
    tr.lineTo(890, 180);
    tr.closePath();
    tc.fillStyle = PAL.redD;
    tc.fill(tl);
    tc.fill(tr);
    cutEdge(tc, tl, { lw: 2.4 });
    cutEdge(tc, tr, { lw: 2.4 });
    const p = rr(60, 38, 840, 154, 18);
    tc.fillStyle = PAL.paper;
    tc.fill(p);
    paper(tc, 960, 230, 0.5);
    cutEdge(tc, p, { lw: 3 });
    tc.save();
    tc.setLineDash([12, 9]);
    tc.strokeStyle = 'rgba(192,143,47,0.7)';
    tc.lineWidth = 2.4;
    tc.stroke(rr(76, 52, 808, 126, 12));
    tc.restore();
    tc.fillStyle = PAL.gold;
    tc.fill(starP(104, 115, 15, 6, 5, -Math.PI / 2));
    tc.fill(starP(856, 115, 15, 6, 5, -Math.PI / 2));
  });

  const ornament = bake(
    140,
    140,
    20,
    20,
    (tc) => {
      const h = rr(10, 10, 112, 10, 5);
      const v = rr(10, 10, 10, 112, 5);
      tc.fillStyle = PAL.gold;
      tc.fill(h);
      tc.fill(v);
      cutEdge(tc, h, { lw: 1.6 });
      cutEdge(tc, v, { lw: 1.6 });
      tc.strokeStyle = PAL.gold;
      tc.lineWidth = 6;
      tc.lineCap = 'round';
      tc.beginPath();
      tc.arc(34, 34, 52, 0, Math.PI / 2);
      tc.stroke();
      goldDot(tc, 126, 15, 7, false);
      goldDot(tc, 15, 126, 7, false);
    },
    { pad: 30, blur: 10, dx: 5, dy: 8, sa: 0.25 }
  );

  const cols = [PAL.pink, PAL.butter, PAL.mint, PAL.sky, PAL.white];
  const t1 = 'Look Perfeito';
  const t2 = 'Kirigami!';
  const letters1 = Array.from(t1).map((ch, i) => makeLetter(ch, 58, cols[i % 5]));
  const letters2 = Array.from(t2).map((ch, i) => makeLetter(ch, 88, cols[(i + 2) % 5]));

  return {
    head,
    torso,
    undTop,
    undBot,
    armU,
    armL,
    legU,
    legL,
    brad,
    hairBack0,
    hairFront0,
    hairBack1,
    hairFront1,
    hairBun,
    top0,
    top1,
    top2,
    top2Sleeve,
    top3,
    top3SleeveU,
    top3SleeveL,
    bot0,
    bot1,
    bot2,
    bot3,
    shoe0,
    shoe1,
    shoe2,
    shoe3,
    hat,
    necklace,
    boa,
    gloves,
    fan,
    glasses,
    parasol,
    packet,
    card,
    banner,
    ornament,
    letters1,
    letters2,
  };
}
