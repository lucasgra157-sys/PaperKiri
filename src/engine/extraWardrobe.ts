import {
  PAL,
  applyPaperPattern,
  bake,
  bow,
  crease,
  cutEdge,
  ell,
  flowerP,
  goldDot,
  heartP,
  paper,
  punch,
  rr,
  scallopBack,
  starP,
  tabAt,
} from './paperCraft';
import type { PaperPatternId, Sprite } from './types';

export interface WardrobeHelpers {
  makeSleeveU: (col: string, trim?: string) => Sprite;
  makeSleeveL: (col: string, cuffCol: string) => Sprite;
  makePuffSleeve: (col: string, cuffCol: string, pat: PaperPatternId) => Sprite;
  makeBodiceTop: (
    color: string,
    pat: PaperPatternId,
    opts?: {
      trimColor?: string;
      neckline?: 'round' | 'sweet' | 'vneck' | 'collar';
      strap?: boolean;
      emblem?: 'star' | 'heart' | 'flower' | 'bolt' | 'shell' | 'snow' | 'none';
      emblemColor?: string;
      buttons?: boolean;
      bibPocket?: boolean;
    }
  ) => Sprite;
  makeSkirt: (
    color: string,
    bandColor: string,
    pat: PaperPatternId,
    opts?: { length?: number; width?: number; pleats?: number; trimColor?: string; stars?: boolean }
  ) => Sprite;
  makePants: (color: string, bandColor: string, pat: PaperPatternId, shorty?: boolean) => Sprite;
  makeBaseShoe: (
    col: string,
    soleCol: string,
    opts?: { ribbon?: string; star?: boolean; strap?: boolean; crystal?: boolean; lace?: boolean; wheels?: boolean }
  ) => Sprite;
  makeBoot: (col: string, cuffCol: string, opts?: { laces?: boolean; star?: boolean; drop?: boolean }) => Sprite;
}

export interface ExtraTopDef {
  main: Sprite;
  puffSleeve?: Sprite;
  sleeveU?: Sprite;
  sleeveL?: Sprite;
}

function makeKimonoSleeve(col: string, pat: PaperPatternId): Sprite {
  return bake(150, 230, 75, 22, (tc) => {
    const p = new Path2D();
    p.moveTo(40, 8);
    p.lineTo(110, 8);
    p.lineTo(126, 200);
    p.quadraticCurveTo(75, 222, 24, 200);
    p.closePath();
    tc.fillStyle = col;
    tc.fill(p);
    applyPaperPattern(tc, 150, 230, pat);
    cutEdge(tc, p, { lw: 2.8 });
    tc.fillStyle = PAL.pink;
    tc.fill(flowerP(75, 130, 20));
    goldDot(tc, 75, 130, 5, false);
  });
}

export function buildExtraTops(pat: PaperPatternId, h: WardrobeHelpers): ExtraTopDef[] {
  // 16: Quimono Tradicional
  const top16 = bake(340, 340, 170, 24, (tc) => {
    tabAt(tc, 250, 200, 1);
    tabAt(tc, 90, 200, -1);
    const p = new Path2D();
    p.moveTo(116, 10);
    p.lineTo(170, 118);
    p.lineTo(224, 10);
    p.lineTo(256, 28);
    p.lineTo(254, 294);
    p.lineTo(86, 294);
    p.lineTo(84, 28);
    p.closePath();
    tc.fillStyle = '#FF9EBB';
    tc.fill(p);
    applyPaperPattern(tc, 340, 340, pat === 'plain' ? 'flowers' : pat);
    cutEdge(tc, p, { lw: 3 });
    // White kimono collar
    tc.strokeStyle = PAL.white;
    tc.lineWidth = 14;
    tc.beginPath();
    tc.moveTo(118, 12);
    tc.lineTo(186, 136);
    tc.moveTo(222, 12);
    tc.lineTo(154, 136);
    tc.stroke();
    // Obi sash
    const obi = rr(82, 210, 176, 62, 10);
    tc.fillStyle = PAL.gold;
    tc.fill(obi);
    cutEdge(tc, obi, { lw: 2.4 });
    bow(tc, 170, 240, 24, PAL.red, PAL.redD);
  });
  const top16Sleeve = makeKimonoSleeve('#FF9EBB', pat === 'plain' ? 'flowers' : pat);

  // 17: Hanbok Jeogori
  const top17 = bake(330, 290, 165, 24, (tc) => {
    const p = new Path2D();
    p.moveTo(116, 12);
    p.lineTo(165, 76);
    p.lineTo(214, 12);
    p.lineTo(248, 30);
    p.lineTo(252, 176);
    p.quadraticCurveTo(165, 198, 78, 176);
    p.lineTo(82, 30);
    p.closePath();
    tc.fillStyle = '#FFE58F';
    tc.fill(p);
    applyPaperPattern(tc, 330, 290, pat);
    cutEdge(tc, p, { lw: 3 });
    // White dongjeong collar
    tc.strokeStyle = PAL.white;
    tc.lineWidth = 11;
    tc.beginPath();
    tc.moveTo(122, 16);
    tc.lineTo(165, 76);
    tc.lineTo(208, 16);
    tc.stroke();
    // Otgoreum long ribbon
    const rib = new Path2D();
    rib.moveTo(192, 92);
    rib.lineTo(224, 246);
    rib.lineTo(198, 256);
    rib.lineTo(172, 100);
    rib.closePath();
    tc.fillStyle = '#FF5C8A';
    tc.fill(rib);
    cutEdge(tc, rib, { lw: 2 });
    bow(tc, 184, 92, 18, '#FF5C8A', PAL.redD);
  });
  const top17SleeveU = h.makeSleeveU('#FFE58F', '#FF5C8A');
  const top17SleeveL = h.makeSleeveL('#FFE58F', '#FF5C8A');

  // 18: Bata de Baiana Renda
  const top18 = bake(340, 320, 170, 24, (tc) => {
    tabAt(tc, 250, 196, 1);
    tabAt(tc, 90, 196, -1);
    const body = rr(82, 46, 176, 232, 24);
    tc.fillStyle = PAL.white;
    tc.fill(body);
    applyPaperPattern(tc, 340, 320, 'lace');
    cutEdge(tc, body, { lw: 2.8 });
    // Scalloped off-shoulder ruffle
    const ruf = new Path2D();
    ruf.moveTo(64, 46);
    ruf.lineTo(276, 46);
    ruf.lineTo(286, 114);
    scallopBack(ruf, 286, 114, 54, 114, 7, 22);
    ruf.closePath();
    tc.fillStyle = '#FFFDF7';
    tc.fill(ruf);
    applyPaperPattern(tc, 340, 320, 'lace');
    cutEdge(tc, ruf, { lw: 2.4 });
    bow(tc, 170, 90, 18, PAL.gold, PAL.goldD);
  });
  const top18Sleeve = h.makePuffSleeve(PAL.white, PAL.gold, 'lace');

  // 19: Blusa Caipira Retalho
  const top19 = h.makeBodiceTop('#FF6B6B', 'gingham', {
    neckline: 'collar',
    trimColor: '#FFD166',
    emblem: 'heart',
    emblemColor: '#64DFDF',
  });
  const top19Sleeve = h.makePuffSleeve('#FFD166', '#FF6B6B', 'polka');

  // 20: Traje Astronauta
  const top20 = h.makeBodiceTop('#F8F9FA', pat, {
    neckline: 'round',
    trimColor: '#48CAE4',
    emblem: 'star',
    emblemColor: '#FF5400',
    bibPocket: true,
  });
  const top20SleeveU = h.makeSleeveU('#F8F9FA', '#48CAE4');
  const top20SleeveL = h.makeSleeveL('#F8F9FA', '#FF5400');

  // 21: Armadura Cavaleira
  const top21 = bake(340, 320, 170, 24, (tc) => {
    const chest = new Path2D();
    chest.moveTo(110, 12);
    chest.quadraticCurveTo(170, 44, 230, 12);
    chest.lineTo(256, 36);
    chest.lineTo(246, 200);
    chest.lineTo(252, 276);
    chest.lineTo(170, 304);
    chest.lineTo(88, 276);
    chest.lineTo(94, 200);
    chest.lineTo(84, 36);
    chest.closePath();
    tc.fillStyle = '#D8E2EC';
    tc.fill(chest);
    applyPaperPattern(tc, 340, 320, 'metallic');
    cutEdge(tc, chest, { lw: 3, line: '#52606D' });
    const crest = starP(170, 134, 34, 14, 4, 0);
    tc.fillStyle = PAL.gold;
    tc.fill(crest);
    cutEdge(tc, crest, { lw: 2 });
    const belt = rr(86, 232, 168, 26, 6);
    tc.fillStyle = '#7F4F24';
    tc.fill(belt);
    cutEdge(tc, belt, { lw: 2 });
  });
  const top21SleeveU = h.makeSleeveU('#BCCCDC', PAL.gold);
  const top21SleeveL = h.makeSleeveL('#9AA5B1', PAL.gold);

  // 22: Vestido Papel Jornal (Kirigami Puro!)
  const top22 = bake(340, 330, 170, 24, (tc) => {
    tabAt(tc, 248, 198, 1);
    tabAt(tc, 92, 198, -1);
    const p = new Path2D();
    p.moveTo(112, 10);
    p.lineTo(170, 68);
    p.lineTo(228, 10);
    p.lineTo(260, 32);
    p.lineTo(246, 200);
    p.lineTo(262, 286);
    p.lineTo(170, 304);
    p.lineTo(78, 286);
    p.lineTo(94, 200);
    p.lineTo(80, 32);
    p.closePath();
    tc.fillStyle = '#ECE6D8';
    tc.fill(p);
    applyPaperPattern(tc, 340, 330, 'newspaper');
    cutEdge(tc, p, { lw: 3 });
    // Origami folded triangle collar
    for (const s of [-1, 1]) {
      const fold = new Path2D();
      fold.moveTo(170, 68);
      fold.lineTo(170 + s * 64, 16);
      fold.lineTo(170 + s * 78, 92);
      fold.closePath();
      tc.fillStyle = '#DFD6C3';
      tc.fill(fold);
      cutEdge(tc, fold, { lw: 2 });
    }
    crease(tc, 170, 68, 170, 290, { w: 2 });
    const belt = rr(86, 248, 168, 22, 6);
    tc.fillStyle = PAL.kraftD;
    tc.fill(belt);
    cutEdge(tc, belt, { lw: 2 });
  });

  // 23: Jaqueta Ídolo K-Pop
  const top23 = h.makeBodiceTop('#9B5DE5', 'holographic', {
    neckline: 'vneck',
    trimColor: '#00F5D4',
    emblem: 'star',
    emblemColor: '#FEE440',
  });
  const top23SleeveU = h.makeSleeveU('#9B5DE5', '#00F5D4');
  const top23SleeveL = h.makeSleeveL('#F15BB5', '#00F5D4');

  // 24: Blusa Gatinha Fofa
  const top24 = h.makeBodiceTop('#FFC8DD', 'polka', {
    neckline: 'collar',
    trimColor: PAL.white,
    emblem: 'heart',
    emblemColor: '#FF5C8A',
  });
  const top24Sleeve = h.makePuffSleeve('#FFC8DD', PAL.white, 'polka');

  // 25: Suéter Robô Neon
  const top25 = h.makeBodiceTop('#48CAE4', 'pixel', {
    neckline: 'round',
    trimColor: '#023E8A',
    emblem: 'bolt',
    emblemColor: '#FFE45E',
  });
  const top25SleeveU = h.makeSleeveU('#0096C7', '#FFE45E');
  const top25SleeveL = h.makeSleeveL('#48CAE4', '#023E8A');

  // 26: Camisa Vampira Gótica
  const top26 = h.makeBodiceTop('#590D22', 'lace', {
    neckline: 'vneck',
    trimColor: '#2B0912',
    emblem: 'heart',
    emblemColor: '#FF4D6D',
    buttons: true,
  });
  const top26SleeveU = h.makeSleeveU('#3A0817', '#FF4D6D');
  const top26SleeveL = h.makeSleeveL('#590D22', PAL.white);

  // 27: Top Fada Cristal
  const top27 = h.makeBodiceTop('#A8E6CF', 'glitter', {
    neckline: 'sweet',
    trimColor: '#FFD3B6',
    emblem: 'flower',
    emblemColor: '#FF8B94',
  });

  // 28: Jaqueta Galáxia
  const top28 = h.makeBodiceTop('#3C096C', 'galaxy', {
    neckline: 'collar',
    trimColor: '#FF70A6',
    emblem: 'star',
    emblemColor: '#FFE45E',
    buttons: true,
  });
  const top28SleeveU = h.makeSleeveU('#240046', '#FFE45E');
  const top28SleeveL = h.makeSleeveL('#5A189A', '#FF70A6');

  // 29: Suéter Capivara
  const top29 = h.makeBodiceTop('#C68B59', 'kraft', {
    neckline: 'round',
    trimColor: '#7F4F24',
    emblem: 'flower',
    emblemColor: '#FF9F1C',
  });
  const top29SleeveU = h.makeSleeveU('#C68B59');
  const top29SleeveL = h.makeSleeveL('#DDB892', '#7F4F24');

  // 30: Top Fogo & Gelo
  const top30 = bake(320, 320, 160, 24, (tc) => {
    const L = new Path2D();
    L.moveTo(116, 12);
    L.lineTo(160, 44);
    L.lineTo(160, 284);
    L.lineTo(72, 276);
    L.lineTo(74, 30);
    L.closePath();
    const R = new Path2D();
    R.moveTo(160, 44);
    R.lineTo(204, 12);
    R.lineTo(246, 30);
    R.lineTo(248, 276);
    R.lineTo(160, 284);
    R.closePath();
    tc.fillStyle = '#FF5400';
    tc.fill(L);
    tc.fillStyle = '#48CAE4';
    tc.fill(R);
    applyPaperPattern(tc, 320, 320, pat);
    cutEdge(tc, L, { lw: 2.6 });
    cutEdge(tc, R, { lw: 2.6 });
    tc.fillStyle = PAL.gold;
    tc.fill(starP(160, 140, 24, 10, 4, 0));
  });

  // 31: Túnica Samurai
  const top31 = h.makeBodiceTop('#1D3557', 'origami', {
    neckline: 'vneck',
    trimColor: '#E63946',
    emblem: 'bolt',
    emblemColor: PAL.gold,
  });
  const top31Sleeve = makeKimonoSleeve('#1D3557', 'origami');

  return [
    { main: top16, sleeveU: top16Sleeve },
    { main: top17, sleeveU: top17SleeveU, sleeveL: top17SleeveL },
    { main: top18, puffSleeve: top18Sleeve },
    { main: top19, puffSleeve: top19Sleeve },
    { main: top20, sleeveU: top20SleeveU, sleeveL: top20SleeveL },
    { main: top21, sleeveU: top21SleeveU, sleeveL: top21SleeveL },
    { main: top22 },
    { main: top23, sleeveU: top23SleeveU, sleeveL: top23SleeveL },
    { main: top24, puffSleeve: top24Sleeve },
    { main: top25, sleeveU: top25SleeveU, sleeveL: top25SleeveL },
    { main: top26, sleeveU: top26SleeveU, sleeveL: top26SleeveL },
    { main: top27 },
    { main: top28, sleeveU: top28SleeveU, sleeveL: top28SleeveL },
    { main: top29, sleeveU: top29SleeveU, sleeveL: top29SleeveL },
    { main: top30 },
    { main: top31, sleeveU: top31Sleeve },
  ];
}

export function buildExtraBottoms(pat: PaperPatternId, h: WardrobeHelpers): Sprite[] {
  // 14: Saia Quimono + Obi
  const bot14 = h.makeSkirt('#FF759F', PAL.gold, pat === 'plain' ? 'flowers' : pat, {
    length: 510,
    width: 165,
    pleats: 4,
    trimColor: PAL.white,
  });
  // 15: Saia Chima Hanbok (voluminous dome)
  const bot15 = bake(580, 620, 290, 24, (tc) => {
    tabAt(tc, 360, 16, 1);
    tabAt(tc, 220, 16, -1);
    const p = new Path2D();
    p.moveTo(214, 14);
    p.lineTo(366, 14);
    p.bezierCurveTo(490, 120, 540, 380, 510, 560);
    p.quadraticCurveTo(290, 594, 70, 560);
    p.bezierCurveTo(40, 380, 90, 120, 214, 14);
    p.closePath();
    tc.fillStyle = '#FF70A6';
    tc.fill(p);
    applyPaperPattern(tc, 580, 620, pat);
    cutEdge(tc, p, { lw: 3 });
    for (let i = -3; i <= 3; i++) {
      crease(tc, 290 + i * 22, 34, 290 + i * 64, 550, { w: 1.8 });
    }
    const band = rr(210, 2, 160, 28, 8);
    tc.fillStyle = PAL.white;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
  });
  // 16: Saia Rodada Baiana (3 wide white lace tiers)
  const bot16 = bake(580, 620, 290, 24, (tc) => {
    const tiers: [number, number, number, string][] = [
      [280, 540, 260, '#FFFDF7'],
      [150, 360, 225, '#FAF3E3'],
      [20, 210, 175, '#FFFDF7'],
    ];
    for (const [y0, y1, w, col] of tiers) {
      const p = new Path2D();
      p.moveTo(290 - w * 0.55, y0);
      p.lineTo(290 + w * 0.55, y0);
      p.quadraticCurveTo(290 + w * 1.1, (y0 + y1) / 2, 290 + w, y1);
      scallopBack(p, 290 + w, y1, 290 - w, y1, 9, 24);
      p.quadraticCurveTo(290 - w * 1.1, (y0 + y1) / 2, 290 - w * 0.55, y0);
      p.closePath();
      tc.fillStyle = col;
      tc.fill(p);
      applyPaperPattern(tc, 580, 620, 'lace');
      cutEdge(tc, p, { lw: 2.6 });
    }
    const band = rr(214, 4, 152, 26, 8);
    tc.fillStyle = PAL.gold;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
  });
  // 17: Saia Retalhos Junina
  const bot17 = h.makeSkirt('#FFD166', '#FF6B6B', 'confetti', { length: 410, width: 220, pleats: 7, trimColor: '#06D6A0', stars: true });
  // 18: Calça Astronauta
  const bot18 = h.makePants('#F8F9FA', '#48CAE4', pat, false);
  // 19: Saia Escamas Cavaleira
  const bot19 = h.makeSkirt('#9AA5B1', PAL.gold, 'metallic', { length: 340, width: 185, pleats: 8, trimColor: '#52606D', stars: true });
  // 20: Saia Origami Jornal (Kirigami Puro!)
  const bot20 = bake(560, 560, 280, 24, (tc) => {
    tabAt(tc, 350, 16, 1);
    tabAt(tc, 210, 16, -1);
    const p = new Path2D();
    p.moveTo(210, 14);
    p.lineTo(350, 14);
    p.lineTo(486, 440);
    // Zig-zag sharp origami pleat hem
    for (let i = 6; i >= 0; i--) {
      const x = 74 + (i / 6) * 412;
      p.lineTo(x, i % 2 === 0 ? 454 : 418);
    }
    p.closePath();
    tc.fillStyle = '#ECE6D8';
    tc.fill(p);
    applyPaperPattern(tc, 560, 560, 'newspaper');
    cutEdge(tc, p, { lw: 3 });
    for (let i = 1; i < 6; i++) {
      const xt = 210 + (i / 6) * 140;
      const xb = 74 + (i / 6) * 412;
      crease(tc, xt, 24, xb, i % 2 === 0 ? 450 : 420, { w: 2.2 });
    }
    const band = rr(206, 2, 148, 24, 8);
    tc.fillStyle = PAL.kraftD;
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
  });
  // 21: Minissaia K-Pop
  const bot21 = h.makeSkirt('#9B5DE5', '#00F5D4', 'holographic', { length: 245, width: 170, pleats: 9, trimColor: '#FEE440', stars: true });
  // 22: Saia Gatinha Pompom
  const bot22 = h.makeSkirt('#FFC8DD', '#FF5C8A', 'polka', { length: 300, width: 190, pleats: 6, trimColor: PAL.white });
  // 23: Calça Robô Metálica
  const bot23 = h.makePants('#0096C7', '#FFE45E', 'pixel', false);
  // 24: Saia Longa Vampira
  const bot24 = h.makeSkirt('#590D22', '#2B0912', 'lace', { length: 530, width: 220, pleats: 7, trimColor: '#FF4D6D' });
  // 25: Saia Pétalas Fada
  const bot25 = h.makeSkirt('#A8E6CF', '#FFD3B6', 'flowers', { length: 340, width: 210, pleats: 8, trimColor: '#FF8B94' });
  // 26: Shortinho Galáxia
  const bot26 = h.makePants('#3C096C', '#FF70A6', 'galaxy', true);
  // 27: Saia Fogo & Gelo
  const bot27 = h.makeSkirt('#FF5400', '#48CAE4', pat, { length: 390, width: 205, pleats: 8, trimColor: '#FFD166', stars: true });

  return [bot14, bot15, bot16, bot17, bot18, bot19, bot20, bot21, bot22, bot23, bot24, bot25, bot26, bot27];
}

export function buildExtraShoes(h: WardrobeHelpers): Sprite[] {
  // 12: Tamanco Geta Quimono
  const shoe12 = bake(168, 128, 54, 34, (tc) => {
    const t1 = rr(28, 86, 20, 26, 4);
    const t2 = rr(82, 86, 20, 26, 4);
    tc.fillStyle = PAL.kraftD;
    tc.fill(t1);
    tc.fill(t2);
    cutEdge(tc, t1, { lw: 2 });
    cutEdge(tc, t2, { lw: 2 });
    const base = rr(16, 68, 108, 20, 6);
    tc.fillStyle = '#E0C097';
    tc.fill(base);
    cutEdge(tc, base, { lw: 2.4 });
    const strap = rr(54, 48, 44, 22, 8);
    tc.fillStyle = '#FF5C8A';
    tc.fill(strap);
    cutEdge(tc, strap, { lw: 2 });
  });
  // 13: Sapatilha Kkotshin Hanbok
  const shoe13 = h.makeBaseShoe('#FF70A6', PAL.white, { ribbon: PAL.gold });
  // 14: Sandália Dourada Baiana
  const shoe14 = h.makeBaseShoe(PAL.white, PAL.gold, { ribbon: PAL.gold, star: true });
  // 15: Botina Caipira Retalho
  const shoe15 = h.makeBoot('#C68B59', '#FF6B6B', { laces: true });
  // 16: Bota Lunar Astronauta
  const shoe16 = h.makeBoot('#F8F9FA', '#48CAE4', { star: true });
  // 17: Greva Aço Cavaleira
  const shoe17 = h.makeBoot('#BCCCDC', PAL.gold, { star: true });
  // 18: Sapato Origami Jornal
  const shoe18 = bake(168, 128, 54, 34, (tc) => {
    const p = new Path2D();
    p.moveTo(16, 62);
    p.lineTo(36, 28);
    p.lineTo(68, 46);
    p.lineTo(124, 56);
    p.lineTo(114, 84);
    p.lineTo(22, 84);
    p.closePath();
    tc.fillStyle = '#ECE6D8';
    tc.fill(p);
    applyPaperPattern(tc, 168, 128, 'newspaper');
    cutEdge(tc, p, { lw: 2.6 });
    crease(tc, 36, 28, 72, 82, { w: 1.8 });
  });
  // 19: Coturno Plataforma K-Pop
  const shoe19 = h.makeBoot('#2B2D42', '#00F5D4', { laces: true, star: true });
  // 20: Pantufa Capivara
  const shoe20 = bake(168, 120, 54, 34, (tc) => {
    const body = rr(18, 28, 108, 56, 24);
    tc.fillStyle = '#C68B59';
    tc.fill(body);
    cutEdge(tc, body, { lw: 2.6 });
    const snout = ell(106, 56, 20, 16);
    tc.fillStyle = '#8D5524';
    tc.fill(snout);
    const orange = ell(90, 24, 12, 10);
    tc.fillStyle = '#FF9F1C';
    tc.fill(orange);
    cutEdge(tc, orange, { lw: 1.6 });
  });
  // 21: Sapatilha de Gatinha
  const shoe21 = h.makeBaseShoe('#FFC8DD', PAL.white, { ribbon: '#FF5C8A' });
  // 22: Bota Robô LED
  const shoe22 = h.makeBoot('#0077B6', '#00F5D4', { star: true });
  // 23: Bota Vampira Gótica
  const shoe23 = h.makeBoot('#590D22', '#2B0912', { laces: true });
  // 24: Bota Chamas de Fogo
  const shoe24 = h.makeBoot('#FF5400', '#FFBD00', { star: true });
  // 25: Patins Gelo Cristal
  const shoe25 = h.makeBaseShoe('#E0FBFC', '#48CAE4', { crystal: true, lace: true });

  return [
    shoe12,
    shoe13,
    shoe14,
    shoe15,
    shoe16,
    shoe17,
    shoe18,
    shoe19,
    shoe20,
    shoe21,
    shoe22,
    shoe23,
    shoe24,
    shoe25,
  ];
}

export function buildExtraAccessories() {
  const angelWings = bake(680, 440, 340, 200, (tc) => {
    for (const s of [-1, 1]) {
      for (let f = 0; f < 5; f++) {
        const wing = rr(0, 0, 260 - f * 26, 62, 30);
        tc.save();
        tc.translate(340, 175 + f * 18);
        tc.rotate(s * (-0.35 + f * 0.22));
        if (s < 0) tc.scale(-1, 1);
        tc.fillStyle = f % 2 ? '#FFFDF7' : '#FFF3D6';
        tc.fill(wing);
        cutEdge(tc, wing, { lw: 2.2, line: PAL.goldD });
        tc.restore();
      }
    }
  });

  const batWings = bake(660, 400, 330, 190, (tc) => {
    for (const s of [-1, 1]) {
      const p = new Path2D();
      p.moveTo(330, 180);
      p.quadraticCurveTo(330 + s * 160, 40, 330 + s * 310, 110);
      p.quadraticCurveTo(330 + s * 240, 210, 330 + s * 220, 300);
      p.quadraticCurveTo(330 + s * 150, 250, 330 + s * 110, 310);
      p.quadraticCurveTo(330 + s * 60, 250, 330, 240);
      p.closePath();
      tc.fillStyle = '#3C096C';
      tc.fill(p);
      cutEdge(tc, p, { lw: 2.8, line: '#FF4D6D' });
    }
  });

  const lightstick = bake(150, 320, 75, 280, (tc) => {
    const stick = rr(64, 118, 22, 180, 10);
    tc.fillStyle = PAL.white;
    tc.fill(stick);
    cutEdge(tc, stick, { lw: 2.4 });
    const glow = ell(75, 78, 56, 56);
    tc.fillStyle = 'rgba(0,245,212,0.45)';
    tc.fill(glow);
    cutEdge(tc, glow, { lw: 2.6, line: '#00F5D4' });
    tc.fillStyle = '#FF5C8A';
    tc.fill(starP(75, 78, 34, 14, 5, -Math.PI / 2));
  });

  const micGlow = bake(130, 230, 65, 190, (tc) => {
    const h = rr(55, 78, 20, 134, 9);
    tc.fillStyle = '#FF5C8A';
    tc.fill(h);
    cutEdge(tc, h, { lw: 2 });
    const ball = ell(65, 56, 34, 34);
    tc.fillStyle = PAL.gold;
    tc.fill(ball);
    cutEdge(tc, ball, { lw: 2.4 });
    tc.fillStyle = '#FFFFFF';
    tc.fill(starP(65, 56, 16, 6, 4, 0));
  });

  const mermaidTail = bake(520, 680, 260, 24, (tc) => {
    const finL = new Path2D();
    finL.moveTo(260, 510);
    finL.bezierCurveTo(130, 480, 48, 595, 86, 662);
    finL.quadraticCurveTo(185, 622, 260, 550);
    finL.closePath();
    const finR = new Path2D();
    finR.moveTo(260, 510);
    finR.bezierCurveTo(390, 480, 472, 595, 434, 662);
    finR.quadraticCurveTo(335, 622, 260, 550);
    finR.closePath();
    tc.fillStyle = '#FF70A6';
    tc.fill(finL);
    tc.fill(finR);
    cutEdge(tc, finL, { lw: 2.6 });
    cutEdge(tc, finR, { lw: 2.6 });
    const body = new Path2D();
    body.moveTo(184, 16);
    body.lineTo(336, 16);
    body.bezierCurveTo(366, 170, 336, 360, 282, 520);
    body.lineTo(238, 520);
    body.bezierCurveTo(184, 360, 154, 170, 184, 16);
    body.closePath();
    tc.fillStyle = '#48CAE4';
    tc.fill(body);
    applyPaperPattern(tc, 520, 680, 'holographic');
    cutEdge(tc, body, { lw: 3 });
  });

  const knightSword = bake(140, 380, 70, 320, (tc) => {
    const blade = new Path2D();
    blade.moveTo(70, 18);
    blade.lineTo(90, 68);
    blade.lineTo(86, 276);
    blade.lineTo(54, 276);
    blade.lineTo(50, 68);
    blade.closePath();
    tc.fillStyle = '#E2E8F0';
    tc.fill(blade);
    cutEdge(tc, blade, { lw: 2.6 });
    crease(tc, 70, 30, 70, 270, { w: 2 });
    const guard = rr(26, 274, 88, 22, 8);
    tc.fillStyle = PAL.gold;
    tc.fill(guard);
    cutEdge(tc, guard, { lw: 2.2 });
    const hilt = rr(60, 296, 20, 58, 6);
    tc.fillStyle = '#7F4F24';
    tc.fill(hilt);
    cutEdge(tc, hilt, { lw: 2 });
  });

  const knightShield = bake(220, 260, 110, 130, (tc) => {
    const p = new Path2D();
    p.moveTo(30, 30);
    p.lineTo(190, 30);
    p.lineTo(190, 140);
    p.quadraticCurveTo(110, 240, 110, 240);
    p.quadraticCurveTo(110, 240, 30, 140);
    p.closePath();
    tc.fillStyle = '#3B82F6';
    tc.fill(p);
    cutEdge(tc, p, { lw: 6, line: PAL.gold });
    tc.fillStyle = PAL.gold;
    tc.fill(starP(110, 116, 36, 15, 5, -Math.PI / 2));
  });

  const spaceHelmet = bake(340, 340, 170, 170, (tc) => {
    const rim = ell(170, 170, 154, 154);
    tc.strokeStyle = '#F8F9FA';
    tc.lineWidth = 20;
    tc.stroke(rim);
    tc.fillStyle = 'rgba(144,224,239,0.22)';
    tc.fill(ell(170, 170, 142, 142));
    tc.strokeStyle = '#48CAE4';
    tc.lineWidth = 4;
    tc.stroke(ell(170, 170, 144, 144));
    tc.fillStyle = 'rgba(255,255,255,0.6)';
    tc.fill(ell(112, 108, 22, 42));
  });

  const sakuraFan = bake(300, 220, 150, 200, (tc) => {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI * 0.88 + (i / n) * Math.PI * 0.76;
      const a1 = -Math.PI * 0.88 + ((i + 1) / n) * Math.PI * 0.76;
      const p = new Path2D();
      p.moveTo(150, 200);
      p.arc(150, 200, 164, a0, a1);
      p.closePath();
      tc.fillStyle = i % 2 ? '#FFC8DD' : '#FFF0F5';
      tc.fill(p);
      cutEdge(tc, p, { lw: 1.5 });
    }
    tc.fillStyle = '#FF5C8A';
    tc.fill(flowerP(150, 104, 24));
    goldDot(tc, 150, 200, 9);
  });

  const paperLantern = bake(180, 260, 90, 20, (tc) => {
    tc.strokeStyle = PAL.kraftD;
    tc.lineWidth = 4;
    tc.beginPath();
    tc.moveTo(90, 4);
    tc.lineTo(90, 62);
    tc.stroke();
    const b = ell(90, 134, 58, 72);
    tc.fillStyle = '#FF595E';
    tc.fill(b);
    cutEdge(tc, b, { lw: 2.6 });
    const cap1 = rr(54, 56, 72, 16, 6);
    const cap2 = rr(54, 198, 72, 16, 6);
    tc.fillStyle = PAL.gold;
    tc.fill(cap1);
    tc.fill(cap2);
    tc.fillStyle = '#FFE45E';
    tc.fill(ell(90, 134, 26, 36));
  });

  const beadsCollar = bake(280, 150, 140, 18, (tc) => {
    const cols = [PAL.white, PAL.gold, '#00B4D8', '#FF5C8A'];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = (1 - t) * (1 - t) * 20 + 2 * (1 - t) * t * 140 + t * t * 260;
      const y = (1 - t) * (1 - t) * 14 + 2 * (1 - t) * t * 136 + t * t * 14;
      tc.fillStyle = cols[i % cols.length];
      tc.beginPath();
      tc.arc(x, y, 8, 0, Math.PI * 2);
      tc.fill();
      tc.strokeStyle = PAL.ink;
      tc.lineWidth = 1.4;
      tc.stroke();
    }
  });

  const strawHat = bake(440, 220, 220, 150, (tc) => {
    const brim = ell(220, 152, 210, 46);
    tc.fillStyle = '#F3C677';
    tc.fill(brim);
    applyPaperPattern(tc, 440, 220, 'kraft');
    cutEdge(tc, brim, { lw: 3 });
    const top = rr(120, 46, 200, 108, 42);
    tc.fillStyle = '#E5B25D';
    tc.fill(top);
    cutEdge(tc, top, { lw: 2.8 });
    const rib = rr(120, 120, 200, 20, 5);
    tc.fillStyle = '#FF595E';
    tc.fill(rib);
    bow(tc, 300, 130, 18, '#FF595E', PAL.redD);
  });

  const galaxyCrown = bake(260, 150, 130, 120, (tc) => {
    const band = rr(36, 98, 188, 22, 10);
    tc.fillStyle = '#3C096C';
    tc.fill(band);
    cutEdge(tc, band, { lw: 2 });
    tc.fillStyle = '#FFE45E';
    tc.fill(starP(74, 70, 20, 8, 5, -Math.PI / 2));
    tc.fill(starP(186, 70, 20, 8, 5, -Math.PI / 2));
    tc.fillStyle = '#00F5D4';
    tc.fill(starP(130, 48, 32, 12, 4, 0));
  });

  const neonGlasses = bake(300, 110, 150, 55, (tc) => {
    const lens = rr(44, 24, 212, 58, 16);
    tc.fillStyle = 'rgba(0,245,212,0.34)';
    tc.fill(lens);
    tc.strokeStyle = '#FF007F';
    tc.lineWidth = 7;
    tc.stroke(lens);
  });

  const angelHalo = bake(260, 100, 130, 50, (tc) => {
    tc.strokeStyle = '#FFE45E';
    tc.lineWidth = 14;
    tc.beginPath();
    tc.ellipse(130, 50, 96, 26, 0, 0, Math.PI * 2);
    tc.stroke();
    tc.strokeStyle = '#FFFDF0';
    tc.lineWidth = 4;
    tc.stroke();
  });

  const kpopEars = bake(320, 150, 160, 120, (tc) => {
    tc.strokeStyle = '#9B5DE5';
    tc.lineWidth = 12;
    tc.beginPath();
    tc.arc(160, 132, 110, Math.PI * 1.15, Math.PI * 1.85);
    tc.stroke();
    for (const s of [-1, 1]) {
      const ear = new Path2D();
      ear.moveTo(160 + s * 48, 36);
      ear.lineTo(160 + s * 98, 2);
      ear.lineTo(160 + s * 108, 66);
      ear.closePath();
      tc.fillStyle = '#00F5D4';
      tc.fill(ear);
      cutEdge(tc, ear, { lw: 2.6 });
    }
  });

  const pandeiro = bake(180, 180, 90, 90, (tc) => {
    const ring = ell(90, 90, 74, 74);
    tc.fillStyle = '#FFF3D6';
    tc.fill(ring);
    tc.strokeStyle = PAL.kraftD;
    tc.lineWidth = 12;
    tc.stroke(ring);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      goldDot(tc, 90 + Math.cos(a) * 74, 90 + Math.sin(a) * 74, 8, false);
    }
  });

  const jetpack = bake(340, 320, 170, 120, (tc) => {
    for (const s of [-1, 1]) {
      const tank = rr(170 + s * 56 - 32, 30, 64, 210, 26);
      tc.fillStyle = '#E2E8F0';
      tc.fill(tank);
      cutEdge(tc, tank, { lw: 2.6 });
      const flame = new Path2D();
      flame.moveTo(170 + s * 56 - 20, 240);
      flame.lineTo(170 + s * 56, 306);
      flame.lineTo(170 + s * 56 + 20, 240);
      flame.closePath();
      tc.fillStyle = '#FF5400';
      tc.fill(flame);
    }
    const bridge = rr(120, 70, 100, 90, 16);
    tc.fillStyle = '#FF595E';
    tc.fill(bridge);
    cutEdge(tc, bridge, { lw: 2.4 });
  });

  const catTail = bake(220, 240, 40, 180, (tc) => {
    tc.strokeStyle = '#FFB5C5';
    tc.lineWidth = 26;
    tc.lineCap = 'round';
    tc.beginPath();
    tc.moveTo(40, 180);
    tc.bezierCurveTo(140, 180, 190, 90, 138, 40);
    tc.stroke();
    tc.strokeStyle = PAL.ink;
    tc.lineWidth = 3;
    tc.stroke();
  });

  const dragonTail = bake(260, 240, 40, 170, (tc) => {
    const p = new Path2D();
    p.moveTo(40, 170);
    p.quadraticCurveTo(170, 170, 214, 52);
    p.lineTo(242, 74);
    p.quadraticCurveTo(190, 210, 40, 200);
    p.closePath();
    tc.fillStyle = '#52B788';
    tc.fill(p);
    cutEdge(tc, p, { lw: 2.6 });
  });

  const wizardBook = bake(180, 210, 90, 110, (tc) => {
    const cov = rr(32, 30, 116, 150, 12);
    tc.fillStyle = '#7B2CBF';
    tc.fill(cov);
    cutEdge(tc, cov, { lw: 2.8 });
    tc.fillStyle = PAL.gold;
    tc.fill(starP(90, 105, 32, 13, 5, -Math.PI / 2));
  });

  const origamiCrane = bake(180, 160, 90, 100, (tc) => {
    const wing = new Path2D();
    wing.moveTo(30, 96);
    wing.lineTo(90, 20);
    wing.lineTo(154, 92);
    wing.lineTo(90, 130);
    wing.closePath();
    tc.fillStyle = '#FF5C8A';
    tc.fill(wing);
    cutEdge(tc, wing, { lw: 2.2 });
    const neck = new Path2D();
    neck.moveTo(74, 96);
    neck.lineTo(36, 40);
    neck.lineTo(18, 52);
    neck.lineTo(62, 110);
    neck.closePath();
    tc.fillStyle = '#FF85A1';
    tc.fill(neck);
    cutEdge(tc, neck, { lw: 2 });
  });

  const newspaperBow = bake(280, 150, 140, 80, (tc) => {
    bow(tc, 140, 76, 94, '#ECE6D8', '#C9BEAA');
  });

  const capyOrange = bake(140, 140, 70, 96, (tc) => {
    const body = ell(70, 76, 42, 38);
    tc.fillStyle = '#FF9F1C';
    tc.fill(body);
    cutEdge(tc, body, { lw: 2.6 });
    const leaf = ell(88, 36, 18, 9);
    tc.fillStyle = '#52B788';
    tc.fill(leaf);
    cutEdge(tc, leaf, { lw: 1.8 });
  });

  return {
    angelWings,
    batWings,
    lightstick,
    micGlow,
    mermaidTail,
    knightSword,
    knightShield,
    spaceHelmet,
    sakuraFan,
    paperLantern,
    beadsCollar,
    strawHat,
    galaxyCrown,
    neonGlasses,
    angelHalo,
    kpopEars,
    pandeiro,
    jetpack,
    catTail,
    dragonTail,
    wizardBook,
    origamiCrane,
    newspaperBow,
    capyOrange,
  };
}
