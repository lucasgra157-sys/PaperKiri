import { HAIR_COLORS, SKIN_TONES } from './collections';
import type { PaperPatternId, Sprite } from './types';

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

const patternTileCache = new Map<PaperPatternId, HTMLCanvasElement>();
function getPatternTile(id: PaperPatternId): HTMLCanvasElement | null {
  if (id === 'plain') return null;
  const hit = patternTileCache.get(id);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const tc = c.getContext('2d')!;

  if (id === 'lace') {
    tc.strokeStyle = 'rgba(255,255,255,0.68)';
    tc.lineWidth = 2;
    for (let x = 0; x <= 96; x += 24) {
      for (let y = 0; y <= 96; y += 24) {
        tc.beginPath();
        tc.arc(x, y, 11, 0, Math.PI * 2);
        tc.stroke();
        tc.fillStyle = 'rgba(255,255,255,0.35)';
        tc.beginPath();
        tc.arc(x + 12, y + 12, 2.5, 0, Math.PI * 2);
        tc.fill();
      }
    }
  } else if (id === 'kraft') {
    const rnd = mulberry(919);
    for (let i = 0; i < 140; i++) {
      tc.fillStyle = i % 2 ? 'rgba(130,85,40,0.16)' : 'rgba(255,236,205,0.18)';
      tc.fillRect(rnd() * 96, rnd() * 96, 2 + rnd() * 4, 1.5);
    }
  } else if (id === 'metallic') {
    const g = tc.createLinearGradient(0, 0, 96, 96);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.35, 'rgba(255,248,210,0.42)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.62)');
    g.addColorStop(0.65, 'rgba(227,179,76,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    tc.fillStyle = g;
    tc.fillRect(0, 0, 96, 96);
  } else if (id === 'glitter') {
    const rnd = mulberry(424);
    for (let i = 0; i < 42; i++) {
      const gx = rnd() * 96;
      const gy = rnd() * 96;
      const r = 1.4 + rnd() * 2.2;
      tc.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.85)' : i % 3 === 1 ? 'rgba(255,232,140,0.7)' : 'rgba(255,190,220,0.6)';
      tc.beginPath();
      tc.arc(gx, gy, r, 0, Math.PI * 2);
      tc.fill();
    }
  } else if (id === 'polka') {
    tc.fillStyle = 'rgba(255,255,255,0.52)';
    for (let y = 12; y < 96; y += 24) {
      const off = (Math.floor(y / 24) % 2) * 12;
      for (let x = 12; x < 96; x += 24) {
        tc.beginPath();
        tc.arc((x + off) % 96, y, 5.2, 0, Math.PI * 2);
        tc.fill();
      }
    }
  } else if (id === 'stripes') {
    tc.fillStyle = 'rgba(255,255,255,0.34)';
    for (let x = -48; x < 144; x += 18) {
      tc.beginPath();
      tc.moveTo(x, 0);
      tc.lineTo(x + 8, 0);
      tc.lineTo(x + 56, 96);
      tc.lineTo(x + 48, 96);
      tc.closePath();
      tc.fill();
    }
  } else if (id === 'gingham') {
    tc.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 96; i += 24) {
      tc.fillRect(i, 0, 12, 96);
      tc.fillRect(0, i, 96, 12);
    }
  } else if (id === 'stars') {
    tc.fillStyle = 'rgba(255,246,180,0.65)';
    tc.fill(starP(24, 24, 7, 3, 5, -Math.PI / 2));
    tc.fill(starP(72, 72, 7, 3, 5, -Math.PI / 2));
    tc.fillStyle = 'rgba(255,255,255,0.55)';
    tc.fill(starP(72, 24, 5, 2.2, 5, -Math.PI / 2));
    tc.fill(starP(24, 72, 5, 2.2, 5, -Math.PI / 2));
  } else if (id === 'flowers') {
    tc.fillStyle = 'rgba(255,255,255,0.58)';
    tc.fill(flowerP(24, 24, 9));
    tc.fill(flowerP(72, 72, 9));
    tc.fillStyle = 'rgba(227,179,76,0.75)';
    tc.beginPath();
    tc.arc(24, 24, 3, 0, Math.PI * 2);
    tc.arc(72, 72, 3, 0, Math.PI * 2);
    tc.fill();
  } else if (id === 'hearts') {
    tc.fillStyle = 'rgba(255,255,255,0.55)';
    tc.fill(heartP(24, 24, 10));
    tc.fill(heartP(72, 72, 10));
    tc.fillStyle = 'rgba(217,72,75,0.32)';
    tc.fill(heartP(72, 24, 8));
    tc.fill(heartP(24, 72, 8));
  } else if (id === 'rainbow') {
    const g = tc.createLinearGradient(0, 0, 96, 96);
    g.addColorStop(0, 'rgba(255,130,170,0.34)');
    g.addColorStop(0.25, 'rgba(255,214,112,0.34)');
    g.addColorStop(0.5, 'rgba(150,230,190,0.34)');
    g.addColorStop(0.75, 'rgba(130,200,255,0.34)');
    g.addColorStop(1, 'rgba(195,155,245,0.34)');
    tc.fillStyle = g;
    tc.fillRect(0, 0, 96, 96);
  } else if (id === 'holographic') {
    const g = tc.createLinearGradient(0, 0, 96, 96);
    g.addColorStop(0, 'rgba(120,255,235,0.42)');
    g.addColorStop(0.35, 'rgba(220,160,255,0.42)');
    g.addColorStop(0.7, 'rgba(255,245,150,0.42)');
    g.addColorStop(1, 'rgba(130,220,255,0.42)');
    tc.fillStyle = g;
    tc.fillRect(0, 0, 96, 96);
    tc.strokeStyle = 'rgba(255,255,255,0.45)';
    tc.lineWidth = 1.5;
    for (let x = -48; x < 144; x += 24) {
      tc.beginPath();
      tc.moveTo(x, 0);
      tc.lineTo(x + 48, 96);
      tc.stroke();
    }
  } else if (id === 'sheetMusic') {
    tc.fillStyle = 'rgba(255,250,232,0.68)';
    tc.fillRect(0, 0, 96, 96);
    tc.strokeStyle = 'rgba(74,56,42,0.38)';
    tc.lineWidth = 1.2;
    for (const base of [18, 62]) {
      for (let l = 0; l < 5; l++) {
        tc.beginPath();
        tc.moveTo(0, base + l * 4.5);
        tc.lineTo(96, base + l * 4.5);
        tc.stroke();
      }
    }
    tc.fillStyle = 'rgba(55,40,30,0.62)';
    for (const [nx, ny] of [[18, 28], [44, 22], [72, 32], [24, 72], [62, 66]]) {
      tc.beginPath();
      tc.ellipse(nx, ny, 4.5, 3.2, -0.35, 0, Math.PI * 2);
      tc.fill();
      tc.fillRect(nx + 3, ny - 14, 1.8, 14);
    }
  } else if (id === 'origami') {
    const cols = ['rgba(255,255,255,0.35)', 'rgba(180,215,240,0.28)', 'rgba(255,220,200,0.24)', 'rgba(210,235,215,0.28)'];
    for (let y = 0; y < 96; y += 32) {
      for (let x = 0; x < 96; x += 32) {
        tc.fillStyle = cols[((x + y) / 32) % cols.length];
        tc.beginPath();
        tc.moveTo(x, y);
        tc.lineTo(x + 32, y);
        tc.lineTo(x + 16, y + 32);
        tc.closePath();
        tc.fill();
        tc.strokeStyle = 'rgba(110,90,70,0.22)';
        tc.lineWidth = 1.1;
        tc.stroke();
      }
    }
  } else if (id === 'newspaper') {
    tc.fillStyle = 'rgba(242,237,225,0.82)';
    tc.fillRect(0, 0, 96, 96);
    tc.fillStyle = 'rgba(42,38,34,0.62)';
    tc.fillRect(6, 7, 84, 8);
    tc.fillStyle = 'rgba(56,50,45,0.38)';
    for (let col = 0; col < 3; col++) {
      const cx = 6 + col * 30;
      for (let row = 0; row < 10; row++) {
        tc.fillRect(cx, 22 + row * 7, col === 1 && row < 4 ? 22 : 24, 2.2);
      }
    }
    tc.strokeStyle = 'rgba(56,50,45,0.28)';
    tc.lineWidth = 1;
    tc.beginPath();
    tc.moveTo(33, 20);
    tc.lineTo(33, 92);
    tc.moveTo(63, 20);
    tc.lineTo(63, 92);
    tc.stroke();
  } else if (id === 'watercolor') {
    const spots: [number, number, number, string][] = [
      [24, 28, 28, 'rgba(255,170,210,0.34)'],
      [70, 34, 26, 'rgba(155,215,255,0.34)'],
      [48, 74, 30, 'rgba(255,220,145,0.32)'],
    ];
    for (const [sx, sy, sr, col] of spots) {
      const g = tc.createRadialGradient(sx, sy, 2, sx, sy, sr);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      tc.fillStyle = g;
      tc.beginPath();
      tc.arc(sx, sy, sr, 0, Math.PI * 2);
      tc.fill();
    }
  } else if (id === 'galaxy') {
    const g = tc.createLinearGradient(0, 0, 96, 96);
    g.addColorStop(0, 'rgba(35,20,75,0.48)');
    g.addColorStop(0.5, 'rgba(110,45,165,0.38)');
    g.addColorStop(1, 'rgba(220,90,175,0.38)');
    tc.fillStyle = g;
    tc.fillRect(0, 0, 96, 96);
    tc.fillStyle = 'rgba(255,250,210,0.85)';
    for (const [sx, sy, sr] of [[18, 22, 4], [74, 20, 5], [48, 52, 6], [20, 76, 3.5], [80, 78, 4]]) {
      tc.fill(starP(sx, sy, sr, sr * 0.4, 4, 0));
    }
  } else if (id === 'tartan') {
    tc.fillStyle = 'rgba(200,45,55,0.28)';
    tc.fillRect(0, 0, 96, 96);
    tc.fillStyle = 'rgba(30,65,95,0.3)';
    tc.fillRect(0, 14, 96, 16);
    tc.fillRect(14, 0, 16, 96);
    tc.fillRect(0, 62, 96, 12);
    tc.fillRect(62, 0, 12, 96);
    tc.fillStyle = 'rgba(255,220,110,0.45)';
    tc.fillRect(0, 44, 96, 3);
    tc.fillRect(44, 0, 3, 96);
  } else if (id === 'goldLeaf') {
    const g = tc.createLinearGradient(0, 0, 96, 96);
    g.addColorStop(0, 'rgba(245,205,90,0.42)');
    g.addColorStop(0.5, 'rgba(255,244,175,0.58)');
    g.addColorStop(1, 'rgba(205,155,45,0.44)');
    tc.fillStyle = g;
    tc.fillRect(0, 0, 96, 96);
    const rnd = mulberry(777);
    tc.fillStyle = 'rgba(255,252,220,0.45)';
    for (let i = 0; i < 14; i++) {
      tc.fillRect(rnd() * 88, rnd() * 88, 6 + rnd() * 10, 4 + rnd() * 8);
    }
  } else if (id === 'cardboard') {
    tc.fillStyle = 'rgba(175,130,82,0.34)';
    tc.fillRect(0, 0, 96, 96);
    for (let y = 0; y < 96; y += 8) {
      tc.fillStyle = y % 16 === 0 ? 'rgba(120,82,42,0.22)' : 'rgba(245,216,178,0.2)';
      tc.fillRect(0, y, 96, 3);
    }
  } else if (id === 'pixel') {
    const cols = ['rgba(255,107,157,0.32)', 'rgba(100,223,223,0.32)', 'rgba(255,228,94,0.32)', 'rgba(255,255,255,0.35)'];
    for (let y = 0; y < 96; y += 16) {
      for (let x = 0; x < 96; x += 16) {
        if ((x + y) % 32 === 0) {
          tc.fillStyle = cols[((x + y) / 16) % cols.length];
          tc.fillRect(x, y, 14, 14);
        }
      }
    }
  } else if (id === 'confetti') {
    const cols = ['#FF6B9D', '#FFD166', '#64DFDF', '#9B5DE5'];
    const rnd = mulberry(314);
    for (let i = 0; i < 24; i++) {
      tc.save();
      tc.translate(rnd() * 96, rnd() * 96);
      tc.rotate(rnd() * Math.PI);
      tc.globalAlpha = 0.55;
      tc.fillStyle = cols[i % cols.length];
      tc.fillRect(-4, -2, 8, 4);
      tc.restore();
    }
  } else if (id === 'clouds') {
    tc.fillStyle = 'rgba(255,255,255,0.62)';
    for (const [cx, cy] of [[24, 28], [72, 74]]) {
      tc.beginPath();
      tc.arc(cx, cy, 11, 0, Math.PI * 2);
      tc.arc(cx - 10, cy + 4, 8, 0, Math.PI * 2);
      tc.arc(cx + 10, cy + 4, 8, 0, Math.PI * 2);
      tc.fill();
    }
  }

  patternTileCache.set(id, c);
  return c;
}

export function applyPaperPattern(tc: CanvasRenderingContext2D, w: number, h: number, patternId: PaperPatternId) {
  paper(tc, w, h, 0.52);
  if (patternId === 'plain') return;
  const tile = getPatternTile(patternId);
  if (!tile) return;
  const p = tc.createPattern(tile, 'repeat');
  if (!p) return;
  tc.save();
  tc.globalCompositeOperation = 'source-atop';
  tc.fillStyle = p;
  tc.fillRect(0, 0, w, h);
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
  if (!s || !s.c) return;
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
    if (!s || !s.c || !s.w || !s.h) continue;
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

export function scallopBack(p: Path2D, x0: number, y0: number, x1: number, y1: number, n: number, depth: number) {
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const xa = x0 + step * i;
    const xb = x0 + step * (i + 1);
    p.quadraticCurveTo((xa + xb) / 2, y0 + depth, xb, y1);
  }
}

export function p3scallop(p: Path2D, ax1: number, ay1: number, bx1: number, by1: number, n: number) {
  p.lineTo(ax1, ay1);
  scallopBack(p, ax1, ay1, bx1, by1, n, 30);
}

export interface BodySpriteSet {
  head: Sprite;
  torso: Sprite;
  undTop: Sprite;
  undBot: Sprite;
  armU: Sprite;
  armL: Sprite;
  legU: Sprite;
  legL: Sprite;
  brad: Sprite;
  packet: Sprite;
  card: Sprite;
  banner: Sprite;
  ornament: Sprite;
  scissorsTool: Sprite;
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

const bodyCache = new Map<number, BodySpriteSet>();

export function getBodySprites(skinTone = 1): BodySpriteSet {
  const idx = clamp(skinTone, 0, SKIN_TONES.length - 1);
  const hit = bodyCache.get(idx);
  if (hit) return hit;

  const skinCol = SKIN_TONES[idx].base;

  const head = bake(340, 380, 170, 196, (tc) => {
    const p = ell(170, 192, 148, 162);
    tc.fillStyle = skinCol;
    tc.fill(p);
    paper(tc, 340, 380, 0.5);
    cutEdge(tc, p);
    tc.save();
    tc.clip(p);
    tc.strokeStyle = 'rgba(255,255,255,0.32)';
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
    tc.fillStyle = skinCol;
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
    tc.fillStyle = skinCol;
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

  const armU = bake(80, 210, 40, 26, (tc) => {
    const p = rr(18, 4, 44, 186, 22);
    tc.fillStyle = skinCol;
    tc.fill(p);
    paper(tc, 80, 210, 0.5);
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 22, 172, 58, 172, { w: 1.6 });
  });

  const armL = bake(88, 228, 44, 18, (tc) => {
    const f = rr(26, 2, 36, 158, 18);
    tc.fillStyle = skinCol;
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
    tc.fillStyle = skinCol;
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
    tc.fillStyle = skinCol;
    tc.fill(p);
    paper(tc, 96, 330, 0.5);
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 28, 300, 68, 300, { w: 1.6 });
  });

  const legL = bake(124, 354, 54, 20, (tc) => {
    const c = rr(32, 2, 44, 286, 22);
    tc.fillStyle = skinCol;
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
    tc.fillStyle = skinCol;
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
    (tc) => goldDot(tc, 15, 15, 11),
    { pad: 16, blur: 6, dx: 3, dy: 5, sa: 0.3 }
  );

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

  const scissorsTool = bake(220, 120, 90, 60, (tc) => {
    const b1 = new Path2D();
    b1.moveTo(90, 60);
    b1.lineTo(212, 34);
    b1.quadraticCurveTo(220, 42, 210, 50);
    b1.lineTo(94, 68);
    b1.closePath();
    const b2 = new Path2D();
    b2.moveTo(90, 60);
    b2.lineTo(212, 86);
    b2.quadraticCurveTo(220, 78, 210, 70);
    b2.lineTo(94, 52);
    b2.closePath();
    tc.fillStyle = '#CAD4E3';
    tc.fill(b1);
    tc.fill(b2);
    cutEdge(tc, b1, { lw: 2 });
    cutEdge(tc, b2, { lw: 2 });
    tc.lineWidth = 11;
    tc.strokeStyle = PAL.red;
    tc.beginPath();
    tc.ellipse(52, 38, 22, 16, 0.4, 0, Math.PI * 2);
    tc.stroke();
    tc.beginPath();
    tc.ellipse(52, 82, 22, 16, -0.4, 0, Math.PI * 2);
    tc.stroke();
    goldDot(tc, 94, 60, 7, false);
  });

  const cols = [PAL.pink, PAL.butter, PAL.mint, PAL.sky, PAL.white];
  const letters1 = Array.from('Look Perfeito').map((ch, i) => makeLetter(ch, 58, cols[i % 5]));
  const letters2 = Array.from('Kirigami!').map((ch, i) => makeLetter(ch, 88, cols[(i + 2) % 5]));

  const set: BodySpriteSet = {
    head,
    torso,
    undTop,
    undBot,
    armU,
    armL,
    legU,
    legL,
    brad,
    packet,
    card,
    banner,
    ornament,
    scissorsTool,
    letters1,
    letters2,
  };
  bodyCache.set(idx, set);
  return set;
}

export interface HairSpriteSet {
  back: Sprite;
  front: Sprite;
  topExtra?: Sprite; // bun / double buns / crown braids rendered at head top (-700)
}

function hairFill(tc: CanvasRenderingContext2D, colorIdx: number, w: number, h: number): string | CanvasGradient {
  const cdef = HAIR_COLORS[clamp(colorIdx, 0, HAIR_COLORS.length - 1)];
  if (cdef.rainbow) {
    const g = tc.createLinearGradient(0, 0, w, h * 0.85);
    g.addColorStop(0, '#FF6B9D');
    g.addColorStop(0.22, '#FFB347');
    g.addColorStop(0.42, '#FFE066');
    g.addColorStop(0.62, '#7ED9B0');
    g.addColorStop(0.8, '#6EC5FF');
    g.addColorStop(1, '#B88BFF');
    return g;
  }
  if (cdef.gradient) {
    const g = tc.createLinearGradient(0, 0, w * 0.3, h * 0.9);
    g.addColorStop(0, cdef.gradient[0]);
    g.addColorStop(0.52, cdef.gradient[1]);
    g.addColorStop(1, cdef.gradient[2]);
    return g;
  }
  return cdef.main;
}

const hairCache = new Map<string, HairSpriteSet>();

export function getHairSprites(shapeIdx: number, colorIdx: number): HairSpriteSet {
  const s = clamp(shapeIdx, 0, 15);
  const c = clamp(colorIdx, 0, 11);
  const key = `${s}-${c}`;
  const hit = hairCache.get(key);
  if (hit) return hit;

  const cdef = HAIR_COLORS[c];

  // Back hair per shape (anchored at head center: 280, 200 on 560x760 canvas or tailored)
  const back = bake(560, 780, 280, 200, (tc) => {
    const fill = hairFill(tc, c, 560, 780);
    const p = new Path2D();

    if (s === 0 || s === 10) {
      // 0: Ondas Longas, 10: Franja Fofa (camadas médias)
      const botY = s === 10 ? 530 : 716;
      p.moveTo(280, 14);
      p.bezierCurveTo(430, 30, 510, 140, 506, 300);
      p.quadraticCurveTo(524, 400, 498, Math.min(470, botY - 80));
      p.quadraticCurveTo(510, botY - 30, 440, botY);
      p.quadraticCurveTo(380, botY + 24, 330, botY - 4);
      p.quadraticCurveTo(280, botY + 28, 228, botY - 4);
      p.quadraticCurveTo(176, botY + 24, 118, botY);
      p.quadraticCurveTo(50, botY - 30, 64, Math.min(470, botY - 80));
      p.quadraticCurveTo(38, 398, 56, 298);
      p.bezierCurveTo(52, 140, 130, 30, 280, 14);
      p.closePath();
    } else if (s === 1 || s === 4 || s === 11) {
      // 1: Coque + Laço, 4: Coque Duplo, 11: Coroa Trança
      const botY = s === 11 ? 580 : 370;
      p.moveTo(280, 16);
      p.bezierCurveTo(410, 26, 466, 98, 460, 210);
      p.quadraticCurveTo(476, 290, 446, botY);
      p.quadraticCurveTo(360, botY + 36, 280, botY + 12);
      p.quadraticCurveTo(200, botY + 36, 114, botY);
      p.quadraticCurveTo(84, 290, 100, 210);
      p.bezierCurveTo(94, 98, 150, 26, 280, 16);
      p.closePath();
    } else if (s === 2) {
      // 2: Cacheado Volumoso (scalloped ringlets)
      p.moveTo(280, 12);
      for (let i = 0; i <= 14; i++) {
        const a = -Math.PI * 0.5 + (i / 14) * Math.PI * 2;
        const rx = i >= 4 && i <= 10 ? 228 : 206;
        const ry = i >= 4 && i <= 10 ? 310 : 185;
        const rBump = i % 2 === 0 ? 28 : 0;
        const x = 280 + Math.cos(a) * (rx + rBump);
        const y = 260 + Math.sin(a) * (ry + rBump);
        if (i === 0) p.moveTo(x, y);
        else p.quadraticCurveTo(x + Math.cos(a - 0.2) * 32, y + Math.sin(a - 0.2) * 32, x, y);
      }
      p.closePath();
    } else if (s === 3) {
      // 3: Black Power (big sculptural scalloped crown)
      const cx0 = 280;
      const cy0 = 195;
      const puffs = 18;
      for (let i = 0; i < puffs; i++) {
        const a0 = (i / puffs) * Math.PI * 2;
        const a1 = ((i + 1) / puffs) * Math.PI * 2;
        const am = (a0 + a1) / 2;
        const x0 = cx0 + Math.cos(a0) * 238;
        const y0 = cy0 + Math.sin(a0) * 214;
        const xm = cx0 + Math.cos(am) * 272;
        const ym = cy0 + Math.sin(am) * 246;
        const x1 = cx0 + Math.cos(a1) * 238;
        const y1 = cy0 + Math.sin(a1) * 214;
        if (i === 0) p.moveTo(x0, y0);
        p.quadraticCurveTo(xm, ym, x1, y1);
      }
      p.closePath();
    } else if (s === 5) {
      // 5: Tranças Longas
      p.moveTo(100, 140);
      p.bezierCurveTo(100, 20, 460, 20, 460, 140);
      p.quadraticCurveTo(465, 290, 420, 340);
      p.lineTo(140, 340);
      p.quadraticCurveTo(95, 290, 100, 140);
      p.closePath();
      // Left braid & Right braid
      for (let side = -1; side <= 1; side += 2) {
        const bx = 280 + side * 144;
        for (let k = 0; k < 7; k++) {
          const by = 290 + k * 60;
          const sz = 36 - k * 2.4;
          p.moveTo(bx + sz, by);
          p.ellipse(bx, by, sz, 34, side * 0.08, 0, Math.PI * 2);
        }
      }
    } else if (s === 6) {
      // 6: Maria-chiquinha
      p.moveTo(108, 170);
      p.bezierCurveTo(108, 22, 452, 22, 452, 170);
      p.quadraticCurveTo(450, 310, 280, 326);
      p.quadraticCurveTo(110, 310, 108, 170);
      p.closePath();
      for (let side = -1; side <= 1; side += 2) {
        const tail = new Path2D();
        tail.moveTo(280 + side * 130, 150);
        tail.bezierCurveTo(280 + side * 255, 160, 280 + side * 270, 360, 280 + side * 238, 520);
        tail.quadraticCurveTo(280 + side * 194, 546, 280 + side * 150, 500);
        tail.bezierCurveTo(280 + side * 170, 370, 280 + side * 150, 250, 280 + side * 124, 184);
        tail.closePath();
        p.addPath(tail);
      }
    } else if (s === 7) {
      // 7: Sereia Ondulado (extra long flowing waves)
      p.moveTo(280, 10);
      p.bezierCurveTo(440, 24, 524, 150, 520, 320);
      p.bezierCurveTo(540, 480, 490, 620, 515, 740);
      p.quadraticCurveTo(440, 772, 370, 744);
      p.quadraticCurveTo(280, 778, 190, 744);
      p.quadraticCurveTo(120, 772, 45, 740);
      p.bezierCurveTo(70, 620, 20, 480, 40, 320);
      p.bezierCurveTo(36, 150, 120, 24, 280, 10);
      p.closePath();
    } else if (s === 8) {
      // 8: Chanel Reto (bob)
      p.moveTo(280, 12);
      p.bezierCurveTo(426, 20, 484, 110, 474, 260);
      p.quadraticCurveTo(476, 362, 424, 392);
      p.quadraticCurveTo(280, 408, 136, 392);
      p.quadraticCurveTo(84, 362, 86, 260);
      p.bezierCurveTo(76, 110, 134, 20, 280, 12);
      p.closePath();
    } else if (s === 9) {
      // 9: Rabo de Cavalo Alto (head + sweeping high ponytail on right)
      p.moveTo(106, 170);
      p.bezierCurveTo(106, 22, 454, 22, 454, 170);
      p.quadraticCurveTo(446, 304, 280, 320);
      p.quadraticCurveTo(114, 304, 106, 170);
      p.closePath();
      const tail = new Path2D();
      tail.moveTo(330, 52);
      tail.bezierCurveTo(490, 10, 540, 210, 496, 420);
      tail.quadraticCurveTo(516, 560, 444, 620);
      tail.quadraticCurveTo(396, 560, 410, 430);
      tail.bezierCurveTo(424, 290, 390, 150, 316, 86);
      tail.closePath();
      p.addPath(tail);
    } else if (s === 12) {
      // 12: Dreads Coloridos (multi-strand sculpted cords)
      p.moveTo(100, 160);
      p.bezierCurveTo(100, 16, 460, 16, 460, 160);
      p.lineTo(450, 320);
      p.lineTo(110, 320);
      p.closePath();
      for (let i = 0; i < 9; i++) {
        const dx = 92 + i * 46 + (i < 4 ? -12 : i > 4 ? 12 : 0);
        const len = i === 4 ? 640 : i % 2 ? 680 : 620;
        const cord = rr(dx - 20, 140, 40, len - 140, 18);
        p.addPath(cord);
      }
    } else if (s === 13) {
      // 13: Galáxia Cósmica (voluminous flowing cosmos locks)
      p.moveTo(280, 12);
      p.bezierCurveTo(450, 22, 524, 160, 504, 350);
      p.quadraticCurveTo(532, 540, 476, 700);
      p.quadraticCurveTo(360, 748, 280, 710);
      p.quadraticCurveTo(200, 748, 84, 700);
      p.quadraticCurveTo(28, 540, 56, 350);
      p.bezierCurveTo(36, 160, 110, 22, 280, 12);
      p.closePath();
    } else if (s === 14) {
      // 14: Chamas / Fogo & Gelo (dramatic upward spiky silhouette + sweeping tails)
      p.moveTo(280, 4);
      p.lineTo(350, 50);
      p.lineTo(440, 26);
      p.lineTo(476, 140);
      p.lineTo(540, 220);
      p.lineTo(486, 340);
      p.lineTo(518, 520);
      p.lineTo(420, 620);
      p.lineTo(350, 520);
      p.lineTo(280, 650);
      p.lineTo(210, 520);
      p.lineTo(140, 620);
      p.lineTo(42, 520);
      p.lineTo(74, 340);
      p.lineTo(20, 220);
      p.lineTo(84, 140);
      p.lineTo(120, 26);
      p.lineTo(210, 50);
      p.closePath();
    } else if (s === 15) {
      // 15: Corte Hime / Samurai (straight long back + stepped cheek locks)
      p.moveTo(280, 14);
      p.bezierCurveTo(426, 20, 486, 110, 486, 260);
      p.lineTo(492, 690);
      p.lineTo(68, 690);
      p.lineTo(74, 260);
      p.bezierCurveTo(74, 110, 134, 20, 280, 14);
      p.closePath();
    }

    tc.fillStyle = fill;
    tc.fill(p);
    paper(tc, 560, 780, 0.58);
    cutEdge(tc, p, { lw: 3.4 });

    // Galaxy stars sparkle inside hair!
    if (cdef.stars || s === 13) {
      tc.fillStyle = 'rgba(255,248,195,0.88)';
      for (const [sx, sy, sr] of [[150, 260, 9], [410, 280, 10], [180, 520, 8], [390, 560, 11], [280, 420, 7]]) {
        tc.fill(starP(sx, sy, sr, sr * 0.36, 4, 0));
      }
    }

    // Multicolor dread beads!
    if (s === 12) {
      const beadCols = ['#FF6B9D', '#FFD166', '#64DFDF', '#A8E6CF', '#B79BE0'];
      for (let i = 0; i < 9; i++) {
        const dx = 92 + i * 46 + (i < 4 ? -12 : i > 4 ? 12 : 0);
        const by = 430 + (i % 3) * 70;
        const bead = rr(dx - 16, by, 32, 18, 6);
        tc.fillStyle = beadCols[i % beadCols.length];
        tc.fill(bead);
        cutEdge(tc, bead, { lw: 1.8 });
      }
    }

    // Subtle creases & highlights inside hair
    for (let i = 0; i < 4; i++) {
      const x0 = 156 + i * 82;
      creaseCurve(
        tc,
        (cc) => {
          cc.moveTo(x0, 90);
          cc.quadraticCurveTo(x0 - 18, 220, x0 + 12, s === 7 || s === 13 || s === 15 ? 640 : 340);
        },
        { dark: cdef.dark, light: 'rgba(255,255,255,0.22)', w: 2 }
      );
    }

    // Hair ribbons for braids / pigtails / ponytail / hime
    if (s === 5) {
      bow(tc, 136, 650, 20, PAL.pink, PAL.pinkD);
      bow(tc, 424, 650, 20, PAL.pink, PAL.pinkD);
    } else if (s === 6) {
      bow(tc, 136, 154, 24, PAL.red, PAL.redD);
      bow(tc, 424, 154, 24, PAL.red, PAL.redD);
    } else if (s === 9) {
      bow(tc, 336, 68, 26, PAL.pink, PAL.pinkD);
    } else if (s === 15) {
      bow(tc, 114, 168, 20, PAL.pink, PAL.pinkD);
      bow(tc, 446, 168, 20, PAL.pink, PAL.pinkD);
    }
  });

  // Front hair & bangs
  const front = bake(400, 360, 200, 190, (tc) => {
    const fill = hairFill(tc, c, 400, 360);
    const p = new Path2D();

    if (s === 3) {
      // Black power rounded frame at forehead
      p.moveTo(42, 190);
      p.bezierCurveTo(30, 54, 118, 8, 200, 8);
      p.bezierCurveTo(282, 8, 370, 54, 358, 190);
      p.quadraticCurveTo(324, 148, 280, 138);
      p.quadraticCurveTo(240, 120, 200, 132);
      p.quadraticCurveTo(160, 120, 120, 138);
      p.quadraticCurveTo(76, 148, 42, 190);
      p.closePath();
    } else if (s === 8 || s === 10 || s === 15) {
      // Straight full bangs (Chanel / Franja fofa / Corte Hime)
      p.moveTo(52, 188);
      p.bezierCurveTo(42, 62, 116, 8, 200, 8);
      p.bezierCurveTo(284, 8, 358, 62, 348, 188);
      p.quadraticCurveTo(318, 224, 308, s === 15 ? 310 : 268);
      p.lineTo(294, 174);
      p.lineTo(106, 174);
      p.lineTo(92, s === 15 ? 310 : 268);
      p.quadraticCurveTo(82, 224, 52, 188);
      p.closePath();
    } else if (s === 14) {
      // Spiky flame / ice front bangs
      p.moveTo(46, 188);
      p.bezierCurveTo(36, 56, 118, 8, 200, 8);
      p.bezierCurveTo(282, 8, 364, 56, 354, 188);
      p.lineTo(316, 136);
      p.lineTo(276, 198);
      p.lineTo(234, 134);
      p.lineTo(200, 208);
      p.lineTo(166, 134);
      p.lineTo(124, 198);
      p.lineTo(84, 136);
      p.closePath();
    } else if (s === 1 || s === 4 || s === 9 || s === 11 || s === 12 || s === 13) {
      // Sleek parted bangs
      p.moveTo(46, 186);
      p.bezierCurveTo(36, 62, 116, 8, 200, 8);
      p.bezierCurveTo(284, 8, 364, 62, 354, 186);
      p.quadraticCurveTo(314, 152, 268, 172);
      p.quadraticCurveTo(212, 194, 160, 152);
      p.quadraticCurveTo(116, 126, 74, 172);
      p.closePath();
    } else {
      // Wavy parted bangs + side locks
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
    }

    tc.fillStyle = fill;
    tc.fill(p);
    paper(tc, 400, 360, 0.58);
    cutEdge(tc, p, { lw: 3 });

    creaseCurve(tc, (cc) => {
      cc.moveTo(148, 36);
      cc.quadraticCurveTo(126, 108, 140, 160);
    }, { dark: cdef.dark, light: 'rgba(255,255,255,0.24)' });
    creaseCurve(tc, (cc) => {
      cc.moveTo(252, 36);
      cc.quadraticCurveTo(274, 108, 260, 160);
    }, { dark: cdef.dark, light: 'rgba(255,255,255,0.24)' });

    if (s === 0) {
      const band = new Path2D();
      band.moveTo(74, 96);
      band.quadraticCurveTo(200, 26, 326, 96);
      band.lineTo(318, 120);
      band.quadraticCurveTo(200, 52, 82, 120);
      band.closePath();
      tc.fillStyle = PAL.mint;
      tc.fill(band);
      cutEdge(tc, band, { lw: 2 });
      bow(tc, 96, 104, 17, PAL.pink, PAL.pinkD);
    } else if (s === 10 || s === 13) {
      // Cute hair clips / galaxy stars
      tc.fillStyle = PAL.gold;
      tc.fill(starP(116, 126, 11, 5, 5, -Math.PI / 2));
      tc.fillStyle = s === 13 ? '#90E0EF' : PAL.pink;
      tc.fill(s === 13 ? starP(288, 128, 12, 5, 4, 0) : heartP(288, 128, 12));
    }
  });

  // Top extra (coque / coque duplo / coroa de trança / galáxia puffs)
  let topExtra: Sprite | undefined;
  if (s === 1) {
    topExtra = bake(260, 240, 130, 110, (tc) => {
      const b = ell(130, 104, 86, 84);
      tc.fillStyle = hairFill(tc, c, 260, 240);
      tc.fill(b);
      paper(tc, 260, 240, 0.58);
      cutEdge(tc, b, { lw: 3 });
      creaseCurve(tc, (cc) => cc.arc(130, 104, 54, 0.4, 4.6), { dark: cdef.dark, light: 'rgba(255,255,255,0.25)' });
      bow(tc, 130, 196, 52, PAL.red, PAL.redD);
    });
  } else if (s === 4 || s === 13) {
    topExtra = bake(360, 200, 180, 120, (tc) => {
      const fill = hairFill(tc, c, 360, 200);
      for (const bx of [82, 278]) {
        const b = ell(bx, 90, s === 13 ? 70 : 62, s === 13 ? 68 : 60);
        tc.fillStyle = fill;
        tc.fill(b);
        cutEdge(tc, b, { lw: 2.8 });
        creaseCurve(tc, (cc) => cc.arc(bx, 90, 36, 0.5, 4.5), { dark: cdef.dark, light: 'rgba(255,255,255,0.22)' });
        if (s === 13) {
          tc.fillStyle = '#FFE45E';
          tc.fill(starP(bx, 90, 16, 6, 4, 0));
        } else {
          bow(tc, bx, 146, 24, PAL.pink, PAL.pinkD);
        }
      }
      paper(tc, 360, 200, 0.52);
    });
  } else if (s === 11) {
    topExtra = bake(320, 120, 160, 60, (tc) => {
      const fill = hairFill(tc, c, 320, 120);
      for (let i = 0; i < 9; i++) {
        const x = 44 + i * 29;
        const y = 76 - Math.sin((i / 8) * Math.PI) * 32;
        const seg = ell(x, y, 22, 17);
        tc.fillStyle = fill;
        tc.fill(seg);
        cutEdge(tc, seg, { lw: 2 });
      }
      paper(tc, 320, 120, 0.5);
    });
  }

  const out: HairSpriteSet = { back, front, topExtra };
  hairCache.set(key, out);
  return out;
}
