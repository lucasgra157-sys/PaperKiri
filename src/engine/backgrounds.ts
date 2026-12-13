import type { LayoutMode } from './types';
import {
  PAL,
  patFor,
  cutEdge,
  crease,
  rr,
  starP,
  heartP,
  flowerP,
  goldDot,
} from './paperCraft';

function bgLight(tc: CanvasRenderingContext2D, w: number, h: number) {
  const g = tc.createLinearGradient(0, 0, w * 0.9, h * 0.75);
  g.addColorStop(0, 'rgba(255,252,240,0.5)');
  g.addColorStop(0.45, 'rgba(255,252,240,0.12)');
  g.addColorStop(1, 'rgba(255,252,240,0)');
  tc.fillStyle = g;
  tc.fillRect(0, 0, w, h);

  const v = tc.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.28, w / 2, h * 0.52, Math.max(w, h) * 0.72);
  v.addColorStop(0, 'rgba(90,60,30,0)');
  v.addColorStop(1, 'rgba(90,60,30,0.20)');
  tc.fillStyle = v;
  tc.fillRect(0, 0, w, h);
}

function bgFrame(tc: CanvasRenderingContext2D, w: number, h: number, label: string) {
  tc.save();
  tc.setLineDash([16, 11]);
  tc.strokeStyle = 'rgba(140,98,54,0.52)';
  tc.lineWidth = 3.4;
  tc.stroke(rr(26, 26, w - 52, h - 52, 26));
  tc.restore();

  const tapes: [number, number, number, string][] = [
    [70, 64, -0.6, 'rgba(244,185,198,0.85)'],
    [w - 70, 64, 0.6, 'rgba(172,220,197,0.85)'],
    [70, h - 64, 0.6, 'rgba(169,203,232,0.85)'],
    [w - 70, h - 64, -0.6, 'rgba(246,223,160,0.9)'],
  ];
  for (const t of tapes) {
    tc.save();
    tc.translate(t[0], t[1]);
    tc.rotate(t[2]);
    tc.fillStyle = t[3];
    tc.fillRect(-72, -21, 144, 42);
    tc.strokeStyle = 'rgba(255,255,255,0.4)';
    tc.lineWidth = 2;
    for (let k = -60; k < 70; k += 14) {
      tc.beginPath();
      tc.moveTo(k, -21);
      tc.lineTo(k + 6, 21);
      tc.stroke();
    }
    tc.restore();
  }
  tc.fillStyle = 'rgba(122,84,44,0.55)';
  tc.font = '600 32px Caveat, cursive';
  tc.textAlign = 'right';
  tc.fillText(label, w - 64, h - 46);
  tc.textAlign = 'left';
}

function doily(tc: CanvasRenderingContext2D, cx0: number, cy0: number, rxScale = 1) {
  tc.save();
  tc.shadowColor = 'rgba(70,45,20,0.25)';
  tc.shadowBlur = 18;
  tc.shadowOffsetY = 10;
  const p = new Path2D();
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const rx = (310 + (i % 2 ? 16 : 0)) * rxScale;
    const x = cx0 + Math.cos(a) * rx;
    const y = cy0 + Math.sin(a) * (74 + (i % 2 ? 8 : 0)) * rxScale;
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  tc.fillStyle = 'rgba(255,253,247,0.96)';
  tc.fill(p);
  tc.restore();
  tc.save();
  tc.strokeStyle = 'rgba(168,127,76,0.4)';
  tc.lineWidth = 2;
  tc.setLineDash([7, 6]);
  tc.beginPath();
  tc.ellipse(cx0, cy0, 268 * rxScale, 56 * rxScale, 0, Math.PI, Math.PI * 2);
  tc.stroke();
  tc.restore();
  for (let i = 0; i < 9; i++) {
    const aa = Math.PI + ((i + 0.5) / 9) * Math.PI;
    tc.fillStyle = 'rgba(168,127,76,0.28)';
    tc.beginPath();
    tc.ellipse(
      cx0 + Math.cos(aa) * 236 * rxScale,
      cy0 + Math.sin(aa) * 46 * rxScale,
      7 * rxScale,
      4 * rxScale,
      0,
      0,
      Math.PI * 2
    );
    tc.fill();
  }
}

function sheet(tc: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rot: number, col: string) {
  tc.save();
  tc.translate(x, y);
  tc.rotate(rot);
  tc.shadowColor = 'rgba(70,45,20,0.22)';
  tc.shadowBlur = 14;
  tc.shadowOffsetY = 9;
  const p = rr(-w / 2, -h / 2, w, h, 10);
  tc.fillStyle = col;
  tc.fill(p);
  tc.shadowColor = 'transparent';
  cutEdge(tc, p, { lw: 2.4 });
  tc.restore();
}

function scissors(tc: CanvasRenderingContext2D, x: number, y: number, rot: number, s: number) {
  tc.save();
  tc.translate(x, y);
  tc.rotate(rot);
  tc.scale(s, s);
  tc.shadowColor = 'rgba(70,45,20,0.25)';
  tc.shadowBlur = 12;
  tc.shadowOffsetY = 8;
  const b1 = new Path2D();
  b1.moveTo(0, 0);
  b1.lineTo(150, -34);
  b1.quadraticCurveTo(160, -26, 150, -16);
  b1.lineTo(6, 10);
  b1.closePath();
  const b2 = new Path2D();
  b2.moveTo(0, 0);
  b2.lineTo(150, 34);
  b2.quadraticCurveTo(160, 26, 150, 16);
  b2.lineTo(6, -10);
  b2.closePath();
  tc.fillStyle = '#B9C4D6';
  tc.fill(b1);
  tc.fill(b2);
  tc.shadowColor = 'transparent';
  cutEdge(tc, b1, { lw: 2 });
  cutEdge(tc, b2, { lw: 2 });
  tc.lineWidth = 13;
  tc.strokeStyle = PAL.gold;
  tc.beginPath();
  tc.ellipse(-34, -26, 26, 20, 0.5, 0, Math.PI * 2);
  tc.stroke();
  tc.beginPath();
  tc.ellipse(-34, 26, 26, 20, -0.5, 0, Math.PI * 2);
  tc.stroke();
  goldDot(tc, 4, 0, 8);
  tc.restore();
}

function bunting(tc: CanvasRenderingContext2D, w: number, yTop: number, sag: number, count: number) {
  tc.save();
  tc.strokeStyle = 'rgba(122,84,44,0.6)';
  tc.lineWidth = 3;
  tc.beginPath();
  tc.moveTo(40, yTop);
  tc.quadraticCurveTo(w / 2, yTop + sag, w - 40, yTop);
  tc.stroke();
  const cols = [PAL.pink, PAL.butter, PAL.mint, PAL.sky, PAL.red];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * (w / 2) + t * t * (w - 40);
    const y = (1 - t) * (1 - t) * yTop + 2 * (1 - t) * t * (yTop + sag) + t * t * yTop;
    const p = new Path2D();
    p.moveTo(x - 24, y);
    p.lineTo(x + 24, y);
    p.lineTo(x, y + 48);
    p.closePath();
    tc.save();
    tc.shadowColor = 'rgba(70,45,20,0.2)';
    tc.shadowBlur = 8;
    tc.shadowOffsetY = 5;
    tc.fillStyle = cols[i % 5];
    tc.fill(p);
    tc.restore();
    cutEdge(tc, p, { lw: 1.8 });
    crease(tc, x, y + 4, x, y + 40, { w: 1.2 });
  }
  tc.restore();
}

function paperTree(tc: CanvasRenderingContext2D, x: number, y: number, s: number, col: string) {
  tc.save();
  tc.translate(x, y);
  tc.scale(s, s);
  tc.shadowColor = 'rgba(70,45,20,0.22)';
  tc.shadowBlur = 12;
  tc.shadowOffsetY = 8;
  const trunk = rr(-12, 60, 24, 44, 5);
  tc.fillStyle = PAL.kraft;
  tc.fill(trunk);
  for (let i = 0; i < 3; i++) {
    const w = 110 - i * 26;
    const ty = 60 - i * 52;
    const p = new Path2D();
    p.moveTo(-w / 2, ty);
    p.lineTo(w / 2, ty);
    p.lineTo(0, ty - 72);
    p.closePath();
    tc.fillStyle = col;
    tc.fill(p);
    tc.shadowColor = 'transparent';
    cutEdge(tc, p, { lw: 2.2 });
    crease(tc, 0, ty - 64, 0, ty - 6, { w: 1.4 });
  }
  tc.restore();
}

function origamiBird(tc: CanvasRenderingContext2D, x: number, y: number, s: number, col: string) {
  tc.save();
  tc.translate(x, y);
  tc.scale(s, s);
  tc.rotate(-0.1);
  const b = new Path2D();
  b.moveTo(-40, 10);
  b.lineTo(26, -6);
  b.lineTo(44, -22);
  b.lineTo(38, 2);
  b.lineTo(8, 22);
  b.closePath();
  const w = new Path2D();
  w.moveTo(-6, -2);
  w.lineTo(10, -40);
  w.lineTo(28, -4);
  w.closePath();
  tc.shadowColor = 'rgba(70,45,20,0.2)';
  tc.shadowBlur = 8;
  tc.shadowOffsetY = 5;
  tc.fillStyle = col;
  tc.fill(b);
  tc.fill(w);
  tc.shadowColor = 'transparent';
  cutEdge(tc, b, { lw: 2 });
  cutEdge(tc, w, { lw: 2 });
  crease(tc, -30, 8, 30, -4, { w: 1.4 });
  tc.restore();
}

function drawRuler(tc: CanvasRenderingContext2D, x: number, y: number, rot: number, scale = 1) {
  tc.save();
  tc.translate(x, y);
  tc.rotate(rot);
  tc.scale(scale, scale);
  tc.shadowColor = 'rgba(70,45,20,0.2)';
  tc.shadowBlur = 10;
  tc.shadowOffsetY = 6;
  const ruler = rr(-34, -260, 68, 520, 8);
  tc.fillStyle = PAL.butter;
  tc.fill(ruler);
  tc.shadowColor = 'transparent';
  cutEdge(tc, ruler, { lw: 2 });
  tc.strokeStyle = 'rgba(51,80,126,0.7)';
  tc.lineWidth = 2;
  for (let i = 0; i <= 20; i++) {
    const yy = -244 + i * 24.4;
    tc.beginPath();
    tc.moveTo(-34, yy);
    tc.lineTo(i % 5 === 0 ? -6 : -18, yy);
    tc.stroke();
  }
  tc.restore();
}

function drawPencil(tc: CanvasRenderingContext2D, x: number, y: number, rot: number, col: string) {
  tc.save();
  tc.translate(x, y);
  tc.rotate(rot);
  tc.shadowColor = 'rgba(70,45,20,0.2)';
  tc.shadowBlur = 8;
  tc.shadowOffsetY = 5;
  const pen = rr(-14, -120, 28, 210, 8);
  tc.fillStyle = col;
  tc.fill(pen);
  tc.shadowColor = 'transparent';
  cutEdge(tc, pen, { lw: 2 });
  const tip = new Path2D();
  tip.moveTo(-14, 90);
  tip.lineTo(14, 90);
  tip.lineTo(0, 130);
  tip.closePath();
  tc.fillStyle = '#F2D9B0';
  tc.fill(tip);
  cutEdge(tc, tip, { lw: 1.8 });
  tc.fillStyle = PAL.ink;
  tc.beginPath();
  tc.moveTo(-5, 116);
  tc.lineTo(5, 116);
  tc.lineTo(0, 130);
  tc.closePath();
  tc.fill();
  tc.restore();
}

export function bakeBackgrounds(layout: LayoutMode): HTMLCanvasElement[] {
  const isWide = layout === 'youtube16x9';
  const CW = isWide ? 1920 : 1080;
  const CH = isWide ? 1080 : 1920;

  // 0: Mesa de Artesanato
  const c0 = document.createElement('canvas');
  c0.width = CW;
  c0.height = CH;
  const a = c0.getContext('2d')!;
  a.fillStyle = '#FBF3E2';
  a.fillRect(0, 0, CW, CH);
  a.save();
  a.globalAlpha = 0.6;
  const p0 = patFor(a);
  if (p0) {
    a.fillStyle = p0;
    a.fillRect(0, 0, CW, CH);
  }
  a.restore();

  if (isWide) {
    // Composição ampla 1920x1080 para Canal Kids YouTube
    sheet(a, 240, 310, 260, 340, -0.14, PAL.pink);
    sheet(a, 222, 292, 260, 340, -0.05, PAL.mint);
    sheet(a, 212, 278, 260, 340, 0.04, PAL.butter);
    a.save();
    a.translate(212, 278);
    a.rotate(0.04);
    a.strokeStyle = 'rgba(122,84,44,0.4)';
    a.lineWidth = 2;
    a.setLineDash([10, 8]);
    a.stroke(rr(-100, -140, 200, 280, 8));
    a.restore();

    drawRuler(a, 110, 740, 0.05, 0.85);
    drawPencil(a, 250, 780, -0.32, PAL.red);
    drawPencil(a, 310, 830, -0.18, PAL.navy);

    scissors(a, 1620, 270, 0.45, 1.15);

    const rolls: [number, number, number, string][] = [
      [1740, 620, 58, PAL.pink],
      [1650, 700, 44, PAL.mint],
      [1760, 730, 38, PAL.sky],
    ];
    for (const r of rolls) {
      a.save();
      a.shadowColor = 'rgba(70,45,20,0.22)';
      a.shadowBlur = 10;
      a.shadowOffsetY = 6;
      a.fillStyle = r[3];
      a.beginPath();
      a.arc(r[0], r[1], r[2], 0, Math.PI * 2);
      a.fill();
      a.shadowColor = 'transparent';
      a.fillStyle = '#FBF3E2';
      a.beginPath();
      a.arc(r[0], r[1], r[2] * 0.42, 0, Math.PI * 2);
      a.fill();
      a.strokeStyle = 'rgba(96,64,32,0.35)';
      a.lineWidth = 2.4;
      a.beginPath();
      a.arc(r[0], r[1], r[2], 0, Math.PI * 2);
      a.stroke();
      a.beginPath();
      a.arc(r[0], r[1], r[2] * 0.42, 0, Math.PI * 2);
      a.stroke();
      a.restore();
    }

    a.save();
    a.translate(1690, 880);
    a.rotate(0.18);
    a.shadowColor = 'rgba(70,45,20,0.2)';
    a.shadowBlur = 8;
    a.shadowOffsetY = 5;
    const glue = rr(-24, -74, 48, 148, 12);
    a.fillStyle = PAL.sky;
    a.fill(glue);
    a.shadowColor = 'transparent';
    cutEdge(a, glue, { lw: 2 });
    const cap = rr(-24, -74, 48, 40, 12);
    a.fillStyle = PAL.navy;
    a.fill(cap);
    cutEdge(a, cap, { lw: 2 });
    a.restore();

    const bits: [number, number, string, string][] = [
      [430, 950, 'star', PAL.gold],
      [530, 990, 'heart', PAL.red],
      [620, 930, 'flower', PAL.pink],
      [1300, 940, 'heart', PAL.pink],
      [1400, 910, 'star', PAL.sky],
      [1490, 980, 'flower', PAL.butter],
    ];
    for (let i = 0; i < bits.length; i++) {
      const b = bits[i];
      a.save();
      a.translate(b[0], b[1]);
      a.rotate(((i * 0.7) % 1.2) - 0.6);
      a.shadowColor = 'rgba(70,45,20,0.22)';
      a.shadowBlur = 7;
      a.shadowOffsetY = 4;
      const pp =
        b[2] === 'star'
          ? starP(0, 0, 24, 10, 5, -Math.PI / 2)
          : b[2] === 'heart'
            ? heartP(0, 0, 24)
            : flowerP(0, 0, 22);
      a.fillStyle = b[3];
      a.fill(pp);
      a.shadowColor = 'transparent';
      cutEdge(a, pp, { lw: 1.8 });
      a.restore();
    }

    bunting(a, CW, 62, 64, 15);
    doily(a, CW / 2, 986, 0.85);
  } else {
    sheet(a, 168, 268, 270, 350, -0.14, PAL.pink);
    sheet(a, 150, 250, 270, 350, -0.05, PAL.mint);
    sheet(a, 140, 236, 270, 350, 0.04, PAL.butter);
    a.save();
    a.translate(140, 236);
    a.rotate(0.04);
    a.strokeStyle = 'rgba(122,84,44,0.4)';
    a.lineWidth = 2;
    a.setLineDash([10, 8]);
    a.stroke(rr(-105, -145, 210, 290, 8));
    a.restore();
    scissors(a, 880, 300, 0.5, 1.15);
    drawRuler(a, 66, 1010, 0.02, 1);
    drawPencil(a, 150, 1420, -0.28, PAL.red);
    const rolls: [number, number, number, string][] = [
      [985, 905, 62, PAL.pink],
      [930, 975, 46, PAL.mint],
      [1005, 1010, 40, PAL.sky],
    ];
    for (const r of rolls) {
      a.save();
      a.shadowColor = 'rgba(70,45,20,0.22)';
      a.shadowBlur = 10;
      a.shadowOffsetY = 6;
      a.fillStyle = r[3];
      a.beginPath();
      a.arc(r[0], r[1], r[2], 0, Math.PI * 2);
      a.fill();
      a.shadowColor = 'transparent';
      a.fillStyle = '#FBF3E2';
      a.beginPath();
      a.arc(r[0], r[1], r[2] * 0.42, 0, Math.PI * 2);
      a.fill();
      a.strokeStyle = 'rgba(96,64,32,0.35)';
      a.lineWidth = 2.4;
      a.beginPath();
      a.arc(r[0], r[1], r[2], 0, Math.PI * 2);
      a.stroke();
      a.beginPath();
      a.arc(r[0], r[1], r[2] * 0.42, 0, Math.PI * 2);
      a.stroke();
      a.restore();
    }
    a.save();
    a.translate(985, 1240);
    a.rotate(0.2);
    a.shadowColor = 'rgba(70,45,20,0.2)';
    a.shadowBlur = 8;
    a.shadowOffsetY = 5;
    const glue = rr(-26, -80, 52, 160, 12);
    a.fillStyle = PAL.sky;
    a.fill(glue);
    a.shadowColor = 'transparent';
    cutEdge(a, glue, { lw: 2 });
    const cap = rr(-26, -80, 52, 44, 12);
    a.fillStyle = PAL.navy;
    a.fill(cap);
    cutEdge(a, cap, { lw: 2 });
    a.restore();
    const bits: [number, number, string, string][] = [
      [160, 1700, 'star', PAL.gold],
      [250, 1760, 'heart', PAL.red],
      [330, 1690, 'flower', PAL.pink],
      [830, 1730, 'heart', PAL.pink],
      [920, 1680, 'star', PAL.sky],
      [990, 1770, 'flower', PAL.butter],
      [420, 1780, 'star', PAL.mint],
    ];
    for (let i = 0; i < bits.length; i++) {
      const b = bits[i];
      a.save();
      a.translate(b[0], b[1]);
      a.rotate(((i * 0.7) % 1.2) - 0.6);
      a.shadowColor = 'rgba(70,45,20,0.22)';
      a.shadowBlur = 7;
      a.shadowOffsetY = 4;
      const pp =
        b[2] === 'star'
          ? starP(0, 0, 26, 11, 5, -Math.PI / 2)
          : b[2] === 'heart'
            ? heartP(0, 0, 26)
            : flowerP(0, 0, 24);
      a.fillStyle = b[3];
      a.fill(pp);
      a.shadowColor = 'transparent';
      cutEdge(a, pp, { lw: 1.8 });
      a.restore();
    }
    bunting(a, CW, 86, 64, 9);
    doily(a, CW / 2, 1584, 1);
  }
  bgLight(a, CW, CH);
  bgFrame(a, CW, CH, 'ateliê kirigami ✂');

  // 1: Diorama de Papel
  const c1 = document.createElement('canvas');
  c1.width = CW;
  c1.height = CH;
  const d = c1.getContext('2d')!;
  const sky = d.createLinearGradient(0, 0, 0, CH);
  sky.addColorStop(0, '#FDF6E8');
  sky.addColorStop(0.55, '#E4EFF4');
  sky.addColorStop(1, '#DCEBF2');
  d.fillStyle = sky;
  d.fillRect(0, 0, CW, CH);
  d.save();
  d.globalAlpha = 0.4;
  const p1 = patFor(d);
  if (p1) {
    d.fillStyle = p1;
    d.fillRect(0, 0, CW, CH);
  }
  d.restore();

  const sunX = isWide ? 240 : 170;
  const sunY = isWide ? 180 : 225;
  d.save();
  d.shadowColor = 'rgba(70,45,20,0.18)';
  d.shadowBlur = 16;
  d.shadowOffsetY = 8;
  d.fillStyle = PAL.gold;
  d.beginPath();
  d.arc(sunX, sunY, isWide ? 76 : 90, 0, Math.PI * 2);
  d.fill();
  d.shadowColor = 'transparent';
  d.strokeStyle = 'rgba(192,143,47,0.7)';
  d.lineWidth = 3;
  d.beginPath();
  d.arc(sunX, sunY, isWide ? 76 : 90, 0, Math.PI * 2);
  d.stroke();
  for (let i = 0; i < 8; i++) {
    const ra = (i / 8) * Math.PI * 2;
    d.save();
    d.translate(sunX + Math.cos(ra) * (isWide ? 110 : 128), sunY + Math.sin(ra) * (isWide ? 110 : 128));
    d.rotate(ra);
    const ray = rr(-6, -14, 38, 28, 10);
    d.fillStyle = 'rgba(227,179,76,0.75)';
    d.fill(ray);
    d.restore();
  }
  d.restore();

  const cloud = (x: number, y: number, s: number) => {
    d.save();
    d.translate(x, y);
    d.scale(s, s);
    d.shadowColor = 'rgba(70,45,20,0.16)';
    d.shadowBlur = 12;
    d.shadowOffsetY = 7;
    const p = new Path2D();
    p.arc(-52, 0, 34, Math.PI * 0.5, Math.PI * 1.5);
    p.arc(-10, -22, 34, Math.PI * 0.9, Math.PI * 1.95);
    p.arc(40, -8, 32, Math.PI * 1.2, Math.PI * 0.4);
    p.arc(52, 6, 26, Math.PI * 1.5, Math.PI * 0.5);
    p.closePath();
    d.fillStyle = 'rgba(255,253,247,0.95)';
    d.fill(p);
    d.restore();
  };

  if (isWide) {
    cloud(560, 170, 0.9);
    cloud(1420, 165, 1.1);
    cloud(1710, 260, 0.85);
  } else {
    cloud(830, 190, 1.15);
    cloud(300, 395, 0.85);
    cloud(950, 470, 0.7);
  }

  const ridge = (baseY: number, col: string, peaks: [number, number][]) => {
    d.save();
    d.shadowColor = 'rgba(70,45,20,0.18)';
    d.shadowBlur = 14;
    d.shadowOffsetY = 8;
    const p = new Path2D();
    p.moveTo(-20, baseY);
    for (const pk of peaks) p.lineTo(pk[0], pk[1]);
    p.lineTo(CW + 20, baseY);
    p.lineTo(CW + 20, baseY + 400);
    p.lineTo(-20, baseY + 400);
    p.closePath();
    d.fillStyle = col;
    d.fill(p);
    d.shadowColor = 'transparent';
    cutEdge(d, p, { lw: 2.6 });
    for (const pk of peaks) {
      if (pk[1] < baseY - 40) crease(d, pk[0], pk[1] + 8, pk[0] + 26, baseY - 6, { w: 1.6 });
    }
    d.restore();
  };

  const grass = (y: number, col: string, amp: number) => {
    d.save();
    d.shadowColor = 'rgba(70,45,20,0.16)';
    d.shadowBlur = 10;
    d.shadowOffsetY = 6;
    const p = new Path2D();
    p.moveTo(-20, y + 30);
    for (let x = 0; x <= CW + 40; x += 90) {
      p.quadraticCurveTo(x + 45, y - amp, x + 90, y + 30);
    }
    p.lineTo(CW + 20, CH + 20);
    p.lineTo(-20, CH + 20);
    p.closePath();
    d.fillStyle = col;
    d.fill(p);
    d.shadowColor = 'transparent';
    cutEdge(d, p, { lw: 2.4 });
    d.restore();
  };

  if (isWide) {
    ridge(640, '#C3CFE0', [
      [120, 440],
      [340, 540],
      [580, 400],
      [840, 520],
      [1120, 420],
      [1400, 530],
      [1680, 410],
      [1940, 510],
    ]);
    ridge(720, '#BCDCC9', [
      [80, 560],
      [320, 640],
      [620, 520],
      [960, 630],
      [1300, 530],
      [1600, 640],
      [1900, 550],
    ]);
    ridge(800, '#9CC9A8', [
      [160, 660],
      [480, 740],
      [820, 650],
      [1180, 730],
      [1520, 645],
      [1860, 725],
    ]);
    paperTree(d, 140, 760, 1.0, PAL.greenD);
    paperTree(d, 1780, 760, 1.05, PAL.green);
    paperTree(d, 1660, 860, 0.85, PAL.greenD);

    d.save();
    d.translate(310, 840);
    d.scale(0.85, 0.85);
    d.shadowColor = 'rgba(70,45,20,0.22)';
    d.shadowBlur = 12;
    d.shadowOffsetY = 8;
    const house = rr(-90, -10, 180, 130, 8);
    d.fillStyle = '#E8D3B0';
    d.fill(house);
    d.shadowColor = 'transparent';
    cutEdge(d, house, { lw: 2.4 });
    const roof = new Path2D();
    roof.moveTo(-108, -8);
    roof.lineTo(0, -92);
    roof.lineTo(108, -8);
    roof.closePath();
    d.fillStyle = PAL.red;
    d.fill(roof);
    cutEdge(d, roof, { lw: 2.4 });
    crease(d, 0, -84, 0, -12, { w: 1.8 });
    d.fillStyle = PAL.butter;
    d.fill(rr(-58, 26, 42, 40, 6));
    d.fill(rr(18, 26, 42, 40, 6));
    d.fillStyle = PAL.kraftD;
    d.fill(rr(-16, 52, 34, 68, 6));
    d.strokeStyle = 'rgba(96,64,32,0.4)';
    d.lineWidth = 2;
    d.strokeRect(-58, 26, 42, 40);
    d.strokeRect(18, 26, 42, 40);
    d.restore();

    origamiBird(d, 1280, 260, 1.05, PAL.white);
    origamiBird(d, 1520, 340, 0.85, PAL.butter);
    origamiBird(d, 640, 260, 0.75, PAL.white);

    grass(840, '#A9D2B0', 22);
    grass(920, '#93C49D', 24);
    grass(995, '#7FB78C', 26);
    const fl = [
      [180, 960],
      [480, 990],
      [1440, 980],
      [1740, 960],
      [660, 1020],
      [1260, 1015],
    ];
    for (let i = 0; i < fl.length; i++) {
      d.save();
      d.translate(fl[i][0], fl[i][1]);
      d.fillStyle = [PAL.pink, PAL.butter, PAL.white][i % 3];
      d.fill(flowerP(0, 0, 18));
      d.fillStyle = PAL.gold;
      d.beginPath();
      d.arc(0, 0, 6, 0, Math.PI * 2);
      d.fill();
      d.restore();
    }
    doily(d, CW / 2, 986, 0.85);
  } else {
    ridge(1005, '#C3CFE0', [
      [90, 760],
      [260, 880],
      [430, 700],
      [610, 860],
      [800, 745],
      [980, 870],
      [1100, 790],
    ]);
    ridge(1150, '#BCDCC9', [
      [60, 930],
      [240, 1040],
      [420, 880],
      [640, 1030],
      [860, 905],
      [1050, 1030],
    ]);
    ridge(1305, '#9CC9A8', [
      [120, 1105],
      [330, 1210],
      [540, 1065],
      [760, 1200],
      [960, 1090],
      [1100, 1200],
    ]);
    d.save();
    d.fillStyle = 'rgba(255,253,247,0.95)';
    const caps: [number, number][] = [
      [430, 700],
      [800, 745],
      [90, 760],
    ];
    for (const cp of caps) {
      const cpath = new Path2D();
      cpath.moveTo(cp[0] - 34, cp[1] + 52);
      cpath.lineTo(cp[0], cp[1]);
      cpath.lineTo(cp[0] + 34, cp[1] + 52);
      cpath.quadraticCurveTo(cp[0] + 16, cp[1] + 40, cp[0], cp[1] + 52);
      cpath.quadraticCurveTo(cp[0] - 16, cp[1] + 40, cp[0] - 34, cp[1] + 52);
      cpath.closePath();
      d.fill(cpath);
      cutEdge(d, cpath, { lw: 1.6 });
    }
    d.restore();
    paperTree(d, 120, 1330, 1.15, PAL.greenD);
    paperTree(d, 965, 1360, 1.3, PAL.green);
    paperTree(d, 60, 1520, 0.9, PAL.green);
    paperTree(d, 1020, 1560, 1.0, PAL.greenD);
    d.save();
    d.translate(190, 1560);
    d.shadowColor = 'rgba(70,45,20,0.22)';
    d.shadowBlur = 12;
    d.shadowOffsetY = 8;
    const house = rr(-90, -10, 180, 130, 8);
    d.fillStyle = '#E8D3B0';
    d.fill(house);
    d.shadowColor = 'transparent';
    cutEdge(d, house, { lw: 2.4 });
    const roof = new Path2D();
    roof.moveTo(-108, -8);
    roof.lineTo(0, -92);
    roof.lineTo(108, -8);
    roof.closePath();
    d.fillStyle = PAL.red;
    d.fill(roof);
    cutEdge(d, roof, { lw: 2.4 });
    crease(d, 0, -84, 0, -12, { w: 1.8 });
    d.fillStyle = PAL.butter;
    d.fill(rr(-58, 26, 42, 40, 6));
    d.fill(rr(18, 26, 42, 40, 6));
    d.fillStyle = PAL.kraftD;
    d.fill(rr(-16, 52, 34, 68, 6));
    d.strokeStyle = 'rgba(96,64,32,0.4)';
    d.lineWidth = 2;
    d.strokeRect(-58, 26, 42, 40);
    d.strokeRect(18, 26, 42, 40);
    d.restore();
    origamiBird(d, 700, 300, 1.1, PAL.white);
    origamiBird(d, 880, 420, 0.8, PAL.butter);
    origamiBird(d, 590, 240, 0.7, PAL.white);
    grass(1470, '#A9D2B0', 26);
    grass(1560, '#93C49D', 30);
    grass(1700, '#7FB78C', 34);
    const fl = [
      [130, 1640],
      [300, 1760],
      [820, 1690],
      [960, 1790],
      [520, 1800],
      [680, 1740],
    ];
    for (let i = 0; i < fl.length; i++) {
      d.save();
      d.translate(fl[i][0], fl[i][1]);
      d.fillStyle = [PAL.pink, PAL.butter, PAL.white][i % 3];
      d.fill(flowerP(0, 0, 20));
      d.fillStyle = PAL.gold;
      d.beginPath();
      d.arc(0, 0, 7, 0, Math.PI * 2);
      d.fill();
      d.restore();
    }
  }
  bgLight(d, CW, CH);
  bgFrame(d, CW, CH, 'diorama de papel ✂');

  // 2: Caderno de Kirigami
  const c2 = document.createElement('canvas');
  c2.width = CW;
  c2.height = CH;
  const n = c2.getContext('2d')!;
  n.fillStyle = '#DCC094';
  n.fillRect(0, 0, CW, CH);
  n.save();
  n.globalAlpha = 0.7;
  const p2 = patFor(n);
  if (p2) {
    n.fillStyle = p2;
    n.fillRect(0, 0, CW, CH);
  }
  n.restore();
  n.strokeStyle = 'rgba(122,84,44,0.12)';
  n.lineWidth = 1.4;
  for (let i = 90; i < CW; i += 90) {
    n.beginPath();
    n.moveTo(i, 0);
    n.lineTo(i, CH);
    n.stroke();
  }
  for (let i = 90; i < CH; i += 90) {
    n.beginPath();
    n.moveTo(0, i);
    n.lineTo(CW, i);
    n.stroke();
  }

  const ringCount = isWide ? 8 : 14;
  for (let i = 0; i < ringCount; i++) {
    const hy = 120 + i * 124;
    n.fillStyle = 'rgba(96,64,32,0.30)';
    n.beginPath();
    n.arc(56, hy, 15, 0, Math.PI * 2);
    n.fill();
    n.strokeStyle = '#8C8F96';
    n.lineWidth = 7;
    n.beginPath();
    n.arc(40, hy, 26, Math.PI * 0.25, Math.PI * 1.6);
    n.stroke();
    n.strokeStyle = 'rgba(255,255,255,0.5)';
    n.lineWidth = 2.4;
    n.beginPath();
    n.arc(40, hy, 26, Math.PI * 0.4, Math.PI * 1.1);
    n.stroke();
  }

  if (isWide) {
    n.save();
    n.strokeStyle = 'rgba(51,80,126,0.55)';
    n.lineWidth = 3;
    n.setLineDash([12, 9]);
    n.stroke(heartP(260, 280, 80));
    n.stroke(starP(1620, 740, 78, 34, 5, -Math.PI / 2));
    n.stroke(flowerP(260, 760, 70));
    const dress = new Path2D();
    dress.moveTo(1560, 380);
    dress.lineTo(1660, 380);
    dress.lineTo(1700, 520);
    dress.lineTo(1520, 520);
    dress.closePath();
    n.stroke(dress);
    n.restore();

    n.fillStyle = 'rgba(51,80,126,0.75)';
    n.font = '600 38px Caveat, cursive';
    n.save();
    n.translate(140, 420);
    n.rotate(-0.05);
    n.fillText('corte na linha tracejada ✂', 0, 0);
    n.restore();
    n.save();
    n.translate(1500, 860);
    n.rotate(0.04);
    n.fillText('dobre aqui ↷', 0, 0);
    n.restore();
    n.save();
    n.translate(170, 890);
    n.rotate(-0.04);
    n.fillText('flor vazada', 0, 0);
    n.restore();

    n.save();
    n.translate(1640, 200);
    n.rotate(0.08);
    n.shadowColor = 'rgba(70,45,20,0.25)';
    n.shadowBlur = 12;
    n.shadowOffsetY = 8;
    const note = rr(-110, -90, 220, 220, 6);
    n.fillStyle = PAL.butter;
    n.fill(note);
    n.shadowColor = 'transparent';
    cutEdge(n, note, { lw: 2 });
    n.fillStyle = 'rgba(74,56,38,0.85)';
    n.font = '600 34px Caveat, cursive';
    n.fillText('lista do look:', -88, -44);
    n.fillText('cabelo ✓', -88, 0);
    n.fillText('blusa ✓', -88, 42);
    n.fillText('saia ✓', -88, 84);
    n.fillText('sapatos ✓', -88, 124);
    n.restore();

    doily(n, CW / 2, 986, 0.85);
  } else {
    n.save();
    n.strokeStyle = 'rgba(51,80,126,0.55)';
    n.lineWidth = 3;
    n.setLineDash([12, 9]);
    n.stroke(heartP(210, 330, 86));
    n.stroke(starP(880, 360, 80, 34, 5, -Math.PI / 2));
    n.stroke(flowerP(190, 1520, 72));
    const dress = new Path2D();
    dress.moveTo(850, 1330);
    dress.lineTo(950, 1330);
    dress.lineTo(985, 1470);
    dress.lineTo(815, 1470);
    dress.closePath();
    n.stroke(dress);
    n.restore();
    n.fillStyle = 'rgba(51,80,126,0.75)';
    n.font = '600 40px Caveat, cursive';
    n.save();
    n.translate(150, 470);
    n.rotate(-0.06);
    n.fillText('corte na linha tracejada ✂', 0, 0);
    n.restore();
    n.save();
    n.translate(790, 470);
    n.rotate(0.04);
    n.fillText('dobre aqui ↷', 0, 0);
    n.restore();
    n.save();
    n.translate(120, 1650);
    n.rotate(-0.04);
    n.fillText('flor vazada', 0, 0);
    n.restore();
    n.save();
    n.translate(800, 1530);
    n.rotate(0.03);
    n.fillText('molde da saia', 0, 0);
    n.restore();
    n.strokeStyle = 'rgba(51,80,126,0.5)';
    n.lineWidth = 2.6;
    n.beginPath();
    n.moveTo(300, 500);
    n.quadraticCurveTo(330, 470, 300, 430);
    n.stroke();
    n.beginPath();
    n.moveTo(300, 430);
    n.lineTo(290, 448);
    n.moveTo(300, 430);
    n.lineTo(312, 446);
    n.stroke();
    n.save();
    n.strokeStyle = 'rgba(140,90,40,0.16)';
    n.lineWidth = 14;
    n.beginPath();
    n.arc(870, 1000, 88, 0, Math.PI * 2);
    n.stroke();
    n.lineWidth = 5;
    n.beginPath();
    n.arc(870, 1000, 74, 0.6, 2.4);
    n.stroke();
    n.restore();
    n.save();
    n.translate(880, 190);
    n.rotate(0.09);
    n.shadowColor = 'rgba(70,45,20,0.25)';
    n.shadowBlur = 12;
    n.shadowOffsetY = 8;
    const note = rr(-110, -90, 220, 220, 6);
    n.fillStyle = PAL.butter;
    n.fill(note);
    n.shadowColor = 'transparent';
    cutEdge(n, note, { lw: 2 });
    n.fillStyle = 'rgba(74,56,38,0.85)';
    n.font = '600 36px Caveat, cursive';
    n.fillText('lista do look:', -88, -44);
    n.fillText('cabelo ✓', -88, 0);
    n.fillText('blusa ✓', -88, 42);
    n.fillText('saia ✓', -88, 84);
    n.fillText('sapatos ✓', -88, 124);
    n.restore();
    doily(n, CW / 2, 1584, 1);
  }
  n.fillStyle = 'rgba(96,64,32,0.2)';
  for (let i = 0; i < 26; i++) {
    const sx = 120 + ((i * 137) % (CW - 220));
    const sy = 260 + ((i * 211) % (CH - 360));
    n.save();
    n.translate(sx, sy);
    n.rotate(i * 0.9);
    n.fillRect(-5, -1.6, 10, 3.2);
    n.restore();
  }
  bgLight(n, CW, CH);
  bgFrame(n, CW, CH, 'caderno kirigami ✂');

  return [c0, c1, c2];
}
