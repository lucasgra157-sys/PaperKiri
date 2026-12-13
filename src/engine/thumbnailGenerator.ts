import type { Outfit, ThumbnailConfig, ThumbPalette } from './types';
import { PAL, cutEdge, drawSpr, flowerP, heartP, patFor, rr, starP } from './paperCraft';
import type { SpriteBank } from './wardrobeSprites';
import { computePose, renderDollCharacter } from './renderer';

const PALETTES: Record<ThumbPalette, { c1: string; c2: string; accent: string; textFill1: string; textFill2: string }> = {
  sunny: { c1: '#FFE45E', c2: '#FFB703', accent: '#E63946', textFill1: '#FFFFFF', textFill2: '#FFF3B0' },
  berry: { c1: '#FF85B3', c2: '#FF477E', accent: '#FFD166', textFill1: '#FFFFFF', textFill2: '#FFE5EC' },
  sky: { c1: '#64DFDF', c2: '#3A86FF', accent: '#FFBE0B', textFill1: '#FFFFFF', textFill2: '#E0F7FA' },
  pastel: { c1: '#FFD6A5', c2: '#FFADAD', accent: '#7209B7', textFill1: '#FFFDF7', textFill2: '#FDFFB6' },
};

function drawSunburst(ctx: CanvasRenderingContext2D, w: number, h: number, cx0: number, cy0: number, palette: ThumbPalette) {
  const pal = PALETTES[palette];
  const bg = ctx.createRadialGradient(cx0, cy0, 40, cx0, cy0, Math.max(w, h) * 0.85);
  bg.addColorStop(0, '#FFFDF2');
  bg.addColorStop(0.28, pal.c1);
  bg.addColorStop(1, pal.c2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const rays = 22;
  const maxR = Math.hypot(w, h);
  ctx.save();
  ctx.translate(cx0, cy0);
  for (let i = 0; i < rays; i++) {
    if (i % 2 === 0) continue;
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 1) / rays) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a0) * maxR, Math.sin(a0) * maxR);
    ctx.lineTo(Math.cos(a1) * maxR, Math.sin(a1) * maxR);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fill();
  }
  ctx.restore();

  // Subtle craft paper grain + comic halftone dots at edges
  ctx.save();
  ctx.globalAlpha = 0.25;
  const pat = patFor(ctx);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  const step = 46;
  for (let x = 20; x < w; x += step) {
    for (let y = 20; y < h; y += step) {
      const dist = Math.hypot(x - cx0, y - cy0) / (Math.max(w, h) * 0.65);
      if (dist > 0.45) {
        ctx.beginPath();
        ctx.arc(x, y, Math.min(9, dist * 7), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Outer vignette for pop
  const vig = ctx.createRadialGradient(cx0, cy0, Math.min(w, h) * 0.25, cx0, cy0, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(38,24,14,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function renderDollToSticker(
  SPR: SpriteBank,
  outfit: Outfit,
  dressed: boolean,
  poseMode: ThumbnailConfig['pose'],
  w: number,
  h: number,
  rootX: number,
  rootY: number,
  scale: number,
  stickerOutline: boolean
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const t = poseMode === 'star' ? 49.4 : poseMode === 'wave' ? 19.2 : 53.5;
  const amb = poseMode === 'wave' ? 1.4 : 2.1;
  const P = computePose(
    t,
    amb,
    1,
    rootX,
    rootY,
    scale,
    {
      entryStyle: 'popup',
      idleStyle: poseMode === 'star' ? 'breeze' : 'heart',
      finaleStyle: 'banner',
      pieceReactions: false,
    },
    0
  );
  P.smile = 0.96;
  P.lid = 0;

  renderDollCharacter(
    ctx,
    SPR,
    P,
    outfit,
    {
      hairOn: dressed,
      topOn: dressed,
      botOn: dressed,
      shoeLOn: dressed,
      shoeROn: dressed,
      accOn: (k) => dressed && !!outfit.acc[k],
      wob: () => ({ r: 0, s: 1 }),
    },
    t,
    amb
  );

  if (!stickerOutline) return c;

  // Create thick die-cut white paper sticker silhouette
  const sil = document.createElement('canvas');
  sil.width = w;
  sil.height = h;
  const sctx = sil.getContext('2d')!;
  sctx.drawImage(c, 0, 0);
  sctx.globalCompositeOperation = 'source-in';
  sctx.fillStyle = '#FFFDF9';
  sctx.fillRect(0, 0, w, h);

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const octx = out.getContext('2d')!;
  const rad = Math.max(10, Math.round(16 * scale));
  octx.save();
  octx.shadowColor = 'rgba(30,18,10,0.45)';
  octx.shadowBlur = 22;
  octx.shadowOffsetX = 8;
  octx.shadowOffsetY = 14;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    octx.drawImage(sil, Math.cos(a) * rad, Math.sin(a) * rad);
  }
  octx.restore();

  // Crisp subtle paper rim around white border
  octx.save();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    octx.drawImage(sil, Math.cos(a) * rad, Math.sin(a) * rad);
  }
  octx.drawImage(c, 0, 0);
  octx.restore();

  return out;
}

function drawBigArrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string) {
  ctx.save();
  ctx.shadowColor = 'rgba(25,15,10,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 8;

  const mx = (x1 + x2) / 2;
  const my = Math.min(y1, y2) - 55;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // White sticker outline
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 44;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();

  // Dark outline
  ctx.strokeStyle = '#24395C';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();

  // Inner bright red/yellow gradient
  ctx.strokeStyle = col;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();

  // Arrowhead
  const ang = Math.atan2(y2 - my, x2 - mx);
  ctx.translate(x2, y2);
  ctx.rotate(ang);
  const head = new Path2D();
  head.moveTo(32, 0);
  head.lineTo(-26, -32);
  head.lineTo(-16, 0);
  head.lineTo(-26, 32);
  head.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 18;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke(head);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#24395C';
  ctx.stroke(head);
  ctx.fillStyle = col;
  ctx.fill(head);
  ctx.restore();
}

function drawOversizedScissors(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.shadowColor = 'rgba(30,18,10,0.38)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 10;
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
  ctx.fillStyle = '#DDE6F2';
  ctx.fill(b1);
  ctx.fill(b2);
  cutEdge(ctx, b1, { lw: 3 });
  cutEdge(ctx, b2, { lw: 3 });
  ctx.lineWidth = 15;
  ctx.strokeStyle = '#FF3D7F';
  ctx.beginPath();
  ctx.ellipse(-34, -26, 26, 20, 0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-34, 26, 26, 20, -0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(4, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStickerText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  align: CanvasTextAlign,
  fillTop: string,
  fillBot: string,
  rot = -0.03
) {
  const clean = text.trim() || 'NOVO LOOK!';
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  ctx.save();
  ctx.font = `800 ${fontSize}px "Baloo 2", Nunito, sans-serif`;

  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  const lineH = fontSize * 1.02;
  const startY = -((lines.length - 1) * lineH) / 2;

  for (let i = 0; i < lines.length; i++) {
    const ly = startY + i * lineH;
    // Drop shadow
    ctx.save();
    ctx.fillStyle = 'rgba(26,18,12,0.58)';
    ctx.strokeStyle = 'rgba(26,18,12,0.58)';
    ctx.lineWidth = Math.max(16, fontSize * 0.24);
    ctx.strokeText(lines[i], 6, ly + 10);
    ctx.fillText(lines[i], 6, ly + 10);
    ctx.restore();

    // Thick white outer sticker border
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(18, fontSize * 0.26);
    ctx.strokeText(lines[i], 0, ly);

    // Inner dark navy contrast outline
    ctx.strokeStyle = '#24395C';
    ctx.lineWidth = Math.max(9, fontSize * 0.13);
    ctx.strokeText(lines[i], 0, ly);

    // Rich gradient fill
    const grad = ctx.createLinearGradient(0, ly - fontSize * 0.45, 0, ly + fontSize * 0.45);
    grad.addColorStop(0, fillTop);
    grad.addColorStop(1, fillBot);
    ctx.fillStyle = grad;
    ctx.fillText(lines[i], 0, ly);
  }
  ctx.restore();
}

function drawBadgeSticker(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, rot: number, bg: string) {
  if (!text.trim()) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.font = '800 44px "Baloo 2", Nunito, sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = tw + 66;
  const bh = 78;

  ctx.shadowColor = 'rgba(26,18,12,0.38)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 7;

  const outer = rr(-bw / 2 - 6, -bh / 2 - 6, bw + 12, bh + 12, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill(outer);
  ctx.shadowColor = 'transparent';

  const inner = rr(-bw / 2, -bh / 2, bw, bh, 18);
  ctx.fillStyle = bg;
  ctx.fill(inner);
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.stroke(rr(-bw / 2 + 7, -bh / 2 + 7, bw - 14, bh - 14, 14));
  ctx.setLineDash([]);

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

function drawMysteryCard(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(30,18,10,0.35)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 10;
  const p = rr(-96, -124, 192, 248, 22);
  ctx.fillStyle = '#FFFDF7';
  ctx.fill(p);
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#FFD166';
  ctx.stroke(p);
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#E63946';
  ctx.stroke(rr(-80, -108, 160, 216, 14));
  ctx.setLineDash([]);
  ctx.fillStyle = '#E63946';
  ctx.font = '800 132px "Baloo 2", Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 0, 8);
  ctx.restore();
}

export function renderHighCtrThumbnail(
  canvas: HTMLCanvasElement,
  SPR: SpriteBank,
  outfit: Outfit,
  cfg: ThumbnailConfig
) {
  const isWide = cfg.format === 'youtube16x9';
  const w = isWide ? 1920 : 1080;
  const h = isWide ? 1080 : 1920;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const pal = PALETTES[cfg.palette];

  // Focus point of sunburst behind the main hero doll
  const heroX = isWide ? (cfg.template === 'transform' ? 1420 : 1360) : 540;
  const heroY = isWide ? 560 : 1120;
  drawSunburst(ctx, w, h, heroX, heroY, cfg.palette);

  // Decorative floating craft confetti & sparkles
  const confetti: [number, number, string, string, number][] = isWide
    ? [
        [180, 180, 'star', '#FFFFFF', 26],
        [440, 920, 'heart', '#FF477E', 24],
        [860, 150, 'star', '#FFF3B0', 22],
        [1760, 190, 'star', '#FFFFFF', 28],
        [1790, 880, 'flower', '#FFD166', 26],
        [940, 890, 'star', '#FFFFFF', 24],
      ]
    : [
        [140, 220, 'star', '#FFFFFF', 26],
        [930, 260, 'heart', '#FF477E', 26],
        [160, 1650, 'flower', '#FFD166', 28],
        [920, 1690, 'star', '#FFFFFF', 26],
        [200, 920, 'star', '#FFF3B0', 22],
      ];

  for (const cf of confetti) {
    ctx.save();
    ctx.translate(cf[0], cf[1]);
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = cf[3];
    const p =
      cf[2] === 'star'
        ? starP(0, 0, cf[4], cf[4] * 0.42, 5, -Math.PI / 2)
        : cf[2] === 'heart'
          ? heartP(0, 0, cf[4])
          : flowerP(0, 0, cf[4]);
    ctx.fill(p);
    ctx.restore();
  }

  // Template-specific props & layout
  if (cfg.template === 'transform' && cfg.showBeforeDoll) {
    // Split dashed craft line
    ctx.save();
    ctx.setLineDash([22, 16]);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    if (isWide) {
      ctx.moveTo(w * 0.49, 40);
      ctx.lineTo(w * 0.49, h - 40);
    } else {
      ctx.moveTo(60, h * 0.56);
      ctx.lineTo(w - 60, h * 0.56);
    }
    ctx.stroke();
    ctx.restore();

    // Base ("ANTES") undressed doll
    const beforeScale = isWide ? 0.58 : 0.62;
    const beforeX = isWide ? 620 : 280;
    const beforeY = isWide ? 690 : 1390;
    const beforeCanvas = renderDollToSticker(
      SPR,
      outfit,
      false,
      'wave',
      w,
      h,
      beforeX,
      beforeY,
      beforeScale,
      cfg.stickerOutline
    );
    ctx.save();
    ctx.globalAlpha = 0.94;
    ctx.drawImage(beforeCanvas, 0, 0);
    ctx.restore();

    // Big red arrow pointing to the transformed doll
    if (isWide) {
      drawBigArrow(ctx, 770, 560, 1080, 510, '#E63946');
    } else {
      drawBigArrow(ctx, 430, 1260, 620, 1180, '#E63946');
    }
  }

  if (cfg.template === 'mystery') {
    if (isWide) {
      drawMysteryCard(ctx, 980, 310, -0.14, 0.92);
      drawMysteryCard(ctx, 1740, 320, 0.14, 0.85);
    } else {
      drawMysteryCard(ctx, 180, 860, -0.14, 0.82);
      drawMysteryCard(ctx, 900, 880, 0.14, 0.82);
    }
  }

  if (cfg.template === 'tutorial') {
    // Floating extra outfit piece cards
    const sprTop = SPR.tops[outfit.top]?.main ?? SPR.tops[0].main;
    const sprBot = SPR.bots[outfit.bottom] ?? SPR.bots[0];
    const p1 = isWide ? { x: 960, y: 740 } : { x: 185, y: 1220 };
    const p2 = isWide ? { x: 1750, y: 730 } : { x: 895, y: 1260 };
    drawSpr(ctx, SPR.body.card, p1.x, p1.y, { r: -0.14, sx: 0.72, sy: 0.72 });
    drawSpr(ctx, sprTop, p1.x, p1.y - 68, { r: -0.14, sx: 0.38, sy: 0.38 });
    drawSpr(ctx, SPR.body.card, p2.x, p2.y, { r: 0.12, sx: 0.72, sy: 0.72 });
    drawSpr(ctx, sprBot, p2.x, p2.y - 72, { r: 0.12, sx: 0.25, sy: 0.25 });
  }

  // Hero Dressed Kirigami Doll
  const dollScale = isWide
    ? cfg.pose === 'closeup'
      ? 1.05
      : cfg.template === 'transform'
        ? 0.76
        : 0.84
    : cfg.pose === 'closeup'
      ? 1.28
      : cfg.template === 'transform'
        ? 0.82
        : 1.02;

  const dollX = isWide ? (cfg.template === 'transform' ? 1420 : 1380) : cfg.template === 'transform' ? 760 : 540;
  const dollY = isWide
    ? cfg.pose === 'closeup'
      ? 980
      : 730
    : cfg.pose === 'closeup'
      ? 1690
      : cfg.template === 'transform'
        ? 1370
        : 1310;

  const heroCanvas = renderDollToSticker(
    SPR,
    outfit,
    true,
    cfg.pose,
    w,
    h,
    dollX,
    dollY,
    dollScale,
    cfg.stickerOutline
  );
  ctx.drawImage(heroCanvas, 0, 0);

  if (cfg.showScissors) {
    if (isWide) drawOversizedScissors(ctx, 1740, 210, 2.4, 1.05);
    else drawOversizedScissors(ctx, 900, 580, 2.4, 0.95);
  }

  // Headline + Subline + Badge (positioned in clear high-contrast zone)
  if (isWide) {
    drawBadgeSticker(ctx, cfg.badgeText, 310, 160, -0.05, pal.accent);
    drawStickerText(ctx, cfg.headline, 96, 430, 820, 132, 'left', pal.textFill1, pal.textFill2, -0.03);
    if (cfg.subline.trim()) {
      drawStickerText(ctx, cfg.subline, 106, 680, 760, 68, 'left', '#FFE66D', '#FFB703', -0.02);
    }
  } else {
    drawBadgeSticker(ctx, cfg.badgeText, 540, 165, -0.03, pal.accent);
    drawStickerText(ctx, cfg.headline, 540, 385, 920, 118, 'center', pal.textFill1, pal.textFill2, -0.02);
    if (cfg.subline.trim()) {
      drawStickerText(ctx, cfg.subline, 540, 560, 880, 60, 'center', '#FFE66D', '#FFB703', 0);
    }
  }

  // Crisp bright paper border frame around thumbnail
  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.restore();
}
