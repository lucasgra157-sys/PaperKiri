import { PAL, cutEdge, ell, flowerP, patFor, rr, starP } from './paperCraft';
import type { LayoutMode } from './types';

function paintTex(tc: CanvasRenderingContext2D, w: number, h: number, alpha = 0.45) {
  tc.save();
  tc.globalAlpha = alpha;
  const p = patFor(tc);
  if (p) {
    tc.fillStyle = p;
    tc.fillRect(0, 0, w, h);
  }
  tc.restore();
}

function stageFloor(tc: CanvasRenderingContext2D, cx0: number, cy0: number, scale: number, col = 'rgba(255,253,247,0.96)') {
  tc.save();
  tc.shadowColor = 'rgba(70,45,20,0.22)';
  tc.shadowBlur = 16;
  tc.shadowOffsetY = 9;
  const p = new Path2D();
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const rx = (310 + (i % 2 ? 16 : 0)) * scale;
    const x = cx0 + Math.cos(a) * rx;
    const y = cy0 + Math.sin(a) * (74 + (i % 2 ? 8 : 0)) * scale;
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  tc.fillStyle = col;
  tc.fill(p);
  tc.restore();
}

function extraLightAndFrame(tc: CanvasRenderingContext2D, w: number, h: number, label: string, dark = false) {
  const v = tc.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.28, w / 2, h * 0.52, Math.max(w, h) * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(30,18,12,0.22)');
  tc.fillStyle = v;
  tc.fillRect(0, 0, w, h);

  tc.save();
  tc.setLineDash([16, 11]);
  tc.strokeStyle = dark ? 'rgba(255,252,240,0.36)' : 'rgba(140,98,54,0.45)';
  tc.lineWidth = 3;
  tc.stroke(rr(26, 26, w - 52, h - 52, 26));
  tc.restore();

  tc.fillStyle = dark ? 'rgba(255,248,230,0.72)' : 'rgba(122,84,44,0.62)';
  tc.font = '600 32px Caveat, cursive';
  tc.textAlign = 'right';
  tc.fillText(label, w - 58, h - 46);
  tc.textAlign = 'left';
}

export function renderExtraBgCanvas(idx: number, layout: LayoutMode): HTMLCanvasElement {
  const isWide = layout === 'youtube16x9';
  const CW = isWide ? 1920 : 1080;
  const CH = isWide ? 1080 : 1920;
  const groundY = isWide ? 986 : 1584;
  const stageScale = isWide ? 0.85 : 1;

  const c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  const ctx = c.getContext('2d')!;

  if (idx === 15) {
    // 15: Sakura em Tóquio
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#FFE4EE');
    sky.addColorStop(1, '#FFF6FA');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH);
    // Monte Fuji de papel
    const fuji = new Path2D();
    fuji.moveTo(CW * 0.16, CH);
    fuji.lineTo(CW * 0.44, isWide ? 410 : 880);
    fuji.lineTo(CW * 0.56, isWide ? 410 : 880);
    fuji.lineTo(CW * 0.84, CH);
    fuji.closePath();
    ctx.fillStyle = '#9DBAE0';
    ctx.fill(fuji);
    cutEdge(ctx, fuji, { lw: 3 });
    // Portal Torii lateral
    const tx = isWide ? 280 : 180;
    const ty = isWide ? 540 : 1080;
    const toriiTop = rr(tx - 150, ty, 300, 34, 8);
    ctx.fillStyle = '#E63946';
    ctx.fill(toriiTop);
    ctx.fill(rr(tx - 106, ty + 34, 28, 340, 4));
    ctx.fill(rr(tx + 78, ty + 34, 28, 340, 4));
    cutEdge(ctx, toriiTop, { lw: 2.6 });
    stageFloor(ctx, CW / 2, groundY, stageScale, '#FFF0F5');
    extraLightAndFrame(ctx, CW, CH, 'sakura em tóquio ⛩️');
    return c;
  }

  if (idx === 16) {
    // 16: Palácio Hanbok
    ctx.fillStyle = '#FCEBD5';
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH);
    const py = isWide ? 360 : 760;
    const roof = new Path2D();
    roof.moveTo(CW * 0.12, py);
    roof.quadraticCurveTo(CW * 0.5, py - 180, CW * 0.88, py);
    roof.lineTo(CW * 0.8, py + 70);
    roof.lineTo(CW * 0.2, py + 70);
    roof.closePath();
    ctx.fillStyle = '#2B5B6C';
    ctx.fill(roof);
    cutEdge(ctx, roof, { lw: 3 });
    for (const px of [CW * 0.24, CW * 0.76]) {
      const col = rr(px - 26, py + 70, 52, CH - py, 6);
      ctx.fillStyle = '#C94A4A';
      ctx.fill(col);
      cutEdge(ctx, col, { lw: 2.5 });
    }
    stageFloor(ctx, CW / 2, groundY, stageScale);
    extraLightAndFrame(ctx, CW, CH, 'palácio hanbok 🏯');
    return c;
  }

  if (idx === 17) {
    // 17: Pelourinho Bahia
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#89D2FF');
    sky.addColorStop(1, '#FFF3D6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH);
    const cols = ['#FF6B9D', '#FFD166', '#4ECDC4', '#A8E6CF'];
    const houses = isWide ? 4 : 3;
    const hw = CW / houses;
    for (let i = 0; i < houses; i++) {
      const hx = i * hw + 22;
      const hy = isWide ? 360 + (i % 2) * 50 : 880 + (i % 2) * 60;
      const box = rr(hx, hy, hw - 44, CH - hy, 12);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fill(box);
      cutEdge(ctx, box, { lw: 3 });
      ctx.fillStyle = PAL.white;
      ctx.fill(rr(hx + 34, hy + 56, 56, 86, 8));
      ctx.fill(rr(hx + hw - 134, hy + 56, 56, 86, 8));
    }
    stageFloor(ctx, CW / 2, groundY, stageScale);
    extraLightAndFrame(ctx, CW, CH, 'pelourinho bahia 🥁');
    return c;
  }

  if (idx === 18) {
    // 18: Galáxia Nebulosa
    const sky = ctx.createLinearGradient(0, 0, CW, CH);
    sky.addColorStop(0, '#190B33');
    sky.addColorStop(0.5, '#3C096C');
    sky.addColorStop(1, '#7B2CBF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    for (const [cx, cy, r, col] of [
      [CW * 0.25, CH * 0.32, 260, 'rgba(255,112,166,0.28)'],
      [CW * 0.78, CH * 0.48, 300, 'rgba(0,245,212,0.2)'],
    ] as [number, number, number, string][]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    stageFloor(ctx, CW / 2, groundY, stageScale, 'rgba(230,210,255,0.92)');
    extraLightAndFrame(ctx, CW, CH, 'galáxia nebulosa 🌌', true);
    return c;
  }

  if (idx === 19) {
    // 19: Reino do Dragão
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#FFDFBA');
    sky.addColorStop(1, '#BA181B');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH);
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(CW * 0.5, isWide ? 320 : 560, isWide ? 160 : 190, 0, Math.PI * 2);
    ctx.fill();
    stageFloor(ctx, CW / 2, groundY, stageScale, '#FFF3D6');
    extraLightAndFrame(ctx, CW, CH, 'reino do dragão 🐉', true);
    return c;
  }

  if (idx === 20) {
    // 20: Oficina Robótica
    ctx.fillStyle = '#1D3557';
    ctx.fillRect(0, 0, CW, CH);
    ctx.strokeStyle = 'rgba(72,202,228,0.22)';
    ctx.lineWidth = 2;
    for (let x = 0; x < CW; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CH);
      ctx.stroke();
    }
    for (let y = 0; y < CH; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CW, y);
      ctx.stroke();
    }
    for (const [gx, gy, gr] of [[isWide ? 240 : 150, isWide ? 280 : 420, 96], [isWide ? 1680 : 920, isWide ? 340 : 480, 110]]) {
      ctx.strokeStyle = '#64DFDF';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.stroke();
    }
    stageFloor(ctx, CW / 2, groundY, stageScale, '#CAF0F8');
    extraLightAndFrame(ctx, CW, CH, 'oficina robótica 🤖', true);
    return c;
  }

  if (idx === 21) {
    // 21: Palco K-Pop
    const sky = ctx.createLinearGradient(0, 0, CW, CH);
    sky.addColorStop(0, '#240046');
    sky.addColorStop(0.5, '#9D4EDD');
    sky.addColorStop(1, '#FF007F');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    ctx.fillStyle = 'rgba(0,245,212,0.24)';
    ctx.fill(starP(CW / 2, isWide ? 420 : 740, isWide ? 290 : 320, isWide ? 130 : 140, 5, -Math.PI / 2));
    stageFloor(ctx, CW / 2, groundY, stageScale, '#F3E8FF');
    extraLightAndFrame(ctx, CW, CH, 'palco k-pop 🎤', true);
    return c;
  }

  if (idx === 22) {
    // 22: Castelo Vampira
    ctx.fillStyle = '#2B0912';
    ctx.fillRect(0, 0, CW, CH);
    ctx.fillStyle = '#FFE58F';
    ctx.beginPath();
    ctx.arc(isWide ? 360 : 240, isWide ? 230 : 340, 120, 0, Math.PI * 2);
    ctx.fill();
    for (const tx of [CW * 0.14, CW * 0.86]) {
      const tw = rr(tx - 90, isWide ? 260 : 720, 180, CH, 10);
      ctx.fillStyle = '#590D22';
      ctx.fill(tw);
      cutEdge(ctx, tw, { lw: 3 });
    }
    stageFloor(ctx, CW / 2, groundY, stageScale, '#FFD6E0');
    extraLightAndFrame(ctx, CW, CH, 'castelo vampira 🧛', true);
    return c;
  }

  if (idx === 23) {
    // 23: Floresta Encantada
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#2D6A4F');
    sky.addColorStop(1, '#95D5B2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH);
    for (const [mx, my] of [[isWide ? 240 : 150, isWide ? 800 : 1380], [isWide ? 1680 : 930, isWide ? 800 : 1380]]) {
      ctx.fillStyle = '#FFFDF7';
      ctx.fill(rr(mx - 24, my, 48, 120, 14));
      ctx.fillStyle = '#FF595E';
      ctx.fill(ell(mx, my, 88, 52));
      ctx.fillStyle = PAL.white;
      ctx.fill(ell(mx - 28, my - 12, 12, 10));
      ctx.fill(ell(mx + 24, my - 8, 10, 9));
    }
    stageFloor(ctx, CW / 2, groundY, stageScale, '#D8F3DC');
    extraLightAndFrame(ctx, CW, CH, 'floresta encantada 🍄', true);
    return c;
  }

  if (idx === 24) {
    // 24: Fortaleza Medieval
    ctx.fillStyle = '#BFD7EA';
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH);
    const wall = rr(0, isWide ? 600 : 1080, CW, CH, 0);
    ctx.fillStyle = '#9AA5B1';
    ctx.fill(wall);
    for (let x = 30; x < CW; x += 140) {
      ctx.fillStyle = '#7B8794';
      ctx.fill(rr(x, (isWide ? 600 : 1080) - 56, 86, 62, 6));
    }
    stageFloor(ctx, CW / 2, groundY, stageScale);
    extraLightAndFrame(ctx, CW, CH, 'fortaleza medieval 🛡️');
    return c;
  }

  if (idx === 25) {
    // 25: Ateliê Jornal Kirigami Puro
    ctx.fillStyle = '#ECE6D8';
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH, 0.7);
    ctx.fillStyle = 'rgba(52,46,40,0.12)';
    ctx.font = '800 120px Georgia, serif';
    ctx.fillText('KIRIGAMI TIMES', 90, isWide ? 180 : 280);
    ctx.fillStyle = 'rgba(52,46,40,0.08)';
    for (let c0 = 0; c0 < 4; c0++) {
      for (let r0 = 0; r0 < 16; r0++) {
        ctx.fillRect(90 + c0 * (CW / 4.4), (isWide ? 240 : 380) + r0 * 44, CW / 5.2, 18);
      }
    }
    stageFloor(ctx, CW / 2, groundY, stageScale, '#FAF6EC');
    extraLightAndFrame(ctx, CW, CH, 'kirigami jornal 📰');
    return c;
  }

  if (idx === 26) {
    // 26: Terra dos Dinos
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#FFD166');
    sky.addColorStop(1, '#A7C957');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    const vol = new Path2D();
    vol.moveTo(isWide ? 1180 : 620, CH);
    vol.lineTo(isWide ? 1420 : 810, isWide ? 390 : 880);
    vol.lineTo(isWide ? 1560 : 920, isWide ? 390 : 880);
    vol.lineTo(CW, CH);
    vol.closePath();
    ctx.fillStyle = '#6A4C93';
    ctx.fill(vol);
    cutEdge(ctx, vol, { lw: 3 });
    stageFloor(ctx, CW / 2, groundY, stageScale, '#FEFAE0');
    extraLightAndFrame(ctx, CW, CH, 'terra dos dinos 🦖');
    return c;
  }

  if (idx === 27) {
    // 27: Fogo & Gelo
    ctx.fillStyle = '#FF7B00';
    ctx.fillRect(0, 0, CW / 2, CH);
    ctx.fillStyle = '#48CAE4';
    ctx.fillRect(CW / 2, 0, CW / 2, CH);
    paintTex(ctx, CW, CH, 0.45);
    stageFloor(ctx, CW / 2, groundY, stageScale, '#FFFDF7');
    extraLightAndFrame(ctx, CW, CH, 'reino fogo & gelo 🔥❄️', true);
    return c;
  }

  if (idx === 28) {
    // 28: Circo Kirigami
    ctx.fillStyle = '#FFF3D6';
    ctx.fillRect(0, 0, CW, CH);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 ? '#E63946' : '#FFFDF7';
      ctx.beginPath();
      ctx.moveTo(CW / 2, 0);
      ctx.lineTo((i / 12) * CW, CH);
      ctx.lineTo(((i + 1) / 12) * CW, CH);
      ctx.closePath();
      ctx.fill();
    }
    stageFloor(ctx, CW / 2, groundY, stageScale, '#FFE58F');
    extraLightAndFrame(ctx, CW, CH, 'circo kirigami 🎪');
    return c;
  }

  if (idx === 29) {
    // 29: Café Parisiense
    ctx.fillStyle = '#FCE1E4';
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH);
    const awn = rr(0, 0, CW, isWide ? 140 : 180, 0);
    ctx.fillStyle = '#FF5C8A';
    ctx.fill(awn);
    for (let x = 0; x < CW; x += 120) {
      ctx.fillStyle = PAL.white;
      ctx.fillRect(x, 0, 60, isWide ? 140 : 180);
    }
    stageFloor(ctx, CW / 2, groundY, stageScale);
    extraLightAndFrame(ctx, CW, CH, 'café parisiense 🥐');
    return c;
  }

  if (idx === 30) {
    // 30: Cidade Cyberpunk
    ctx.fillStyle = '#10002B';
    ctx.fillRect(0, 0, CW, CH);
    const bCols = ['#240046', '#3C096C', '#5A189A'];
    for (let i = 0; i < 9; i++) {
      const bw = CW / 9;
      const bh = 380 + ((i * 130) % 360);
      const b = rr(i * bw + 8, CH - bh, bw - 16, bh, 8);
      ctx.fillStyle = bCols[i % bCols.length];
      ctx.fill(b);
      ctx.strokeStyle = i % 2 ? '#00F5D4' : '#FF007F';
      ctx.lineWidth = 3;
      ctx.stroke(b);
    }
    stageFloor(ctx, CW / 2, groundY, stageScale, '#E0FBFC');
    extraLightAndFrame(ctx, CW, CH, 'cidade cyberpunk 🌃', true);
    return c;
  }

  if (idx === 31) {
    // 31: Ilha do Tesouro
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#90E0EF');
    sky.addColorStop(1, '#CAF0F8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    const sand = ell(CW / 2, CH, CW * 0.65, isWide ? 240 : 420);
    ctx.fillStyle = '#F4D58D';
    ctx.fill(sand);
    cutEdge(ctx, sand, { lw: 3 });
    stageFloor(ctx, CW / 2, groundY, stageScale);
    extraLightAndFrame(ctx, CW, CH, 'ilha do tesouro 🏴‍☠️');
    return c;
  }

  if (idx === 32) {
    // 32: Parque de Diversões
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#CDEAC0');
    sky.addColorStop(1, '#FFF3B0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintTex(ctx, CW, CH);
    ctx.strokeStyle = '#FF5C8A';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(isWide ? 360 : 280, isWide ? 420 : 680, 190, 0, Math.PI * 2);
    ctx.stroke();
    stageFloor(ctx, CW / 2, groundY, stageScale);
    extraLightAndFrame(ctx, CW, CH, 'parque de diversões 🎡');
    return c;
  }

  if (idx === 33) {
    // 33: Biblioteca Mágica
    ctx.fillStyle = '#4A3222';
    ctx.fillRect(0, 0, CW, CH);
    const cols = ['#E63946', '#457B9D', '#2A9D8F', '#E9C46A'];
    for (let row = 0; row < 3; row++) {
      const sy = (isWide ? 180 : 320) + row * 220;
      ctx.fillStyle = '#8D5524';
      ctx.fillRect(60, sy + 140, CW - 120, 22);
      for (let bx = 90; bx < CW - 140; bx += 46) {
        if (Math.abs(bx - CW / 2) < 220) continue;
        ctx.fillStyle = cols[(bx + row) % cols.length];
        ctx.fill(rr(bx, sy + 20, 36, 120, 4));
      }
    }
    stageFloor(ctx, CW / 2, groundY, stageScale, '#FFF8E7');
    extraLightAndFrame(ctx, CW, CH, 'biblioteca mágica 📖', true);
    return c;
  }

  // 34: Estúdio TV Kids
  const sky = ctx.createLinearGradient(0, 0, CW, CH);
  sky.addColorStop(0, '#FFAFCC');
  sky.addColorStop(0.5, '#BDE0FE');
  sky.addColorStop(1, '#FFE58F');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CW, CH);
  paintTex(ctx, CW, CH, 0.4);
  ctx.fillStyle = PAL.white;
  ctx.fill(flowerP(isWide ? 240 : 160, isWide ? 220 : 320, 74));
  ctx.fill(flowerP(isWide ? 1680 : 920, isWide ? 220 : 320, 74));
  stageFloor(ctx, CW / 2, groundY, stageScale);
  extraLightAndFrame(ctx, CW, CH, 'estúdio tv kids 📺');
  return c;
}
