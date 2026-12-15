import {
  PAL,
  BodySpriteSet,
  HairSpriteSet,
  applyPaperPattern,
  bake,
  bow,
  crease,
  creaseCurve,
  cutEdge,
  ell,
  foldShade,
  getBodySprites,
  getHairSprites,
  goldDot,
  heartP,
  mulberry,
  p3scallop,
  paper,
  punch,
  rr,
  scallopBack,
  starP,
  tabAt,
  flowerP,
} from './paperCraft';
import {
  buildExtraAccessories,
  buildExtraBottoms,
  buildExtraShoes,
  buildExtraTops,
  type WardrobeHelpers,
} from './extraWardrobe';
import { buildPetSprites } from './petSprites';
import type { AccKey, PaperPatternId, PetId, Sprite } from './types';

export interface TopSpriteDef {
  main: Sprite;
  puffSleeve?: Sprite;
  sleeveU?: Sprite;
  sleeveL?: Sprite;
}

export interface SpriteBank {
  body: BodySpriteSet;
  tops: TopSpriteDef[];
  bots: Sprite[];
  shoes: Sprite[];
  acc: Record<AccKey, Sprite>;
  pets: Record<PetId, Sprite | null>;
  getHair: (shapeIdx: number, colorIdx: number) => HairSpriteSet;
}

const helpers: WardrobeHelpers = {
  makeSleeveU,
  makeSleeveL,
  makePuffSleeve,
  makeBodiceTop,
  makeSkirt,
  makePants,
  makeBaseShoe,
  makeBoot,
};

function makeSleeveU(col: string, trim?: string): Sprite {
  return bake(110, 196, 55, 24, (tc) => {
    const p = rr(27, 4, 56, 176, 26);
    tc.fillStyle = col;
    tc.fill(p);
    paper(tc, 110, 196, 0.55);
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 55, 20, 55, 166, { w: 1.4 });
    if (trim) {
      tc.fillStyle = trim;
      tc.fill(starP(55, 86, 9, 4, 5, -Math.PI / 2));
    }
  });
}

function makeSleeveL(col: string, cuffCol: string): Sprite {
  return bake(110, 172, 55, 18, (tc) => {
    const p = rr(29, 2, 52, 148, 22);
    tc.fillStyle = col;
    tc.fill(p);
    paper(tc, 110, 172, 0.55);
    cutEdge(tc, p, { lw: 2.6 });
    const cuff = rr(29, 132, 52, 18, 8);
    tc.fillStyle = cuffCol;
    tc.fill(cuff);
    cutEdge(tc, cuff, { lw: 2 });
    crease(tc, 55, 18, 55, 128, { w: 1.4 });
  });
}

function makePuffSleeve(col: string, cuffCol: string, pat: PaperPatternId): Sprite {
  return bake(150, 150, 75, 24, (tc) => {
    const p = new Path2D();
    p.moveTo(30, 14);
    p.quadraticCurveTo(75, -8, 120, 14);
    p.quadraticCurveTo(150, 50, 128, 104);
    p.quadraticCurveTo(100, 132, 75, 128);
    p.quadraticCurveTo(50, 132, 22, 104);
    p.quadraticCurveTo(0, 50, 30, 14);
    p.closePath();
    tc.fillStyle = col;
    tc.fill(p);
    applyPaperPattern(tc, 150, 150, pat);
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 52, 20, 44, 116, { w: 1.4 });
    crease(tc, 75, 16, 75, 120, { w: 1.4 });
    crease(tc, 98, 20, 106, 116, { w: 1.4 });
    const cuff = rr(48, 112, 54, 20, 8);
    tc.fillStyle = cuffCol;
    tc.fill(cuff);
    cutEdge(tc, cuff, { lw: 2 });
  });
}

function makeBodiceTop(
  color: string,
  pat: PaperPatternId,
  opts: {
    trimColor?: string;
    neckline?: 'round' | 'sweet' | 'vneck' | 'collar';
    strap?: boolean;
    emblem?: 'star' | 'heart' | 'flower' | 'bolt' | 'shell' | 'snow' | 'none';
    emblemColor?: string;
    buttons?: boolean;
    bibPocket?: boolean;
  } = {}
): Sprite {
  return bake(320, 320, 160, 24, (tc) => {
    tabAt(tc, 246, 196, 1);
    tabAt(tc, 74, 196, -1);

    const p = new Path2D();
    if (opts.strap) {
      // Top tipo jardineira ou alça
      p.moveTo(104, 16);
      p.lineTo(126, 16);
      p.lineTo(128, 72);
      p.lineTo(192, 72);
      p.lineTo(194, 16);
      p.lineTo(216, 16);
      p.lineTo(234, 82);
      p.quadraticCurveTo(240, 160, 244, 272);
      p.quadraticCurveTo(160, 296, 76, 272);
      p.quadraticCurveTo(80, 160, 86, 82);
      p.closePath();
    } else {
      p.moveTo(116, 12);
      if (opts.neckline === 'sweet') {
        p.quadraticCurveTo(140, 48, 160, 34);
        p.quadraticCurveTo(180, 48, 204, 12);
      } else if (opts.neckline === 'vneck') {
        p.lineTo(160, 86);
        p.lineTo(204, 12);
      } else {
        p.quadraticCurveTo(160, 52, 204, 12);
      }
      p.lineTo(248, 28);
      p.quadraticCurveTo(242, 130, 244, 196);
      p.quadraticCurveTo(246, 246, 250, 278);
      p.quadraticCurveTo(205, 300, 160, 284);
      p.quadraticCurveTo(115, 300, 70, 278);
      p.quadraticCurveTo(74, 246, 76, 196);
      p.quadraticCurveTo(78, 130, 72, 28);
      p.closePath();
    }

    tc.fillStyle = color;
    tc.fill(p);
    applyPaperPattern(tc, 320, 320, pat);
    cutEdge(tc, p, { lw: 3 });

    if (opts.trimColor) {
      const hem = rr(72, 258, 176, 20, 8);
      tc.fillStyle = opts.trimColor;
      tc.fill(hem);
      cutEdge(tc, hem, { lw: 2 });
    }

    if (opts.neckline === 'collar') {
      const colL = new Path2D();
      colL.moveTo(116, 12);
      colL.lineTo(160, 56);
      colL.lineTo(110, 62);
      colL.closePath();
      const colR = new Path2D();
      colR.moveTo(204, 12);
      colR.lineTo(160, 56);
      colR.lineTo(210, 62);
      colR.closePath();
      tc.fillStyle = opts.trimColor || PAL.white;
      tc.fill(colL);
      tc.fill(colR);
      cutEdge(tc, colL, { lw: 2 });
      cutEdge(tc, colR, { lw: 2 });
    }

    if (opts.bibPocket) {
      const pk = rr(126, 114, 68, 56, 10);
      tc.fillStyle = opts.trimColor || PAL.skyD;
      tc.fill(pk);
      cutEdge(tc, pk, { lw: 2 });
      goldDot(tc, 116, 80, 7);
      goldDot(tc, 204, 80, 7);
    }

    if (opts.buttons) {
      goldDot(tc, 160, 120, 8);
      goldDot(tc, 160, 170, 8);
      goldDot(tc, 160, 220, 8);
    }

    const embCol = opts.emblemColor || PAL.gold;
    if (opts.emblem === 'star') {
      tc.fillStyle = embCol;
      tc.fill(starP(160, 148, 28, 12, 5, -Math.PI / 2));
    } else if (opts.emblem === 'heart') {
      tc.fillStyle = embCol;
      tc.fill(heartP(160, 146, 26));
    } else if (opts.emblem === 'flower') {
      tc.fillStyle = embCol;
      tc.fill(flowerP(160, 148, 24));
      goldDot(tc, 160, 148, 7, false);
    } else if (opts.emblem === 'bolt') {
      const b = new Path2D();
      b.moveTo(168, 116);
      b.lineTo(138, 152);
      b.lineTo(160, 152);
      b.lineTo(148, 190);
      b.lineTo(186, 146);
      b.lineTo(164, 146);
      b.closePath();
      tc.fillStyle = embCol;
      tc.fill(b);
      cutEdge(tc, b, { lw: 1.8 });
    } else if (opts.emblem === 'shell') {
      for (let s = -2; s <= 2; s++) {
        const sh = ell(160 + s * 14, 134 + Math.abs(s) * 4, 12, 22);
        tc.fillStyle = s % 2 === 0 ? PAL.pink : PAL.white;
        tc.fill(sh);
        cutEdge(tc, sh, { lw: 1.6 });
      }
    } else if (opts.emblem === 'snow') {
      tc.strokeStyle = PAL.white;
      tc.lineWidth = 5;
      tc.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        tc.beginPath();
        tc.moveTo(160 - Math.cos(a) * 26, 148 - Math.sin(a) * 26);
        tc.lineTo(160 + Math.cos(a) * 26, 148 + Math.sin(a) * 26);
        tc.stroke();
      }
    }

    crease(tc, 126, 90, 122, 246, { w: 1.4 });
    crease(tc, 194, 90, 198, 246, { w: 1.4 });
  });
}

function buildTops(pat: PaperPatternId): TopSpriteDef[] {
  // 0: Vazada florida (clássica)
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
    applyPaperPattern(tc, 340, 330, pat);
    cutEdge(tc, p);
    punch(tc, flowerP(130, 150, 16));
    punch(tc, flowerP(210, 150, 16));
    punch(tc, flowerP(170, 222, 18));
    bow(tc, 170, 58, 13, PAL.mint, PAL.mintD);
  });

  // 1: Colete Kraft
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
    applyPaperPattern(tc, 320, 320, pat);
    cutEdge(tc, p);
    goldDot(tc, 160, 152, 9);
    goldDot(tc, 160, 198, 9);
    goldDot(tc, 160, 244, 9);
  });

  // 2: Bufante Rosa
  const top2 = makeBodiceTop(PAL.pink, pat, { neckline: 'sweet', trimColor: PAL.sky, emblem: 'heart', emblemColor: PAL.white });
  const top2Sleeve = makePuffSleeve(PAL.pink, PAL.sky, pat);

  // 3: Jaqueta Estrelas
  const top3 = makeBodiceTop(PAL.navy, pat, { neckline: 'collar', trimColor: PAL.gold, emblem: 'star', emblemColor: PAL.gold, buttons: true });
  const top3SleeveU = makeSleeveU(PAL.navy, PAL.gold);
  const top3SleeveL = makeSleeveL(PAL.navy, PAL.gold);

  // 4: Jardineira Jeans
  const top4 = makeBodiceTop('#5E8CC2', pat, { strap: true, bibPocket: true, trimColor: '#4873A6', emblem: 'heart', emblemColor: PAL.butter });

  // 5: Collant Bailarina
  const top5 = makeBodiceTop('#F8C8DC', pat, { neckline: 'sweet', emblem: 'heart', emblemColor: PAL.gold, trimColor: PAL.white });

  // 6: Top Concha Sereia
  const top6 = makeBodiceTop('#85E3D8', pat, { strap: true, emblem: 'shell', trimColor: '#B589E6' });

  // 7: Corpete Princesa
  const top7 = makeBodiceTop('#FFD166', pat, { neckline: 'sweet', trimColor: PAL.pink, emblem: 'crown' as never, buttons: true });
  const top7Sleeve = makePuffSleeve('#FFD166', PAL.pink, pat);

  // 8: Suéter Natalino
  const top8 = makeBodiceTop(PAL.red, pat, { neckline: 'round', trimColor: PAL.white, emblem: 'snow' });
  const top8SleeveU = makeSleeveU(PAL.red);
  const top8SleeveL = makeSleeveL(PAL.red, PAL.white);

  // 9: Blusa Xadrez Junina
  const top9 = makeBodiceTop('#FF8C69', 'gingham', { neckline: 'collar', trimColor: PAL.butter, emblem: 'flower', emblemColor: PAL.gold });
  const top9Sleeve = makePuffSleeve('#FF8C69', PAL.butter, 'gingham');

  // 10: Uniforme Escolar
  const top10 = makeBodiceTop(PAL.white, pat, { neckline: 'collar', trimColor: PAL.navy, buttons: true });
  const top10SleeveU = makeSleeveU(PAL.white);
  const top10SleeveL = makeSleeveL(PAL.white, PAL.navy);

  // 11: Armadura Heroína
  const top11 = makeBodiceTop('#E63946', pat, { neckline: 'vneck', trimColor: PAL.gold, emblem: 'bolt', emblemColor: PAL.gold });
  const top11SleeveU = makeSleeveU('#33507E', PAL.gold);
  const top11SleeveL = makeSleeveL('#33507E', PAL.gold);

  // 12: Pijama Nuvens
  const top12 = makeBodiceTop('#C8B6FF', 'polka', { neckline: 'collar', trimColor: PAL.white, emblem: 'star', emblemColor: PAL.butter, buttons: true });
  const top12SleeveU = makeSleeveU('#C8B6FF');
  const top12SleeveL = makeSleeveL('#C8B6FF', PAL.white);

  // 13: Body Carnaval Paetê
  const top13 = makeBodiceTop('#FF5CA8', 'glitter', { strap: true, trimColor: PAL.gold, emblem: 'star', emblemColor: '#FFE45E' });

  // 14: Casaco Inverno Pele
  const top14 = makeBodiceTop('#7FA8CF', pat, { neckline: 'collar', trimColor: PAL.white, emblem: 'snow', buttons: true });
  const top14SleeveU = makeSleeveU('#7FA8CF');
  const top14SleeveL = makeSleeveL('#7FA8CF', PAL.white);

  // 15: Vestido Doce Morango
  const top15 = makeBodiceTop('#FFB5C5', 'polka', { neckline: 'sweet', trimColor: PAL.red, emblem: 'heart', emblemColor: PAL.red });
  const top15Sleeve = makePuffSleeve('#FFB5C5', PAL.white, 'polka');

  return [
    { main: top0 },
    { main: top1 },
    { main: top2, puffSleeve: top2Sleeve },
    { main: top3, sleeveU: top3SleeveU, sleeveL: top3SleeveL },
    { main: top4 },
    { main: top5 },
    { main: top6 },
    { main: top7, puffSleeve: top7Sleeve },
    { main: top8, sleeveU: top8SleeveU, sleeveL: top8SleeveL },
    { main: top9, puffSleeve: top9Sleeve },
    { main: top10, sleeveU: top10SleeveU, sleeveL: top10SleeveL },
    { main: top11, sleeveU: top11SleeveU, sleeveL: top11SleeveL },
    { main: top12, sleeveU: top12SleeveU, sleeveL: top12SleeveL },
    { main: top13 },
    { main: top14, sleeveU: top14SleeveU, sleeveL: top14SleeveL },
    { main: top15, puffSleeve: top15Sleeve },
    ...buildExtraTops(pat, helpers),
  ];
}

function makeSkirt(
  color: string,
  bandColor: string,
  pat: PaperPatternId,
  opts: { length?: number; width?: number; pleats?: number; trimColor?: string; stars?: boolean } = {}
): Sprite {
  const len = opts.length ?? 420;
  const spread = opts.width ?? 190;
  return bake(560, 620, 280, 24, (tc) => {
    tabAt(tc, 350, 16, 1);
    tabAt(tc, 210, 16, -1);
    const p = new Path2D();
    p.moveTo(210, 14);
    p.lineTo(350, 14);
    p.bezierCurveTo(368, 120, 280 + spread, len * 0.72, 280 + spread + 16, len);
    scallopBack(p, 280 + spread + 16, len, 280 - spread - 16, len, opts.pleats ?? 6, 26);
    p.bezierCurveTo(280 - spread, len * 0.72, 192, 120, 210, 14);
    p.closePath();

    tc.fillStyle = color;
    tc.fill(p);
    applyPaperPattern(tc, 560, 620, pat);
    cutEdge(tc, p, { lw: 3 });

    if (opts.trimColor) {
      tc.save();
      tc.strokeStyle = opts.trimColor;
      tc.lineWidth = 10;
      tc.beginPath();
      tc.moveTo(280 - spread, len - 22);
      tc.quadraticCurveTo(280, len - 4, 280 + spread, len - 22);
      tc.stroke();
      tc.restore();
    }

    const band = rr(206, 2, 148, 26, 10);
    tc.fillStyle = bandColor;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2.2 });

    const nPleats = opts.pleats ?? 6;
    for (let i = 0; i < nPleats; i++) {
      const xt = 222 + (i / Math.max(1, nPleats - 1)) * 116;
      const xb = 280 - spread + 24 + (i / Math.max(1, nPleats - 1)) * (spread * 2 - 48);
      crease(tc, xt, 36, xb, len - 18, { w: 1.6 });
    }
    if (opts.stars) {
      tc.fillStyle = PAL.gold;
      tc.fill(starP(210, len * 0.62, 12, 5, 5, -Math.PI / 2));
      tc.fill(starP(280, len * 0.72, 14, 6, 5, -Math.PI / 2));
      tc.fill(starP(350, len * 0.62, 12, 5, 5, -Math.PI / 2));
    }
  });
}

function makePants(color: string, bandColor: string, pat: PaperPatternId, shorty = false): Sprite {
  const len = shorty ? 210 : 640;
  return bake(460, 720, 230, 24, (tc) => {
    tabAt(tc, 302, 12, 1);
    tabAt(tc, 158, 12, -1);
    const L = new Path2D();
    L.moveTo(160, 28);
    L.lineTo(228, 28);
    L.lineTo(220, len);
    L.quadraticCurveTo(150, len + 20, shorty ? 104 : 84, len);
    L.lineTo(160, 28);
    L.closePath();

    const R = new Path2D();
    R.moveTo(232, 28);
    R.lineTo(300, 28);
    R.lineTo(shorty ? 356 : 376, len);
    R.quadraticCurveTo(310, len + 20, 240, len);
    R.lineTo(232, 28);
    R.closePath();

    tc.fillStyle = color;
    tc.fill(L);
    tc.fill(R);
    applyPaperPattern(tc, 460, 720, pat);
    cutEdge(tc, L, { lw: 3 });
    cutEdge(tc, R, { lw: 3 });

    const band = rr(156, -12, 148, 42, 10);
    tc.fillStyle = bandColor;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2.2 });
    goldDot(tc, 210, 10, 7);
    goldDot(tc, 250, 10, 7);
  });
}

function buildBottoms(pat: PaperPatternId): Sprite[] {
  // 0: Saia Longa Rosa
  const bot0 = makeSkirt(PAL.pink, PAL.gold, pat, { length: 530, width: 210, pleats: 6, trimColor: PAL.white });
  // 1: Pantalona Azul
  const bot1 = makePants(PAL.sky, PAL.skyD, pat, false);
  // 2: Shorts Renda Kraft
  const bot2 = makePants('#E8D3B0', PAL.kraft, pat, true);
  // 3: Saia Camadas
  const bot3 = bake(520, 460, 260, 22, (tc) => {
    tabAt(tc, 326, 16, 1);
    tabAt(tc, 194, 16, -1);
    const t3 = new Path2D();
    t3.moveTo(120, 232);
    t3.lineTo(400, 232);
    p3scallop(t3, 420, 368, 100, 368, 5);
    t3.lineTo(100, 368);
    t3.closePath();
    tc.fillStyle = PAL.pink;
    tc.fill(t3);
    applyPaperPattern(tc, 520, 460, pat);
    cutEdge(tc, t3, { lw: 3 });

    const t2 = new Path2D();
    t2.moveTo(150, 120);
    t2.lineTo(370, 120);
    t2.quadraticCurveTo(392, 180, 398, 240);
    scallopBack(t2, 398, 240, 122, 240, 4, 26);
    t2.closePath();
    tc.fillStyle = PAL.mint;
    tc.fill(t2);
    cutEdge(tc, t2, { lw: 3 });

    const t1 = new Path2D();
    t1.moveTo(196, 24);
    t1.lineTo(324, 24);
    t1.quadraticCurveTo(352, 80, 360, 128);
    scallopBack(t1, 360, 128, 160, 128, 4, 24);
    t1.closePath();
    tc.fillStyle = PAL.butter;
    tc.fill(t1);
    cutEdge(tc, t1, { lw: 3 });

    const band = rr(190, 2, 140, 24, 10);
    tc.fillStyle = PAL.red;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2.2 });
    foldShade(tc, 140, 120, 240, 22, false, 0.16);
  });

  // 4: Tutu Bailarina (tule multi-camadas fofinho)
  const bot4 = bake(540, 320, 270, 24, (tc) => {
    tabAt(tc, 340, 18, 1);
    tabAt(tc, 200, 18, -1);
    const layers: [string, number, number][] = [
      ['#FFD6E8', 220, 210],
      ['#FFE8F2', 200, 175],
      ['#FFF6FA', 175, 138],
    ];
    for (const [col, w, h] of layers) {
      const p = new Path2D();
      p.moveTo(200, 18);
      p.lineTo(340, 18);
      p.quadraticCurveTo(270 + w + 20, h * 0.75, 270 + w, h);
      scallopBack(p, 270 + w, h, 270 - w, h, 9, 24);
      p.quadraticCurveTo(270 - w - 20, h * 0.75, 200, 18);
      p.closePath();
      tc.fillStyle = col;
      tc.fill(p);
      applyPaperPattern(tc, 540, 320, pat);
      cutEdge(tc, p, { lw: 2.4 });
    }
    const band = rr(196, 4, 148, 22, 10);
    tc.fillStyle = PAL.pinkD;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
    bow(tc, 270, 24, 18, PAL.red, PAL.redD);
  });

  // 5: Calça Jardineira Jeans
  const bot5 = makePants('#5E8CC2', '#4873A6', pat, false);

  // 6: Cauda de Sereia
  const bot6 = bake(480, 680, 240, 24, (tc) => {
    tabAt(tc, 310, 18, 1);
    tabAt(tc, 170, 18, -1);
    const finL = new Path2D();
    finL.moveTo(240, 520);
    finL.bezierCurveTo(140, 500, 74, 590, 96, 650);
    finL.quadraticCurveTo(176, 624, 240, 560);
    finL.closePath();
    const finR = new Path2D();
    finR.moveTo(240, 520);
    finR.bezierCurveTo(340, 500, 406, 590, 384, 650);
    finR.quadraticCurveTo(304, 624, 240, 560);
    finR.closePath();
    tc.fillStyle = '#B589E6';
    tc.fill(finL);
    tc.fill(finR);
    cutEdge(tc, finL, { lw: 2.6 });
    cutEdge(tc, finR, { lw: 2.6 });

    const tail = new Path2D();
    tail.moveTo(168, 16);
    tail.lineTo(312, 16);
    tail.bezierCurveTo(340, 160, 316, 360, 260, 534);
    tail.lineTo(220, 534);
    tail.bezierCurveTo(164, 360, 140, 160, 168, 16);
    tail.closePath();
    tc.fillStyle = '#5FD4C8';
    tc.fill(tail);
    applyPaperPattern(tc, 480, 680, pat);
    cutEdge(tc, tail, { lw: 3 });

    // Escamas de papel
    tc.strokeStyle = 'rgba(255,255,255,0.55)';
    tc.lineWidth = 2.2;
    for (let row = 0; row < 6; row++) {
      const y = 90 + row * 68;
      const hw = 54 - row * 5;
      for (let x = 240 - hw; x <= 240 + hw; x += 28) {
        tc.beginPath();
        tc.arc(x, y, 14, 0, Math.PI);
        tc.stroke();
      }
    }
    const band = rr(164, 2, 152, 26, 10);
    tc.fillStyle = '#B589E6';
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
  });

  // 7: Saia Baile Princesa
  const bot7 = makeSkirt('#FFE082', PAL.gold, pat, { length: 560, width: 238, pleats: 7, trimColor: PAL.pink, stars: true });
  // 8: Saia Xadrez Junina
  const bot8 = makeSkirt('#FF6B6B', PAL.butter, 'gingham', { length: 420, width: 215, pleats: 6, trimColor: PAL.mint });
  // 9: Saia Pregas Escolar
  const bot9 = makeSkirt(PAL.navy, PAL.red, 'stripes', { length: 270, width: 155, pleats: 8, trimColor: PAL.white });
  // 10: Shortinho Heroína
  const bot10 = makePants('#33507E', PAL.gold, pat, true);
  // 11: Calça Pijama Estrelas
  const bot11 = makePants('#C8B6FF', PAL.white, 'stars', false);
  // 12: Saia Plumas Carnaval
  const bot12 = makeSkirt('#FF5CA8', PAL.gold, 'rainbow', { length: 340, width: 215, pleats: 8, trimColor: '#64DFDF', stars: true });
  // 13: Saia Tule Candy
  const bot13 = makeSkirt('#A9E5BB', PAL.pink, 'polka', { length: 390, width: 205, pleats: 6, trimColor: PAL.butter });

  return [
    bot0,
    bot1,
    bot2,
    bot3,
    bot4,
    bot5,
    bot6,
    bot7,
    bot8,
    bot9,
    bot10,
    bot11,
    bot12,
    bot13,
    ...buildExtraBottoms(pat, helpers),
  ];
}

// TODOS OS 12 SAPATOS COM ANCORAGEM EXACTA EM ax=54 (tornozelo) E SOLA ENVOLVENDO dy=+44 DO PÉ!
function makeBaseShoe(
  col: string,
  soleCol: string,
  opts: { ribbon?: string; star?: boolean; strap?: boolean; crystal?: boolean; lace?: boolean; wheels?: boolean } = {}
): Sprite {
  return bake(168, 128, 54, 34, (tc) => {
    if (opts.wheels) {
      // Rodinhas de patins abaixo da sola!
      for (const wx of [38, 102]) {
        tc.fillStyle = PAL.pink;
        tc.beginPath();
        tc.arc(wx, 98, 16, 0, Math.PI * 2);
        tc.fill();
        tc.strokeStyle = PAL.navy;
        tc.lineWidth = 3;
        tc.stroke();
        goldDot(tc, wx, 98, 5, false);
      }
      const stopper = rr(118, 84, 16, 14, 4);
      tc.fillStyle = PAL.gold;
      tc.fill(stopper);
      cutEdge(tc, stopper, { lw: 1.6 });
    }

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

    tc.fillStyle = col;
    tc.fill(p);
    paper(tc, 168, 128, opts.crystal ? 0.2 : 0.5);
    cutEdge(tc, p, { lw: 2.6, line: opts.crystal ? '#70B8E8' : undefined });

    const sole = rr(18, 74, 106, 11, 5);
    tc.fillStyle = soleCol;
    tc.fill(sole);
    cutEdge(tc, sole, { lw: 1.8 });

    if (opts.crystal) {
      tc.fillStyle = 'rgba(255,255,255,0.75)';
      tc.fill(starP(84, 48, 9, 4, 4, -Math.PI / 2));
      tc.fill(starP(46, 56, 6, 2.6, 4, -Math.PI / 2));
    }
    if (opts.ribbon) {
      bow(tc, 98, 38, 13, opts.ribbon, PAL.redD);
    }
    if (opts.lace) {
      tc.strokeStyle = PAL.navy;
      tc.lineWidth = 3;
      tc.beginPath();
      tc.moveTo(52, 24);
      tc.lineTo(36, -2);
      tc.moveTo(42, 24);
      tc.lineTo(60, -2);
      tc.stroke();
    }
    if (opts.star) {
      tc.fillStyle = PAL.gold;
      tc.fill(starP(78, 56, 9, 4, 5, -Math.PI / 2));
    }
  });
}

function makeBoot(col: string, cuffCol: string, opts: { laces?: boolean; star?: boolean; drop?: boolean } = {}): Sprite {
  return bake(160, 270, 54, 196, (tc) => {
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
    tc.fillStyle = col;
    tc.fill(p);
    paper(tc, 160, 270, 0.55);
    cutEdge(tc, p, { lw: 2.8 });
    const cuff = rr(22, 8, 62, 26, 10);
    tc.fillStyle = cuffCol;
    tc.fill(cuff);
    cutEdge(tc, cuff, { lw: 2 });
    const sole = rr(16, 238, 110, 14, 6);
    tc.fillStyle = cuffCol;
    tc.fill(sole);
    cutEdge(tc, sole, { lw: 2 });
    if (opts.laces) {
      for (let i = 0; i < 3; i++) {
        const y = 78 + i * 34;
        crease(tc, 38, y, 68, y + 12, { w: 2 });
        crease(tc, 68, y, 38, y + 12, { w: 2 });
      }
    }
    if (opts.star) {
      tc.fillStyle = PAL.gold;
      tc.fill(starP(53, 80, 13, 6, 5, -Math.PI / 2));
    }
    if (opts.drop) {
      // Galocha com reflexo de chuva
      tc.strokeStyle = 'rgba(255,255,255,0.65)';
      tc.lineWidth = 4;
      tc.beginPath();
      tc.moveTo(36, 48);
      tc.lineTo(36, 180);
      tc.stroke();
    }
  });
}

function buildShoes(): Sprite[] {
  const shoe0 = makeBaseShoe(PAL.white, '#E8D3B0', { ribbon: PAL.red });
  const shoe1 = makeBoot(PAL.kraft, PAL.kraftD, { laces: true });
  // 2: Sandálias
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
  });
  // 3: Bico estrela
  const shoe3 = makeBaseShoe(PAL.navy, PAL.navyD, { star: true });
  // 4: Bota de chuva amarela
  const shoe4 = makeBoot('#FFD12A', '#E59A00', { drop: true });
  // 5: Patins de rodinhas
  const shoe5 = makeBaseShoe('#85E3D8', PAL.white, { wheels: true, star: true });
  // 6: Sapatinho de cristal
  const shoe6 = makeBaseShoe('rgba(190,235,255,0.88)', '#8CD3FF', { crystal: true });
  // 7: Sapatilha de balé com fitas
  const shoe7 = makeBaseShoe('#FFD6E8', '#E58FA6', { ribbon: PAL.pinkD, lace: true });
  // 8: Pantufa de coelhinho
  const shoe8 = bake(168, 120, 54, 34, (tc) => {
    const ear1 = ell(90, 22, 9, 22);
    const ear2 = ell(106, 24, 9, 22);
    tc.fillStyle = PAL.white;
    tc.fill(ear1);
    tc.fill(ear2);
    cutEdge(tc, ear1, { lw: 2 });
    cutEdge(tc, ear2, { lw: 2 });
    const body = rr(18, 30, 108, 54, 24);
    tc.fillStyle = '#FFFDF7';
    tc.fill(body);
    paper(tc, 168, 120, 0.5);
    cutEdge(tc, body, { lw: 2.6 });
    tc.fillStyle = PAL.pink;
    tc.beginPath();
    tc.arc(114, 52, 5, 0, Math.PI * 2);
    tc.fill();
    tc.fillStyle = PAL.ink;
    tc.beginPath();
    tc.arc(96, 46, 3.5, 0, Math.PI * 2);
    tc.fill();
  });
  // 9: Bota Super-heroína
  const shoe9 = makeBoot('#E63946', PAL.gold, { star: true });
  // 10: Botinha pelo inverno
  const shoe10 = makeBoot('#A87F4C', '#FFFDF7', { laces: true });
  // 11: Tênis escolar colorido
  const shoe11 = makeBaseShoe('#FF6B9D', PAL.white, { star: true });

  return [
    shoe0,
    shoe1,
    shoe2,
    shoe3,
    shoe4,
    shoe5,
    shoe6,
    shoe7,
    shoe8,
    shoe9,
    shoe10,
    shoe11,
    ...buildExtraShoes(helpers),
  ];
}

function buildAccessories(): Record<AccKey, Sprite> {
  const hat = bake(420, 230, 210, 150, (tc) => {
    const brim = ell(210, 150, 200, 46);
    tc.fillStyle = '#F6EBD6';
    tc.fill(brim);
    paper(tc, 420, 230, 0.55);
    cutEdge(tc, brim, { lw: 3 });
    const cr = new Path2D();
    cr.moveTo(96, 148);
    cr.quadraticCurveTo(100, 40, 210, 34);
    cr.quadraticCurveTo(320, 40, 324, 148);
    cr.quadraticCurveTo(210, 170, 96, 148);
    cr.closePath();
    tc.fillStyle = PAL.paper;
    tc.fill(cr);
    cutEdge(tc, cr, { lw: 2.8 });
    const band = rr(96, 124, 228, 22, 6);
    tc.fillStyle = PAL.red;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
    bow(tc, 296, 134, 20, PAL.red, PAL.redD);
  });

  const necklace = bake(260, 140, 130, 16, (tc) => {
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = (1 - t) * (1 - t) * 24 + 2 * (1 - t) * t * 130 + t * t * 236;
      const y = (1 - t) * (1 - t) * 14 + 2 * (1 - t) * t * 120 + t * t * 14;
      goldDot(tc, x, y, 6, false);
    }
    const pd = heartP(130, 108, 18);
    tc.fillStyle = PAL.red;
    tc.fill(pd);
    cutEdge(tc, pd, { lw: 2 });
  });

  const boa = bake(460, 260, 230, 20, (tc) => {
    const cols = [PAL.pink, PAL.gold, PAL.white, PAL.pinkD];
    const rnd = mulberry(777);
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = (1 - t) * (1 - t) * 28 + 2 * (1 - t) * t * 230 + t * t * 432;
      const y = (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 212 + t * t * 16;
      const ang = Math.PI / 2 + (rnd() - 0.5) * 0.6;
      tc.save();
      tc.translate(x, y);
      tc.rotate(ang);
      const p = rr(-8, -6, 16, 54, 8);
      tc.fillStyle = cols[i % 4];
      tc.fill(p);
      cutEdge(tc, p, { lw: 1.5 });
      tc.restore();
    }
  });

  const gloves = bake(88, 228, 44, 18, (tc) => {
    const f = rr(22, 0, 44, 160, 21);
    tc.fillStyle = PAL.white;
    tc.fill(f);
    const h = ell(44, 180, 24, 34);
    tc.fill(h);
    paper(tc, 88, 228, 0.5);
    cutEdge(tc, f, { lw: 2.4 });
    cutEdge(tc, h, { lw: 2.4 });
    bow(tc, 44, 24, 10, PAL.pink, PAL.pinkD);
  });

  const fan = bake(300, 220, 150, 200, (tc) => {
    const n = 12;
    const a0 = -Math.PI * 0.88;
    const a1 = -Math.PI * 0.12;
    const R = 166;
    for (let i = 0; i < n; i++) {
      const aa = a0 + ((a1 - a0) * i) / n;
      const ab = a0 + ((a1 - a0) * (i + 1)) / n;
      const p = new Path2D();
      p.moveTo(150, 200);
      p.arc(150, 200, R, aa, ab);
      p.closePath();
      tc.fillStyle = i % 2 ? PAL.mint : PAL.white;
      tc.fill(p);
      cutEdge(tc, p, { lw: 1.5 });
    }
    goldDot(tc, 150, 200, 10);
  });

  const glasses = bake(300, 110, 150, 55, (tc) => {
    tc.strokeStyle = PAL.navy;
    tc.lineWidth = 6;
    tc.beginPath();
    tc.arc(94, 55, 42, 0, Math.PI * 2);
    tc.stroke();
    tc.beginPath();
    tc.arc(206, 55, 42, 0, Math.PI * 2);
    tc.stroke();
    tc.beginPath();
    tc.moveTo(136, 52);
    tc.lineTo(164, 52);
    tc.stroke();
  });

  const parasol = bake(500, 360, 250, 330, (tc) => {
    const p = new Path2D();
    p.moveTo(250, 24);
    p.quadraticCurveTo(30, 130, 16, 296);
    scallopBack(p, 16, 296, 484, 296, 6, 30);
    p.quadraticCurveTo(470, 130, 250, 24);
    p.closePath();
    tc.fillStyle = PAL.red;
    tc.fill(p);
    paper(tc, 500, 360, 0.5);
    cutEdge(tc, p, { lw: 3 });
    goldDot(tc, 250, 16, 9, false);
  });

  // 18 NOVOS ACESSÓRIOS!
  const crown = bake(240, 160, 120, 130, (tc) => {
    const p = new Path2D();
    p.moveTo(40, 130);
    p.lineTo(24, 48);
    p.lineTo(74, 82);
    p.lineTo(120, 22);
    p.lineTo(166, 82);
    p.lineTo(216, 48);
    p.lineTo(200, 130);
    p.closePath();
    tc.fillStyle = PAL.gold;
    tc.fill(p);
    paper(tc, 240, 160, 0.5);
    cutEdge(tc, p, { lw: 2.8 });
    for (const [jx, jy, jc] of [
      [120, 62, PAL.red],
      [70, 96, PAL.pink],
      [170, 96, PAL.sky],
    ] as [number, number, string][]) {
      tc.fillStyle = jc;
      tc.fill(ell(jx, jy, 10, 12));
    }
  });

  const wings = bake(680, 440, 340, 200, (tc) => {
    for (const side of [-1, 1]) {
      const top = new Path2D();
      top.moveTo(340, 190);
      top.bezierCurveTo(340 + side * 140, 10, 340 + side * 320, 40, 340 + side * 290, 200);
      top.quadraticCurveTo(340 + side * 170, 250, 340, 220);
      top.closePath();
      const bot = new Path2D();
      bot.moveTo(340, 220);
      bot.bezierCurveTo(340 + side * 230, 240, 340 + side * 240, 390, 340 + side * 130, 400);
      bot.quadraticCurveTo(340 + side * 60, 350, 340, 250);
      bot.closePath();
      tc.fillStyle = 'rgba(255,244,252,0.88)';
      tc.fill(top);
      tc.fill(bot);
      cutEdge(tc, top, { lw: 2.6, line: '#E58FA6' });
      cutEdge(tc, bot, { lw: 2.6, line: '#E58FA6' });
      punch(tc, ell(340 + side * 190, 130, 18, 12));
      punch(tc, ell(340 + side * 150, 310, 14, 10));
    }
  });

  const wand = bake(160, 340, 80, 300, (tc) => {
    const rod = rr(73, 96, 14, 230, 7);
    tc.fillStyle = PAL.gold;
    tc.fill(rod);
    cutEdge(tc, rod, { lw: 2 });
    const st = starP(80, 74, 58, 25, 5, -Math.PI / 2);
    tc.fillStyle = '#FFE45E';
    tc.fill(st);
    paper(tc, 160, 340, 0.45);
    cutEdge(tc, st, { lw: 2.8 });
    tc.fillStyle = PAL.pink;
    tc.fill(heartP(80, 76, 16));
  });

  const backpack = bake(340, 340, 170, 120, (tc) => {
    const s1 = rr(44, 30, 28, 190, 14);
    const s2 = rr(268, 30, 28, 190, 14);
    tc.fillStyle = PAL.redD;
    tc.fill(s1);
    tc.fill(s2);
    cutEdge(tc, s1, { lw: 2 });
    cutEdge(tc, s2, { lw: 2 });
    const bag = rr(56, 36, 228, 260, 36);
    tc.fillStyle = PAL.red;
    tc.fill(bag);
    paper(tc, 340, 340, 0.55);
    cutEdge(tc, bag, { lw: 3 });
    const pocket = rr(86, 176, 168, 92, 20);
    tc.fillStyle = PAL.butter;
    tc.fill(pocket);
    cutEdge(tc, pocket, { lw: 2.2 });
    bow(tc, 170, 144, 24, PAL.sky, PAL.skyD);
  });

  const kitty = bake(200, 220, 100, 110, (tc) => {
    // Ears
    for (const s of [-1, 1]) {
      const ear = new Path2D();
      ear.moveTo(100 + s * 42, 62);
      ear.lineTo(100 + s * 56, 18);
      ear.lineTo(100 + s * 14, 46);
      ear.closePath();
      tc.fillStyle = PAL.white;
      tc.fill(ear);
      cutEdge(tc, ear, { lw: 2 });
    }
    const body = ell(100, 150, 54, 52);
    const head = ell(100, 74, 56, 46);
    tc.fillStyle = PAL.white;
    tc.fill(body);
    tc.fill(head);
    paper(tc, 200, 220, 0.5);
    cutEdge(tc, body, { lw: 2.6 });
    cutEdge(tc, head, { lw: 2.6 });
    tc.fillStyle = PAL.ink;
    tc.beginPath();
    tc.arc(82, 72, 4.5, 0, Math.PI * 2);
    tc.arc(118, 72, 4.5, 0, Math.PI * 2);
    tc.fill();
    tc.fillStyle = PAL.pinkD;
    tc.beginPath();
    tc.arc(100, 82, 4, 0, Math.PI * 2);
    tc.fill();
    bow(tc, 100, 118, 18, PAL.pink, PAL.pinkD);
  });

  const earHeadband = bake(300, 140, 150, 120, (tc) => {
    tc.strokeStyle = PAL.pinkD;
    tc.lineWidth = 10;
    tc.beginPath();
    tc.arc(150, 130, 104, Math.PI * 1.15, Math.PI * 1.85);
    tc.stroke();
    for (const s of [-1, 1]) {
      const e = new Path2D();
      e.moveTo(150 + s * 90, 62);
      e.lineTo(150 + s * 108, 10);
      e.lineTo(150 + s * 46, 36);
      e.closePath();
      tc.fillStyle = PAL.white;
      tc.fill(e);
      cutEdge(tc, e, { lw: 2.4 });
    }
  });

  const giantBow = bake(280, 150, 140, 80, (tc) => {
    bow(tc, 140, 76, 98, PAL.red, PAL.redD);
  });

  const scarf = bake(320, 210, 160, 24, (tc) => {
    const tail = rr(180, 36, 48, 162, 16);
    tc.fillStyle = PAL.redD;
    tc.fill(tail);
    cutEdge(tc, tail, { lw: 2.2 });
    const neck = rr(64, 4, 192, 54, 24);
    tc.fillStyle = PAL.red;
    tc.fill(neck);
    paper(tc, 320, 210, 0.5);
    cutEdge(tc, neck, { lw: 2.6 });
    const st = rr(180, 166, 48, 16, 4);
    tc.fillStyle = PAL.white;
    tc.fill(st);
  });

  const heartBag = bake(150, 210, 75, 40, (tc) => {
    tc.strokeStyle = PAL.gold;
    tc.lineWidth = 5;
    tc.beginPath();
    tc.moveTo(75, 10);
    tc.lineTo(75, 108);
    tc.stroke();
    const h = heartP(75, 146, 52);
    tc.fillStyle = PAL.pink;
    tc.fill(h);
    paper(tc, 150, 210, 0.5);
    cutEdge(tc, h, { lw: 2.6 });
    bow(tc, 75, 114, 14, PAL.gold, PAL.goldD);
  });

  const starGlasses = bake(310, 120, 155, 60, (tc) => {
    const s1 = starP(96, 60, 52, 24, 5, -Math.PI / 2);
    const s2 = starP(214, 60, 52, 24, 5, -Math.PI / 2);
    tc.fillStyle = 'rgba(255,92,168,0.42)';
    tc.fill(s1);
    tc.fill(s2);
    tc.strokeStyle = PAL.gold;
    tc.lineWidth = 7;
    tc.stroke(s1);
    tc.stroke(s2);
    tc.beginPath();
    tc.moveTo(132, 54);
    tc.lineTo(178, 54);
    tc.stroke();
  });

  const mic = bake(110, 210, 55, 175, (tc) => {
    const handle = rr(45, 70, 20, 128, 10);
    tc.fillStyle = PAL.navy;
    tc.fill(handle);
    cutEdge(tc, handle, { lw: 2 });
    const head = ell(55, 50, 32, 32);
    tc.fillStyle = '#C6D2E3';
    tc.fill(head);
    cutEdge(tc, head, { lw: 2.4 });
    tc.fillStyle = PAL.pink;
    tc.fill(starP(55, 134, 10, 4, 5, -Math.PI / 2));
  });

  const bouquet = bake(200, 220, 100, 170, (tc) => {
    const wrap = new Path2D();
    wrap.moveTo(40, 84);
    wrap.lineTo(160, 84);
    wrap.lineTo(100, 210);
    wrap.closePath();
    tc.fillStyle = PAL.kraft;
    tc.fill(wrap);
    cutEdge(tc, wrap, { lw: 2.4 });
    const pts: [number, number, string][] = [
      [70, 66, PAL.pink],
      [130, 66, PAL.butter],
      [100, 46, PAL.red],
      [82, 90, PAL.sky],
      [118, 90, PAL.white],
    ];
    for (const [fx, fy, fc] of pts) {
      tc.fillStyle = fc;
      tc.fill(flowerP(fx, fy, 20));
      goldDot(tc, fx, fy, 5, false);
    }
    bow(tc, 100, 146, 18, PAL.pink, PAL.pinkD);
  });

  const umbrella = bake(480, 350, 240, 320, (tc) => {
    const p = new Path2D();
    p.moveTo(240, 20);
    p.quadraticCurveTo(30, 120, 16, 286);
    scallopBack(p, 16, 286, 464, 286, 6, 28);
    p.quadraticCurveTo(450, 120, 240, 20);
    p.closePath();
    tc.fillStyle = PAL.butter;
    tc.fill(p);
    paper(tc, 480, 350, 0.5);
    cutEdge(tc, p, { lw: 3 });
    tc.fillStyle = PAL.sky;
    tc.fill(ell(140, 210, 14, 14));
    tc.fill(ell(340, 210, 14, 14));
  });

  const carnivalMask = bake(300, 140, 150, 70, (tc) => {
    const p = new Path2D();
    p.moveTo(28, 70);
    p.quadraticCurveTo(80, 18, 150, 50);
    p.quadraticCurveTo(220, 18, 272, 70);
    p.quadraticCurveTo(224, 114, 150, 86);
    p.quadraticCurveTo(76, 114, 28, 70);
    p.closePath();
    tc.fillStyle = '#9D4EDD';
    tc.fill(p);
    applyPaperPattern(tc, 300, 140, 'glitter');
    cutEdge(tc, p, { lw: 2.6 });
    punch(tc, ell(96, 68, 24, 14));
    punch(tc, ell(204, 68, 24, 14));
    tc.fillStyle = PAL.gold;
    tc.fill(starP(150, 42, 12, 5, 5, -Math.PI / 2));
  });

  const heroCape = bake(580, 540, 290, 40, (tc) => {
    const p = new Path2D();
    p.moveTo(200, 20);
    p.lineTo(380, 20);
    p.bezierCurveTo(470, 200, 540, 380, 520, 500);
    p.quadraticCurveTo(400, 470, 290, 510);
    p.quadraticCurveTo(180, 470, 60, 500);
    p.bezierCurveTo(40, 380, 110, 200, 200, 20);
    p.closePath();
    tc.fillStyle = '#E63946';
    tc.fill(p);
    paper(tc, 580, 540, 0.55);
    cutEdge(tc, p, { lw: 3 });
    tc.fillStyle = PAL.gold;
    tc.fill(starP(290, 250, 42, 18, 5, -Math.PI / 2));
  });

  const flowerCrown = bake(340, 120, 170, 90, (tc) => {
    const pts: [number, number, string][] = [
      [56, 84, PAL.pink],
      [112, 62, PAL.butter],
      [170, 52, PAL.red],
      [228, 62, PAL.mint],
      [284, 84, PAL.sky],
    ];
    for (const [fx, fy, fc] of pts) {
      tc.fillStyle = fc;
      tc.fill(flowerP(fx, fy, 26));
      cutEdge(tc, flowerP(fx, fy, 26), { lw: 1.5 });
      goldDot(tc, fx, fy, 6, false);
    }
  });

  const mermaidStar = bake(140, 140, 70, 70, (tc) => {
    const st = starP(70, 70, 54, 24, 5, -Math.PI / 2);
    tc.fillStyle = '#FF7EB9';
    tc.fill(st);
    cutEdge(tc, st, { lw: 2.4 });
    goldDot(tc, 70, 70, 10, false);
  });

  const balloon = bake(190, 260, 95, 240, (tc) => {
    tc.strokeStyle = PAL.kraftD;
    tc.lineWidth = 3;
    tc.beginPath();
    tc.moveTo(95, 240);
    tc.quadraticCurveTo(80, 190, 95, 144);
    tc.stroke();
    const b = ell(95, 76, 62, 72);
    tc.fillStyle = PAL.pink;
    tc.fill(b);
    paper(tc, 190, 260, 0.45);
    cutEdge(tc, b, { lw: 2.6 });
    tc.fillStyle = 'rgba(255,255,255,0.45)';
    tc.fill(ell(74, 52, 12, 22));
  });

  return {
    hat,
    necklace,
    boa,
    gloves,
    fan,
    glasses,
    parasol,
    crown,
    wings,
    wand,
    backpack,
    kitty,
    earHeadband,
    giantBow,
    scarf,
    heartBag,
    starGlasses,
    mic,
    bouquet,
    umbrella,
    carnivalMask,
    heroCape,
    flowerCrown,
    mermaidStar,
    balloon,
    ...buildExtraAccessories(),
  };
}

const spriteBankCache = new Map<string, SpriteBank>();

export function buildSpriteBank(skinTone: number, paperPattern: PaperPatternId): SpriteBank {
  const key = `${skinTone}-${paperPattern}`;
  const hit = spriteBankCache.get(key);
  if (hit) return hit;

  const bank: SpriteBank = {
    body: getBodySprites(skinTone),
    tops: buildTops(paperPattern),
    bots: buildBottoms(paperPattern),
    shoes: buildShoes(),
    acc: buildAccessories(),
    pets: buildPetSprites(),
    getHair: getHairSprites,
  };
  spriteBankCache.set(key, bank);
  return bank;
}
