import type { LayoutMode } from './types';
import {
  PAL,
  patFor,
  cutEdge,
  crease,
  rr,
  ell,
  starP,
  heartP,
  flowerP,
  goldDot,
  scallopBack,
} from './paperCraft';
import { renderExtraBgCanvas } from './extraBackgrounds';

function bgLight(tc: CanvasRenderingContext2D, w: number, h: number) {
  const g = tc.createLinearGradient(0, 0, w * 0.9, h * 0.75);
  g.addColorStop(0, 'rgba(255,252,240,0.42)');
  g.addColorStop(0.5, 'rgba(255,252,240,0.08)');
  g.addColorStop(1, 'rgba(255,252,240,0)');
  tc.fillStyle = g;
  tc.fillRect(0, 0, w, h);

  const v = tc.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.28, w / 2, h * 0.52, Math.max(w, h) * 0.72);
  v.addColorStop(0, 'rgba(90,60,30,0)');
  v.addColorStop(1, 'rgba(50,32,16,0.20)');
  tc.fillStyle = v;
  tc.fillRect(0, 0, w, h);
}

function bgFrame(tc: CanvasRenderingContext2D, w: number, h: number, label: string, darkText = false) {
  tc.save();
  tc.setLineDash([16, 11]);
  tc.strokeStyle = darkText ? 'rgba(255,252,240,0.35)' : 'rgba(140,98,54,0.45)';
  tc.lineWidth = 3;
  tc.stroke(rr(26, 26, w - 52, h - 52, 26));
  tc.restore();

  tc.fillStyle = darkText ? 'rgba(255,248,230,0.68)' : 'rgba(122,84,44,0.58)';
  tc.font = '600 32px Caveat, cursive';
  tc.textAlign = 'right';
  tc.fillText(label, w - 58, h - 46);
  tc.textAlign = 'left';
}

function doilyStage(tc: CanvasRenderingContext2D, cx0: number, cy0: number, scale = 1, col = 'rgba(255,253,247,0.96)') {
  tc.save();
  tc.shadowColor = 'rgba(70,45,20,0.24)';
  tc.shadowBlur = 18;
  tc.shadowOffsetY = 10;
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
  tc.save();
  tc.strokeStyle = 'rgba(168,127,76,0.4)';
  tc.lineWidth = 2;
  tc.setLineDash([7, 6]);
  tc.beginPath();
  tc.ellipse(cx0, cy0, 268 * scale, 56 * scale, 0, Math.PI, Math.PI * 2);
  tc.stroke();
  tc.restore();
}

function stageMetricsBg(layout: LayoutMode) {
  const isWide = layout === 'youtube16x9';
  return {
    isWide,
    CW: isWide ? 1920 : 1080,
    CH: isWide ? 1080 : 1920,
    groundY: isWide ? 986 : 1584,
    stageScale: isWide ? 0.85 : 1,
  };
}

function paintCraftTexture(tc: CanvasRenderingContext2D, w: number, h: number, alpha = 0.5) {
  tc.save();
  tc.globalAlpha = alpha;
  const p = patFor(tc);
  if (p) {
    tc.fillStyle = p;
    tc.fillRect(0, 0, w, h);
  }
  tc.restore();
}

function drawRidge(tc: CanvasRenderingContext2D, CW: number, baseY: number, col: string, peaks: [number, number][]) {
  tc.save();
  tc.shadowColor = 'rgba(70,45,20,0.18)';
  tc.shadowBlur = 14;
  tc.shadowOffsetY = 8;
  const p = new Path2D();
  p.moveTo(-20, baseY);
  for (const pk of peaks) p.lineTo(pk[0], pk[1]);
  p.lineTo(CW + 20, baseY);
  p.lineTo(CW + 20, baseY + 500);
  p.lineTo(-20, baseY + 500);
  p.closePath();
  tc.fillStyle = col;
  tc.fill(p);
  tc.shadowColor = 'transparent';
  cutEdge(tc, p, { lw: 2.5 });
  tc.restore();
}

function drawPaperTree(tc: CanvasRenderingContext2D, x: number, y: number, s: number, col: string, snow = false) {
  tc.save();
  tc.translate(x, y);
  tc.scale(s, s);
  tc.shadowColor = 'rgba(40,30,15,0.22)';
  tc.shadowBlur = 10;
  tc.shadowOffsetY = 7;
  const trunk = rr(-12, 60, 24, 46, 5);
  tc.fillStyle = PAL.kraftD;
  tc.fill(trunk);
  for (let i = 0; i < 3; i++) {
    const w = 114 - i * 26;
    const ty = 60 - i * 52;
    const p = new Path2D();
    p.moveTo(-w / 2, ty);
    p.lineTo(w / 2, ty);
    p.lineTo(0, ty - 74);
    p.closePath();
    tc.fillStyle = col;
    tc.fill(p);
    tc.shadowColor = 'transparent';
    cutEdge(tc, p, { lw: 2.2 });
    if (snow) {
      const sn = new Path2D();
      sn.moveTo(-w * 0.24, ty - 42);
      sn.lineTo(0, ty - 74);
      sn.lineTo(w * 0.24, ty - 42);
      sn.closePath();
      tc.fillStyle = PAL.white;
      tc.fill(sn);
    }
  }
  tc.restore();
}

function drawBunting(tc: CanvasRenderingContext2D, w: number, yTop: number, sag: number, count: number, cols: string[]) {
  tc.save();
  tc.strokeStyle = 'rgba(122,84,44,0.6)';
  tc.lineWidth = 3;
  tc.beginPath();
  tc.moveTo(40, yTop);
  tc.quadraticCurveTo(w / 2, yTop + sag, w - 40, yTop);
  tc.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * (w / 2) + t * t * (w - 40);
    const y = (1 - t) * (1 - t) * yTop + 2 * (1 - t) * t * (yTop + sag) + t * t * yTop;
    const p = new Path2D();
    p.moveTo(x - 24, y);
    p.lineTo(x + 24, y);
    p.lineTo(x, y + 48);
    p.closePath();
    tc.fillStyle = cols[i % cols.length];
    tc.fill(p);
    cutEdge(tc, p, { lw: 1.8 });
  }
  tc.restore();
}

function renderBgCanvas(idx: number, layout: LayoutMode): HTMLCanvasElement {
  if (idx >= 15) {
    return renderExtraBgCanvas(idx, layout);
  }
  const { isWide, CW, CH, groundY, stageScale } = stageMetricsBg(layout);
  const c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  const ctx = c.getContext('2d')!;

  if (idx === 0) {
    // 0: Mesa de Artesanato
    ctx.fillStyle = '#FBF3E2';
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.55);
    const sheets: [number, number, string, number][] = isWide
      ? [
          [240, 310, PAL.pink, -0.14],
          [222, 292, PAL.mint, -0.05],
          [212, 278, PAL.butter, 0.04],
        ]
      : [
          [168, 268, PAL.pink, -0.14],
          [150, 250, PAL.mint, -0.05],
          [140, 236, PAL.butter, 0.04],
        ];
    for (const [sx, sy, col, rot] of sheets) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.shadowColor = 'rgba(70,45,20,0.2)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 8;
      const p = rr(-130, -170, 260, 340, 10);
      ctx.fillStyle = col;
      ctx.fill(p);
      ctx.shadowColor = 'transparent';
      cutEdge(ctx, p, { lw: 2.2 });
      ctx.restore();
    }
    drawBunting(ctx, CW, isWide ? 62 : 86, 64, isWide ? 15 : 9, [PAL.pink, PAL.butter, PAL.mint, PAL.sky, PAL.red]);
    doilyStage(ctx, CW / 2, groundY, stageScale);
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'ateliê kirigami ✂');
    return c;
  }

  if (idx === 1) {
    // 1: Diorama de Papel
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#FDF6E8');
    sky.addColorStop(0.55, '#E4EFF4');
    sky.addColorStop(1, '#DCEBF2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.4);
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.arc(isWide ? 240 : 170, isWide ? 180 : 225, isWide ? 76 : 90, 0, Math.PI * 2);
    ctx.fill();
    drawRidge(ctx, CW, isWide ? 680 : 1080, '#C3CFE0', [[CW * 0.15, isWide ? 470 : 820], [CW * 0.5, isWide ? 430 : 780], [CW * 0.85, isWide ? 490 : 840]]);
    drawRidge(ctx, CW, isWide ? 820 : 1320, '#9CC9A8', [[CW * 0.25, isWide ? 670 : 1140], [CW * 0.72, isWide ? 660 : 1120]]);
    drawPaperTree(ctx, isWide ? 160 : 120, isWide ? 760 : 1350, 1, PAL.greenD);
    drawPaperTree(ctx, isWide ? 1760 : 950, isWide ? 760 : 1380, 1.05, PAL.green);
    doilyStage(ctx, CW / 2, groundY, stageScale);
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'diorama de papel ✂');
    return c;
  }

  if (idx === 2) {
    // 2: Caderno de Kirigami
    ctx.fillStyle = '#DCC094';
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.65);
    ctx.strokeStyle = 'rgba(122,84,44,0.12)';
    ctx.lineWidth = 1.4;
    for (let x = 90; x < CW; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CH);
      ctx.stroke();
    }
    for (let y = 90; y < CH; y += 90) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CW, y);
      ctx.stroke();
    }
    for (let i = 0; i < (isWide ? 8 : 14); i++) {
      const hy = 120 + i * 124;
      ctx.fillStyle = 'rgba(96,64,32,0.3)';
      ctx.beginPath();
      ctx.arc(56, hy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8C8F96';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(40, hy, 26, Math.PI * 0.25, Math.PI * 1.6);
      ctx.stroke();
    }
    doilyStage(ctx, CW / 2, groundY, stageScale);
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'caderno kirigami ✂');
    return c;
  }

  if (idx === 3) {
    // 3: 🌸 Jardim
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#E6F7FF');
    sky.addColorStop(0.55, '#F5FFE8');
    sky.addColorStop(1, '#BCE6C1');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.45);
    drawRidge(ctx, CW, isWide ? 660 : 1180, '#B5DFB8', [[CW * 0.25, isWide ? 520 : 980], [CW * 0.72, isWide ? 540 : 1010]]);
    drawRidge(ctx, CW, isWide ? 780 : 1340, '#8ECF9A', [[CW * 0.18, isWide ? 680 : 1200], [CW * 0.82, isWide ? 690 : 1220]]);
    // Cerquinha branca
    const fenceY = isWide ? 790 : 1360;
    for (let fx = 60; fx < CW - 40; fx += 68) {
      const post = new Path2D();
      post.moveTo(fx, fenceY + 120);
      post.lineTo(fx, fenceY);
      post.lineTo(fx + 18, fenceY - 24);
      post.lineTo(fx + 36, fenceY);
      post.lineTo(fx + 36, fenceY + 120);
      post.closePath();
      ctx.fillStyle = PAL.white;
      ctx.fill(post);
      cutEdge(ctx, post, { lw: 1.8 });
    }
    // Flores gigantes emoldurando
    const giantFlowers: [number, number, string, number][] = isWide
      ? [
          [160, 860, PAL.pink, 82],
          [1760, 860, PAL.butter, 82],
          [260, 230, PAL.mint, 54],
          [1660, 230, PAL.pink, 54],
        ]
      : [
          [110, 1490, PAL.pink, 76],
          [970, 1490, PAL.butter, 76],
          [130, 280, PAL.mint, 52],
          [950, 280, PAL.pink, 52],
        ];
    for (const [fx, fy, col, r] of giantFlowers) {
      ctx.fillStyle = col;
      ctx.fill(flowerP(fx, fy, r));
      cutEdge(ctx, flowerP(fx, fy, r), { lw: 2.2 });
      goldDot(ctx, fx, fy, r * 0.26, false);
    }
    doilyStage(ctx, CW / 2, groundY, stageScale, '#FFFDF9');
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'jardim de kirigami 🌸');
    return c;
  }

  if (idx === 4) {
    // 4: 🏖️ Praia (as 4 faixas de ondas em parallax animam em sceneLiveEffects!)
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#8BE0FF');
    sky.addColorStop(0.55, '#DDF6FF');
    sky.addColorStop(1, '#F6DFB0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.45);
    // Sol
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(isWide ? 320 : 210, isWide ? 180 : 220, 76, 0, Math.PI * 2);
    ctx.fill();
    // Areia de papel
    const sandY = isWide ? 790 : 1350;
    const sand = rr(-20, sandY, CW + 40, CH - sandY + 40, 0);
    ctx.fillStyle = '#F5DFB5';
    ctx.fill(sand);
    cutEdge(ctx, sand, { lw: 2.4 });
    // Farol listrado
    const lx = isWide ? 1680 : 880;
    const ly = isWide ? 470 : 940;
    for (let i = 0; i < 4; i++) {
      const seg = rr(lx - 42 + i * 4, ly + i * 68, 84 - i * 8, 70, 6);
      ctx.fillStyle = i % 2 === 0 ? PAL.red : PAL.white;
      ctx.fill(seg);
      cutEdge(ctx, seg, { lw: 2 });
    }
    const topL = rr(lx - 32, ly - 44, 64, 48, 8);
    ctx.fillStyle = '#FFE45E';
    ctx.fill(topL);
    cutEdge(ctx, topL, { lw: 2 });
    // Coqueiro emoldurando
    const px = isWide ? 150 : 96;
    const py = isWide ? 910 : 1540;
    ctx.strokeStyle = PAL.kraftD;
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + 40, py - 260, px + 110, py - 520);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = -0.3 + i * 0.55;
      ctx.save();
      ctx.translate(px + 110, py - 520);
      ctx.rotate(a);
      const leaf = ell(90, 0, 100, 26);
      ctx.fillStyle = i % 2 ? PAL.green : PAL.greenD;
      ctx.fill(leaf);
      cutEdge(ctx, leaf, { lw: 2 });
      ctx.restore();
    }
    // Toalha listrada de palco
    const tw = isWide ? 540 : 620;
    const th = 104;
    const tx = CW / 2 - tw / 2;
    const ty = groundY - 46;
    const towel = rr(tx, ty, tw, th, 16);
    ctx.fillStyle = PAL.white;
    ctx.fill(towel);
    cutEdge(ctx, towel, { lw: 2.6 });
    ctx.save();
    ctx.clip(towel);
    for (let sx = tx; sx < tx + tw; sx += 56) {
      ctx.fillStyle = '#FF6B6B';
      ctx.fillRect(sx, ty, 28, th);
    }
    ctx.restore();
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'praia das ondas 🏖️');
    return c;
  }

  if (idx === 5) {
    // 5: 🏰 Castelo
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#FCE4EC');
    sky.addColorStop(0.6, '#E8EAF6');
    sky.addColorStop(1, '#C5E1A5');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.45);
    const towers = isWide ? [260, 500, 1420, 1660] : [140, 320, 760, 940];
    for (let i = 0; i < towers.length; i++) {
      const tx = towers[i];
      const ty = isWide ? (i % 2 ? 320 : 410) : i % 2 ? 680 : 780;
      const body = rr(tx - 58, ty, 116, CH - ty, 10);
      ctx.fillStyle = '#F8BBD0';
      ctx.fill(body);
      cutEdge(ctx, body, { lw: 2.6 });
      const roof = new Path2D();
      roof.moveTo(tx - 72, ty);
      roof.lineTo(tx, ty - 140);
      roof.lineTo(tx + 72, ty);
      roof.closePath();
      ctx.fillStyle = '#CE93D8';
      ctx.fill(roof);
      cutEdge(ctx, roof, { lw: 2.6 });
    }
    // Tapete vermelho de passarela real
    const carp = new Path2D();
    carp.moveTo(CW / 2 - 190, isWide ? 790 : 1360);
    carp.lineTo(CW / 2 + 190, isWide ? 790 : 1360);
    carp.lineTo(CW / 2 + 340, CH);
    carp.lineTo(CW / 2 - 340, CH);
    carp.closePath();
    ctx.fillStyle = PAL.red;
    ctx.fill(carp);
    cutEdge(ctx, carp, { lw: 3 });
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 8;
    ctx.stroke(carp);
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'castelo real 🏰');
    return c;
  }

  if (idx === 6) {
    // 6: 🐚 Fundo do Mar
    const sea = ctx.createLinearGradient(0, 0, 0, CH);
    sea.addColorStop(0, '#88E5EC');
    sea.addColorStop(0.55, '#46B5D1');
    sea.addColorStop(1, '#266D9E');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.35);
    // Corais em leque dobrado (kirigami)
    const coralPts: [number, number, string][] = isWide
      ? [
          [200, 960, '#FF8FA3'],
          [380, 990, '#FFD166'],
          [1540, 980, '#B589E6'],
          [1730, 950, '#FF8FA3'],
        ]
      : [
          [140, 1680, '#FF8FA3'],
          [300, 1740, '#FFD166'],
          [780, 1720, '#B589E6'],
          [940, 1670, '#FF8FA3'],
        ];
    for (const [cx0, cy0, col] of coralPts) {
      for (let i = -3; i <= 3; i++) {
        ctx.save();
        ctx.translate(cx0, cy0);
        ctx.rotate(i * 0.22);
        const br = rr(-14, -220, 28, 220, 14);
        ctx.fillStyle = col;
        ctx.fill(br);
        cutEdge(ctx, br, { lw: 2 });
        crease(ctx, 0, -200, 0, -10, { w: 1.4 });
        ctx.restore();
      }
    }
    // Concha gigante aberta como trono
    const shX = CW / 2;
    const shY = groundY + 12;
    for (let i = -4; i <= 4; i++) {
      ctx.save();
      ctx.translate(shX, shY);
      ctx.rotate(i * 0.16);
      const rib = ell(0, -130, 48, 150);
      ctx.fillStyle = i % 2 === 0 ? '#FFE0EC' : '#FFC2D9';
      ctx.fill(rib);
      cutEdge(ctx, rib, { lw: 2 });
      ctx.restore();
    }
    doilyStage(ctx, CW / 2, groundY, stageScale, '#FFF2F7');
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'fundo do mar 🐚', true);
    return c;
  }

  if (idx === 7) {
    // 7: 🎄 Natal
    ctx.fillStyle = '#334E44';
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.45);
    // Janela aberta com neve
    const wx = isWide ? 290 : 210;
    const wy = isWide ? 310 : 420;
    const win = rr(wx - 130, wy - 150, 260, 300, 18);
    ctx.fillStyle = '#1D3557';
    ctx.fill(win);
    cutEdge(ctx, win, { lw: 6, line: '#F6EBD6' });
    ctx.strokeStyle = '#F6EBD6';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(wx, wy - 150);
    ctx.lineTo(wx, wy + 150);
    ctx.moveTo(wx - 130, wy);
    ctx.lineTo(wx + 130, wy);
    ctx.stroke();
    // Chaminé e presentes
    const chx = isWide ? 1640 : 880;
    const chy = isWide ? 620 : 1220;
    const chim = rr(chx - 120, chy, 240, CH - chy, 8);
    ctx.fillStyle = '#B84A39';
    ctx.fill(chim);
    cutEdge(ctx, chim, { lw: 2.6 });
    // Pinheiro decorado
    const tx = isWide ? 1540 : 870;
    const ty = isWide ? 720 : 1280;
    drawPaperTree(ctx, tx, ty, 1.45, '#3E7A56', true);
    ctx.fillStyle = PAL.gold;
    ctx.fill(starP(tx, ty - 250, 26, 12, 5, -Math.PI / 2));
    doilyStage(ctx, CW / 2, groundY, stageScale, '#FFFDF7');
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'natal mágico 🎄', true);
    return c;
  }

  if (idx === 8) {
    // 8: 🎪 Palco de Teatro
    const bg = ctx.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, '#3D1528');
    bg.addColorStop(0.7, '#641F3B');
    bg.addColorStop(1, '#A46A3C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.35);
    // Tábuas do palco
    const flY = isWide ? 820 : 1400;
    const floor = rr(-20, flY, CW + 40, CH - flY + 20, 0);
    ctx.fillStyle = '#C98A52';
    ctx.fill(floor);
    cutEdge(ctx, floor, { lw: 3 });
    // Cortinas vermelhas de veludo recortado
    for (const side of [0, 1]) {
      const cx0 = side === 0 ? 0 : CW - 230;
      const cur = rr(cx0, -10, 230, CH + 20, 0);
      ctx.fillStyle = PAL.redD;
      ctx.fill(cur);
      cutEdge(ctx, cur, { lw: 3 });
      for (let x = cx0 + 40; x < cx0 + 210; x += 50) {
        crease(ctx, x, 20, x, CH - 20, { dark: 'rgba(60,10,15,0.45)', w: 3 });
      }
    }
    doilyStage(ctx, CW / 2, groundY, stageScale, '#FFF4DC');
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'palco de teatro 🎪', true);
    return c;
  }

  if (idx === 9) {
    // 9: 🚀 Espaço
    const sp = ctx.createLinearGradient(0, 0, 0, CH);
    sp.addColorStop(0, '#101935');
    sp.addColorStop(0.6, '#1B2A52');
    sp.addColorStop(1, '#303F74');
    ctx.fillStyle = sp;
    ctx.fillRect(0, 0, CW, CH);
    // Saturno de papel
    const sx = isWide ? 310 : 210;
    const sy = isWide ? 260 : 320;
    ctx.fillStyle = '#F6B882';
    ctx.beginPath();
    ctx.arc(sx, sy, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-0.28);
    ctx.strokeStyle = '#FFE49E';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(0, 0, 170, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Cratera lunar de palco
    const moon = ell(CW / 2, groundY + 120, isWide ? 460 : 420, 175);
    ctx.fillStyle = '#CFD8E8';
    ctx.fill(moon);
    cutEdge(ctx, moon, { lw: 3 });
    ctx.fillStyle = '#A8B5CC';
    ctx.fill(ell(CW / 2 - 140, groundY + 95, 48, 16));
    ctx.fill(ell(CW / 2 + 120, groundY + 120, 62, 20));
    bgFrame(ctx, CW, CH, 'espaço sideral 🚀', true);
    return c;
  }

  if (idx === 10) {
    // 10: 🧵 Ateliê de Costura
    ctx.fillStyle = '#FAF0DC';
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.55);
    // Espelho oval grande à direita para ela se olhar
    const mx = isWide ? 1600 : 860;
    const my = isWide ? 490 : 880;
    const frame = ell(mx, my, isWide ? 140 : 112, isWide ? 240 : 190);
    ctx.fillStyle = '#D9F1F6';
    ctx.fill(frame);
    cutEdge(ctx, frame, { lw: 12, line: PAL.gold });
    // Manequim à esquerda
    const manX = isWide ? 280 : 175;
    const manY = isWide ? 580 : 1160;
    ctx.strokeStyle = PAL.kraftD;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(manX, manY);
    ctx.lineTo(manX, manY + 220);
    ctx.stroke();
    const bust = rr(manX - 52, manY - 120, 104, 150, 34);
    ctx.fillStyle = PAL.pink;
    ctx.fill(bust);
    cutEdge(ctx, bust, { lw: 2.6 });
    doilyStage(ctx, CW / 2, groundY, stageScale);
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'ateliê de costura 🧵');
    return c;
  }

  if (idx === 11) {
    // 11: 🔥 Festa Junina
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#23345C');
    sky.addColorStop(0.6, '#485B8E');
    sky.addColorStop(1, '#E8C58E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.4);
    drawBunting(ctx, CW, isWide ? 82 : 120, 74, isWide ? 15 : 9, [PAL.red, PAL.gold, PAL.mint, PAL.pink, PAL.sky]);
    // Lenha da fogueira (chamas animam ao vivo em sceneLiveEffects)
    const bx = isWide ? 1610 : 850;
    const by = isWide ? 850 : 1480;
    for (const rot of [-0.35, 0.35]) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(rot);
      const log = rr(-76, -16, 152, 32, 10);
      ctx.fillStyle = PAL.brown;
      ctx.fill(log);
      cutEdge(ctx, log, { lw: 2.2 });
      ctx.restore();
    }
    doilyStage(ctx, CW / 2, groundY, stageScale, '#FFF2D6');
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'arraiá kirigami 🔥', true);
    return c;
  }

  if (idx === 12) {
    // 12: ❄️ Inverno
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#CFEAFF');
    sky.addColorStop(0.65, '#EDF7FF');
    sky.addColorStop(1, '#BBE0F5');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.4);
    drawRidge(ctx, CW, isWide ? 660 : 1160, '#B0D4EE', [[CW * 0.2, isWide ? 470 : 880], [CW * 0.55, isWide ? 440 : 820], [CW * 0.85, isWide ? 500 : 900]]);
    drawPaperTree(ctx, isWide ? 170 : 120, isWide ? 760 : 1350, 1.1, '#6BA8A9', true);
    drawPaperTree(ctx, isWide ? 1750 : 940, isWide ? 760 : 1380, 1.1, '#6BA8A9', true);
    // Pista de gelo brilhante
    const rink = ell(CW / 2, groundY + 40, isWide ? 430 : 390, 96);
    ctx.fillStyle = '#DDF4FF';
    ctx.fill(rink);
    cutEdge(ctx, rink, { lw: 4, line: '#90CEF0' });
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'inverno na neve ❄️');
    return c;
  }

  if (idx === 13) {
    // 13: 🧁 Reino dos Doces
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, '#FFE2F0');
    sky.addColorStop(0.6, '#FFF5FA');
    sky.addColorStop(1, '#FFD1E6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CW, CH);
    paintCraftTexture(ctx, CW, CH, 0.45);
    // Pirulitos gigantes
    for (const [lx, ly, col] of (isWide
      ? [
          [220, 480, '#FF6B9D'],
          [1700, 490, '#64DFDF'],
        ]
      : [
          [140, 1020, '#FF6B9D'],
          [940, 1040, '#64DFDF'],
        ]) as [number, number, string][]) {
      ctx.strokeStyle = PAL.white;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx, CH);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(lx, ly, 86, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PAL.white;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(lx, ly, 50, 0, Math.PI * 1.5);
      ctx.stroke();
    }
    // Cupcake gigante de palco
    const cup = rr(CW / 2 - 260, groundY - 22, 520, 110, 26);
    ctx.fillStyle = '#FFB5C5';
    ctx.fill(cup);
    cutEdge(ctx, cup, { lw: 3 });
    doilyStage(ctx, CW / 2, groundY, stageScale, '#FFF8FA');
    bgLight(ctx, CW, CH);
    bgFrame(ctx, CW, CH, 'reino dos doces 🧁');
    return c;
  }

  // 14: 📚 Sala de Aula
  ctx.fillStyle = '#F7EAD2';
  ctx.fillRect(0, 0, CW, CH);
  paintCraftTexture(ctx, CW, CH, 0.55);
  const bx = CW / 2;
  const by = isWide ? 240 : 320;
  const board = rr(bx - (isWide ? 460 : 380), by - 140, isWide ? 920 : 760, 240, 14);
  ctx.fillStyle = '#2E6049';
  ctx.fill(board);
  cutEdge(ctx, board, { lw: 8, line: PAL.kraftD });
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '800 54px "Baloo 2", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A B C  •  1 2 3  •  KIRIGAMI', bx, by);
  ctx.textAlign = 'left';
  // Tapete de letras
  const rug = rr(CW / 2 - 320, groundY - 40, 640, 90, 22);
  ctx.fillStyle = '#8CD3FF';
  ctx.fill(rug);
  cutEdge(ctx, rug, { lw: 3 });
  const cols = ['#FF6B9D', '#FFD166', '#80ED99', '#A0C4FF'];
  for (let i = 0; i < 4; i++) {
    const sq = rr(CW / 2 - 280 + i * 145, groundY - 24, 120, 58, 12);
    ctx.fillStyle = cols[i];
    ctx.fill(sq);
  }
  bgLight(ctx, CW, CH);
  bgFrame(ctx, CW, CH, 'sala de aula 📚');
  return c;
}

const bgCache = new Map<string, HTMLCanvasElement>();
const bgThumbCache = new Map<string, string>();

export function getBackgroundCanvas(idx: number, layout: LayoutMode): HTMLCanvasElement {
  const safe = ((idx % 35) + 35) % 35;
  const key = `${layout}-${safe}`;
  const hit = bgCache.get(key);
  if (hit) return hit;
  const canvas = renderBgCanvas(safe, layout);
  bgCache.set(key, canvas);
  return canvas;
}

export function getBackgroundThumb(idx: number, layout: LayoutMode): string {
  const safe = ((idx % 35) + 35) % 35;
  const key = `${layout}-${safe}`;
  const hit = bgThumbCache.get(key);
  if (hit) return hit;
  const full = getBackgroundCanvas(safe, layout);
  const c = document.createElement('canvas');
  c.width = layout === 'youtube16x9' ? 128 : 72;
  c.height = layout === 'youtube16x9' ? 72 : 128;
  c.getContext('2d')!.drawImage(full, 0, 0, c.width, c.height);
  const url = c.toDataURL();
  bgThumbCache.set(key, url);
  return url;
}

export function clearBackgroundCaches() {
  bgCache.clear();
  bgThumbCache.clear();
}
