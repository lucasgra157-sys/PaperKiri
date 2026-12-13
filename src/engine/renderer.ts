import type { AccKey, LayoutMode, Outfit, SlotKey, Sprite, StageDef } from './types';
import {
  PAL,
  SpriteBank,
  bump,
  clamp,
  clamp01,
  drawSpr,
  eic,
  eio,
  eob,
  eoc,
  flowerP,
  heartP,
  lerp,
  mulberry,
  rr,
  ss,
  starP,
} from './paperCraft';

export const STAGES: StageDef[] = [
  { t: 0, n: 'Abertura', s: 'Abertura' },
  { t: 5, n: 'Escolha do cabelo', s: 'Cabelo' },
  { t: 12, n: 'Vestindo a blusa', s: 'Blusa' },
  { t: 22, n: 'Saia & calças', s: 'Saia' },
  { t: 32, n: 'Sapatos', s: 'Sapatos' },
  { t: 40, n: 'Acessórios', s: 'Acessórios' },
  { t: 48, n: 'O grande final', s: 'Final' },
];

export const WIN: Record<SlotKey, [number, number]> = {
  hair: [6.4, 9.0],
  top: [13, 19],
  bottom: [23, 29],
  shoeL: [32.6, 35.4],
  shoeR: [36, 38.8],
  hat: [40.4, 41.9],
  necklace: [42.2, 43.5],
  boa: [43.8, 45.1],
  gloves: [45.3, 46.5],
  fan: [46.6, 47.5],
  glasses: [46.9, 47.8],
  parasol: [47.2, 48.0],
};

export const FROM: Record<SlotKey, { x: number; y: number; r: number }> = {
  hair: { x: -180, y: 230, r: -0.5 },
  top: { x: 1290, y: 660, r: 0.5 },
  bottom: { x: -230, y: 980, r: -0.55 },
  shoeL: { x: 430, y: 2090, r: 0.4 },
  shoeR: { x: 660, y: 2090, r: -0.4 },
  hat: { x: 920, y: 90, r: 0.5 },
  necklace: { x: 1260, y: 540, r: 0.4 },
  boa: { x: -190, y: 620, r: -0.4 },
  gloves: { x: 1280, y: 930, r: 0.45 },
  fan: { x: 1250, y: 1450, r: 0.6 },
  glasses: { x: -180, y: 430, r: -0.4 },
  parasol: { x: -220, y: 170, r: -0.5 },
};

export const ACC_KEYS: AccKey[] = ['hat', 'necklace', 'boa', 'gloves', 'fan', 'glasses', 'parasol'];
export const SLOTS: SlotKey[] = ['hair', 'top', 'bottom', 'shoeL', 'shoeR', ...ACC_KEYS];

export function stageMetrics(layout: LayoutMode) {
  if (layout === 'youtube16x9') {
    return { cw: 1920, ch: 1080, rootX: 960, rootY: 604, scale: 0.64, groundY: 986 };
  }
  return { cw: 1080, ch: 1920, rootX: 540, rootY: 960, scale: 1, groundY: 1592 };
}

export interface LimbChain {
  s: { x: number; y: number };
  e: { x: number; y: number };
  w: { x: number; y: number };
  h: { x: number; y: number };
}

export interface DollPose {
  sway: number;
  bx: number;
  sy: number;
  spinSX: number;
  backView: boolean;
  hopY: number;
  headTilt: number;
  aUL: number;
  aUR: number;
  aFL: number;
  aFR: number;
  tAL: number;
  tAR: number;
  kAL: number;
  kAR: number;
  lid: number;
  smile: number;
  dollA: number;
  starS: number;
  spinAng: number;
  spinP: number;
  armL: LimbChain;
  armR: LimbChain;
  legL: LimbChain;
  legR: LimbChain;
  RW: (lx: number, ly: number) => { x: number; y: number };
}

// CORREÇÃO PRINCIPAL DE CINEMÁTICA:
// Em Canvas 2D, ctx.rotate(a) gira (0, +1) para (-sin(a), +cos(a)).
// Usar +sin(a) fazia cotovelos e tornozelos se deslocarem na direção OPOSTA dos sprites!
function dir(a: number) {
  return { x: -Math.sin(a), y: Math.cos(a) };
}

function chain(
  sx0: number,
  sy0: number,
  a1: number,
  l1: number,
  a2: number,
  l2: number,
  a3: number,
  l3: number
): LimbChain {
  const s = { x: sx0, y: sy0 };
  const d1 = dir(a1);
  const e = { x: s.x + d1.x * l1, y: s.y + d1.y * l1 };
  const d2 = dir(a1 + a2);
  const w = { x: e.x + d2.x * l2, y: e.y + d2.y * l2 };
  const d3 = dir(a1 + a2 + a3);
  const h = { x: w.x + d3.x * l3, y: w.y + d3.y * l3 };
  return { s, e, w, h };
}

export function computePose(
  t: number,
  amb: number,
  cycle: number,
  rootX = 540,
  rootY = 960,
  scale = 1
): DollPose {
  const sway = Math.sin(amb * 0.9) * 0.02 + Math.sin(amb * 0.53 + 1.3) * 0.008;
  const bx = 1 + Math.sin(amb * 1.6) * 0.004;
  const sy = 1 + Math.sin(amb * 1.6) * 0.006;
  const headTilt = Math.sin(amb * 0.7 + 1) * 0.035 + bump(t, 9.4, 1.2) * 0.1 - bump(t, 41.9, 1) * 0.06;
  const armSwing = Math.sin(amb * 1.1) * 0.03;
  const armLift = bump(t, 19, 2.6) * 0.72;
  const starS = ss(48, 49.3, t);

  // Braço esquerdo (x=-88): ângulo POSITIVO gira para fora (-x) e para cima!
  // Braço direito (x=+88): ângulo NEGATIVO gira para fora (+x) e para cima!
  const aUL = 0.12 + armSwing + armLift + starS * 2.25;
  const aUR = -0.12 - armSwing - armLift - starS * 2.25;
  const aFL = 0.06 + starS * 0.22;
  const aFR = -0.06 - starS * 0.22;

  const stepL = bump(t, 29.6, 1.6) * 0.14;
  const stepR = bump(t, 30.4, 1.6) * 0.14;
  const liftL = bump(t, 35.2, 1.5);
  const liftR = bump(t, 38.6, 1.5);

  const tAL = 0.04 + stepL + liftL * 0.22 + starS * 0.09;
  const tAR = -0.04 - stepR - liftR * 0.22 - starS * 0.09;
  const kAL = -liftL * 0.62;
  const kAR = liftR * 0.62;

  const sp = clamp01((t - 49.6) / 2.3);
  const spinAng = 6.28318 * eio(sp);
  const cosS = Math.cos(spinAng);
  const spinSX = Math.abs(cosS) < 0.08 ? (cosS < 0 ? -0.08 : 0.08) : cosS;
  const backView = cosS < 0 && sp > 0 && sp < 1;

  let swayEff = sway;
  if (sp > 0 && sp < 1) swayEff += Math.sin(spinAng * 2) * 0.03;

  let hopY = 0;
  let sqx = 1;
  let sqy = 1;
  const h1 = (t - 54.6) / 0.85;
  if (h1 > 0 && h1 < 1) hopY = -110 * Math.sin(Math.PI * h1);
  const h2 = (t - 56.5) / 0.6;
  if (h2 > 0 && h2 < 1) hopY = -60 * Math.sin(Math.PI * h2);
  const q = ss(54.3, 54.6, t) * (1 - ss(54.6, 54.78, t));
  sqy -= 0.08 * q;
  sqx += 0.06 * q;
  const q2 = bump(t, 55.5, 0.18);
  sqy -= 0.07 * q2;
  sqx += 0.05 * q2;

  let pop = 1;
  let dollA = 1;
  if (cycle === 0) {
    dollA = clamp01(t / 0.5);
    pop = 0.85 + 0.15 * eob(clamp01(t / 0.9));
  }

  const ph = amb % 3.4;
  let lid = ph < 0.14 ? Math.sin((Math.PI * ph) / 0.14) : 0;
  lid = Math.max(lid, bump(t, 9.6, 0.22), bump(t, 10.05, 0.22), bump(t, 53.1, 0.2), bump(t, 57.2, 0.2));
  const smile = clamp01(
    0.35 +
      0.3 * bump(t, 9.5, 1.5) +
      0.25 * bump(t, 19.3, 1.5) +
      0.25 * bump(t, 29.4, 1.5) +
      0.3 * bump(t, 39.2, 1.5) +
      0.5 * ss(47.5, 49, t)
  );

  const cs = Math.cos(swayEff);
  const sn = Math.sin(swayEff);
  const bxEff = bx * sqx * pop * scale;
  const syEff = sy * sqy * pop * scale;

  const RW = (lx: number, ly: number) => {
    const x1 = lx * spinSX * bxEff;
    const y1 = ly * syEff;
    return {
      x: rootX + x1 * cs - y1 * sn,
      y: rootY + hopY * scale + x1 * sn + y1 * cs,
    };
  };

  // Ombros em (-88, -252) e (+88, -252) dentro da silhueta do tronco; quadris em (±48, +16)
  // l3 = 36 coloca a posição da mão exatamente no centro da palma
  const armL = chain(-88, -252, aUL, 150, aFL, 140, 0, 36);
  const armR = chain(88, -252, aUR, 150, aFR, 140, 0, 36);
  const legL = chain(-48, 16, tAL, 280, kAL, 270, 0, 0);
  const legR = chain(48, 16, tAR, 280, kAR, 270, 0, 0);

  return {
    sway: swayEff,
    bx: bxEff,
    sy: syEff,
    spinSX,
    backView,
    hopY,
    headTilt,
    aUL,
    aUR,
    aFL,
    aFR,
    tAL,
    tAR,
    kAL,
    kAR,
    lid: clamp01(lid),
    smile,
    dollA,
    starS,
    spinAng,
    spinP: sp,
    armL,
    armR,
    legL,
    legR,
    RW,
  };
}

export function drawFace(cx: CanvasRenderingContext2D, P: DollPose) {
  const hw = P.RW(0, -490);
  cx.save();
  cx.translate(hw.x, hw.y);
  cx.rotate(P.sway + P.headTilt);
  cx.scale(P.spinSX * P.bx, P.sy);
  cx.globalAlpha *= P.dollA;
  const lid = P.lid;
  const sm = P.smile;

  for (let s = -1; s <= 1; s += 2) {
    const ex = 56 * s;
    cx.strokeStyle = 'rgba(110,80,48,0.75)';
    cx.lineWidth = 4;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(ex - 17, -26 - sm * 4);
    cx.quadraticCurveTo(ex, -34 - sm * 6, ex + 17, -26 - sm * 4);
    cx.stroke();
    if (lid > 0.92) {
      cx.strokeStyle = PAL.navyD;
      cx.lineWidth = 4.6;
      cx.beginPath();
      cx.moveTo(ex - 15, 12);
      cx.quadraticCurveTo(ex, 20, ex + 15, 12);
      cx.stroke();
    } else {
      const eh = 19 * (1 - lid * 0.9);
      cx.fillStyle = PAL.navyD;
      cx.beginPath();
      cx.ellipse(ex, 10, 14.5, Math.max(2, eh), 0, 0, Math.PI * 2);
      cx.fill();
      cx.fillStyle = 'rgba(255,255,255,0.92)';
      cx.beginPath();
      cx.arc(ex - 4, 10 - eh * 0.35, 4.6, 0, Math.PI * 2);
      cx.fill();
      cx.beginPath();
      cx.arc(ex + 5, 10 + eh * 0.25, 2.2, 0, Math.PI * 2);
      cx.fill();
      cx.strokeStyle = PAL.navyD;
      cx.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        cx.beginPath();
        cx.moveTo(ex + 14 * s, 4);
        cx.lineTo(ex + 22 * s, 4 - 6 - k * 4);
        cx.stroke();
      }
      if (lid > 0.25) {
        cx.strokeStyle = 'rgba(201,161,124,0.9)';
        cx.lineWidth = 3;
        cx.beginPath();
        cx.moveTo(ex - 14, 10 - eh);
        cx.quadraticCurveTo(ex, 6 - eh, ex + 14, 10 - eh);
        cx.stroke();
      }
    }
    const cg = cx.createRadialGradient(88 * s, 52, 2, 88 * s, 52, 26);
    cg.addColorStop(0, `rgba(243,168,184,${0.55 + 0.3 * sm})`);
    cg.addColorStop(1, 'rgba(243,168,184,0)');
    cx.fillStyle = cg;
    cx.beginPath();
    cx.arc(88 * s, 52, 26, 0, Math.PI * 2);
    cx.fill();
  }
  cx.strokeStyle = 'rgba(201,161,124,0.95)';
  cx.lineWidth = 2.6;
  cx.beginPath();
  cx.arc(0, 32, 6, 0.3, 2.8);
  cx.stroke();
  cx.strokeStyle = 'rgba(255,255,255,0.6)';
  cx.lineWidth = 1.4;
  cx.beginPath();
  cx.arc(1.6, 33.6, 6, 0.3, 2.8);
  cx.stroke();

  if (sm > 0.82) {
    cx.fillStyle = '#B34A4A';
    cx.beginPath();
    cx.moveTo(-16, 62);
    cx.quadraticCurveTo(0, 62 + 26 * sm, 16, 62);
    cx.quadraticCurveTo(0, 70, -16, 62);
    cx.closePath();
    cx.fill();
    cx.fillStyle = 'rgba(255,253,247,0.95)';
    cx.beginPath();
    cx.moveTo(-11, 63);
    cx.quadraticCurveTo(0, 69, 11, 63);
    cx.quadraticCurveTo(0, 66, -11, 63);
    cx.closePath();
    cx.fill();
  } else {
    cx.strokeStyle = PAL.ink;
    cx.lineWidth = 4;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(-19, 62);
    cx.quadraticCurveTo(0, 62 + 6 + 18 * sm, 19, 62);
    cx.stroke();
  }
  cx.restore();
}

export interface DollVisibility {
  hairOn: boolean;
  topOn: boolean;
  botOn: boolean;
  shoeLOn: boolean;
  shoeROn: boolean;
  accOn: (k: AccKey) => boolean;
  wob: (s: SlotKey) => { r: number; s: number };
}

export function renderDollCharacter(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  P: DollPose,
  outfit: Outfit,
  vis: DollVisibility,
  t: number,
  amb: number
) {
  const drawLocal = (spr: Sprite, lx: number, ly: number, er = 0, esx = 1, esy = 1, a = 1) => {
    const p = P.RW(lx, ly);
    drawSpr(cx, spr, p.x, p.y, {
      r: P.sway + er,
      sx: P.spinSX * P.bx * esx,
      sy: P.sy * esy,
      a: a * P.dollA,
    });
  };

  const drawJoint = (lx: number, ly: number, disc: boolean) => {
    const p = P.RW(lx, ly);
    if (disc) {
      cx.save();
      cx.translate(p.x, p.y);
      cx.scale(P.spinSX * Math.abs(P.bx), P.sy);
      cx.globalAlpha *= P.dollA;
      cx.fillStyle = PAL.skin;
      cx.beginPath();
      cx.arc(0, 0, 16, 0, Math.PI * 2);
      cx.fill();
      cx.strokeStyle = 'rgba(201,161,124,0.55)';
      cx.lineWidth = 2;
      cx.stroke();
      cx.restore();
    }
    drawSpr(cx, SPR.brad, p.x, p.y, { sx: P.spinSX * Math.abs(P.bx), sy: P.sy, a: P.dollA });
  };

  const drawLimbAt = (spr: Sprite, pt: { x: number; y: number }, ang: number, side: number, a = 1) => {
    const p = P.RW(pt.x, pt.y);
    drawSpr(cx, spr, p.x, p.y, {
      r: P.sway + ang,
      sx: side * P.spinSX * P.bx,
      sy: P.sy,
      a: a * P.dollA,
    });
  };

  const hairIdx = outfit.hair;
  const topIdx = outfit.top;
  const botIdx = outfit.bottom;
  const shoeIdx = outfit.shoes;
  const hairR = Math.sin(amb * 1.1) * 0.015;
  const skirtR = Math.sin(amb * 1.3 + 1) * 0.02;
  const boaR = Math.sin(amb * 1.5) * 0.02;
  const fanWave = t > 46 ? Math.sin(amb * 3) * 0.12 : 0;

  if (vis.accOn('parasol')) {
    const pw = P.RW(-268, -600);
    drawSpr(cx, SPR.parasol, pw.x, pw.y, {
      r: P.sway - 0.18,
      sx: P.spinSX * P.bx,
      sy: P.sy,
      a: P.dollA,
    });
    const hw2 = P.RW(P.armL.h.x, P.armL.h.y);
    cx.save();
    cx.globalAlpha *= P.dollA;
    cx.strokeStyle = PAL.kraftD;
    cx.lineWidth = 9 * Math.abs(P.sy);
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(pw.x, pw.y);
    cx.lineTo(hw2.x, hw2.y);
    cx.stroke();
    cx.strokeStyle = 'rgba(255,255,255,0.4)';
    cx.lineWidth = 2.6 * Math.abs(P.sy);
    cx.beginPath();
    cx.moveTo(pw.x - 3 * P.sy, pw.y);
    cx.lineTo(hw2.x - 3 * P.sy, hw2.y);
    cx.stroke();
    cx.restore();
  }

  if (vis.hairOn && !P.backView) {
    const w0 = vis.wob('hair');
    drawLocal(hairIdx === 0 ? SPR.hairBack0 : SPR.hairBack1, 0, -490, hairR + w0.r, w0.s, w0.s);
  }

  // Pernas e joelhos + Sapatos encaixados perfeitamente no tornozelo
  drawLimbAt(SPR.legU, P.legL.s, P.tAL, -1);
  drawLimbAt(SPR.legU, P.legR.s, P.tAR, 1);
  drawLimbAt(SPR.legL, P.legL.e, P.tAL + P.kAL, -1);
  drawLimbAt(SPR.legL, P.legR.e, P.tAR + P.kAR, 1);
  drawJoint(-48, 16, true);
  drawJoint(48, 16, true);
  drawJoint(P.legL.e.x, P.legL.e.y, true);
  drawJoint(P.legR.e.x, P.legR.e.y, true);

  const shoeSprite = [SPR.shoe0, SPR.shoe1, SPR.shoe2, SPR.shoe3][shoeIdx];
  if (vis.shoeLOn) {
    const wl = vis.wob('shoeL');
    drawLimbAt(shoeSprite, P.legL.w, P.tAL + P.kAL + wl.r, -1);
  }
  if (vis.shoeROn) {
    const wr = vis.wob('shoeR');
    drawLimbAt(shoeSprite, P.legR.w, P.tAR + P.kAR + wr.r, 1);
  }

  // Braços superiores saem de trás do tronco (encaixe firme no ombro)
  drawLimbAt(SPR.armU, P.armL.s, P.aUL, -1);
  drawLimbAt(SPR.armU, P.armR.s, P.aUR, 1);
  if (vis.topOn && topIdx === 3) {
    drawLimbAt(SPR.top3SleeveU, P.armL.s, P.aUL, -1);
    drawLimbAt(SPR.top3SleeveU, P.armR.s, P.aUR, 1);
  }

  drawLocal(SPR.torso, 0, -320);
  drawLocal(SPR.undTop, 0, -268);
  drawLocal(SPR.undBot, 0, -70);

  if (vis.botOn) {
    const wb = vis.wob('bottom');
    const botSprite = [SPR.bot0, SPR.bot1, SPR.bot2, SPR.bot3][botIdx];
    drawLocal(botSprite, 0, -84, skirtR + wb.r, wb.s, wb.s);
  }

  if (vis.topOn) {
    const wt = vis.wob('top');
    const topSprite = [SPR.top0, SPR.top1, SPR.top2, SPR.top3][topIdx];
    drawLocal(topSprite, 0, -292, wt.r, wt.s, wt.s);
  }

  // Antebraços + mãos na frente da roupa
  drawLimbAt(SPR.armL, P.armL.e, P.aUL + P.aFL, -1);
  drawLimbAt(SPR.armL, P.armR.e, P.aUR + P.aFR, 1);

  if (vis.topOn) {
    if (topIdx === 2) {
      drawLimbAt(SPR.top2Sleeve, P.armL.s, P.aUL, -1);
      drawLimbAt(SPR.top2Sleeve, P.armR.s, P.aUR, 1);
    }
    if (topIdx === 3) {
      drawLimbAt(SPR.top3SleeveL, P.armL.e, P.aUL + P.aFL, -1);
      drawLimbAt(SPR.top3SleeveL, P.armR.e, P.aUR + P.aFR, 1);
    }
  }

  drawJoint(-88, -252, false);
  drawJoint(88, -252, false);

  if (vis.accOn('gloves') && !P.backView) {
    const wg = vis.wob('gloves');
    drawLimbAt(SPR.gloves, P.armL.e, P.aUL + P.aFL + wg.r, -1);
    drawLimbAt(SPR.gloves, P.armR.e, P.aUR + P.aFR + wg.r, 1);
  }

  drawJoint(P.armL.e.x, P.armL.e.y, false);
  drawJoint(P.armR.e.x, P.armR.e.y, false);

  if (vis.accOn('necklace') && !P.backView) {
    cx.save();
    cx.globalAlpha *= P.dollA * 0.5;
    const dots = [
      [0, -236],
      [-22, -224],
      [22, -224],
      [-36, -206],
      [0, -208],
      [36, -206],
    ];
    for (const d of dots) {
      const dp = P.RW(d[0], d[1]);
      const gg = cx.createRadialGradient(dp.x, dp.y, 1, dp.x, dp.y, 9);
      gg.addColorStop(0, 'rgba(227,179,76,0.5)');
      gg.addColorStop(1, 'rgba(227,179,76,0)');
      cx.fillStyle = gg;
      cx.beginPath();
      cx.arc(dp.x, dp.y, 9, 0, Math.PI * 2);
      cx.fill();
    }
    cx.restore();
    const wn = vis.wob('necklace');
    drawLocal(SPR.necklace, 0, -318, wn.r, wn.s, wn.s);
  }

  if (vis.accOn('boa')) {
    const wbo = vis.wob('boa');
    drawLocal(SPR.boa, 0, -296, boaR + wbo.r, wbo.s, wbo.s);
  }

  drawLocal(SPR.head, 0, -490, P.headTilt);
  if (!P.backView) drawFace(cx, P);

  if (P.backView) {
    drawLocal(hairIdx === 0 ? SPR.hairBack0 : SPR.hairBack1, 0, -490, hairR);
    if (vis.hairOn && hairIdx === 1) drawLocal(SPR.hairBun, 0, -700, hairR);
  } else if (vis.hairOn) {
    const wf = vis.wob('hair');
    drawLocal(hairIdx === 0 ? SPR.hairFront0 : SPR.hairFront1, 0, -490, hairR + wf.r, wf.s, wf.s);
    if (hairIdx === 1) drawLocal(SPR.hairBun, 0, -700, hairR + wf.r, wf.s, wf.s);
  }

  if (vis.accOn('hat')) {
    const wh = vis.wob('hat');
    drawLocal(SPR.hat, 0, -618, -0.08 + wh.r, wh.s, wh.s);
  }
  if (vis.accOn('glasses') && !P.backView) {
    const wgl = vis.wob('glasses');
    drawLocal(SPR.glasses, 0, -490, P.headTilt + wgl.r, wgl.s, wgl.s);
  }
  if (vis.accOn('fan')) {
    const wfa = vis.wob('fan');
    drawLimbAt(SPR.fan, P.armR.h, -0.55 + fanWave + (P.aUR + P.aFR) * 0.3 + wfa.r, 1);
  }
  if (vis.accOn('parasol')) {
    const hwp = P.RW(P.armL.h.x, P.armL.h.y);
    cx.save();
    cx.globalAlpha *= P.dollA;
    cx.strokeStyle = PAL.kraftD;
    cx.lineWidth = 8 * Math.abs(P.sy);
    cx.lineCap = 'round';
    cx.beginPath();
    cx.arc(hwp.x, hwp.y + 12 * P.sy, 11 * P.sy, Math.PI * 0.2, Math.PI * 1.1);
    cx.stroke();
    cx.restore();
  }
}

export function cloneOutfit(o: Outfit): Outfit {
  return {
    hair: o.hair,
    top: o.top,
    bottom: o.bottom,
    shoes: o.shoes,
    acc: { ...o.acc },
  };
}

export function randOutfit(rnd: () => number): Outfit {
  const o: Outfit = {
    hair: Math.floor(rnd() * 2),
    top: Math.floor(rnd() * 4),
    bottom: Math.floor(rnd() * 4),
    shoes: Math.floor(rnd() * 4),
    acc: {
      hat: rnd() < 0.6,
      necklace: rnd() < 0.6,
      boa: rnd() < 0.45,
      gloves: rnd() < 0.5,
      fan: rnd() < 0.35,
      glasses: rnd() < 0.3,
      parasol: rnd() < 0.25,
    },
  };
  let n = 0;
  for (const k of ACC_KEYS) if (o.acc[k]) n++;
  if (n < 2) {
    o.acc.hat = true;
    o.acc.necklace = true;
  }
  return o;
}

export function slotEnabled(slot: SlotKey, o: Outfit): boolean {
  if (slot === 'hair' || slot === 'top' || slot === 'bottom' || slot === 'shoeL' || slot === 'shoeR') {
    return true;
  }
  return !!o.acc[slot];
}

export function slotIdx(slot: SlotKey, o: Outfit): number {
  if (slot === 'hair') return o.hair;
  if (slot === 'top') return o.top;
  if (slot === 'bottom') return o.bottom;
  if (slot === 'shoeL' || slot === 'shoeR') return o.shoes;
  return 0;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  col: string;
  shape: string;
  life: number;
  ttl: number;
  g: number;
  fl: number;
}
export interface Ring {
  x: number;
  y: number;
  life: number;
  ttl: number;
}
export interface Spark {
  x: number;
  y: number;
  life: number;
  ttl: number;
  rot: number;
  size: number;
}

export interface DustBit {
  x: number;
  y: number;
  sp: number;
  ph: number;
  r: number;
}

export function createDust(cw: number, ch: number): DustBit[] {
  const r = mulberry(4242);
  const a: DustBit[] = [];
  for (let i = 0; i < 26; i++) {
    a.push({ x: r() * cw, y: r() * ch, sp: 0.4 + r() * 0.8, ph: r() * 6.28, r: 1.6 + r() * 2.6 });
  }
  return a;
}

export function drawParticlesAndFx(
  cx: CanvasRenderingContext2D,
  particles: Particle[],
  rings: Ring[],
  sparks: Spark[]
) {
  for (const p of particles) {
    const a = 1 - ss(p.ttl * 0.65, p.ttl, p.life);
    if (a <= 0) continue;
    cx.save();
    cx.translate(p.x, p.y);
    cx.rotate(p.rot);
    cx.globalAlpha = a;
    cx.fillStyle = p.col;
    if (p.shape === 'rect') {
      cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cx.fillStyle = 'rgba(255,255,255,0.3)';
      cx.fillRect(-p.w / 2, -p.h / 2, p.w / 2, p.h);
    } else if (p.shape === 'tri') {
      cx.beginPath();
      cx.moveTo(-p.w / 2, p.h / 2);
      cx.lineTo(p.w / 2, p.h / 2);
      cx.lineTo(0, -p.h / 2);
      cx.closePath();
      cx.fill();
    } else if (p.shape === 'heart') {
      cx.fill(heartP(0, 0, p.w * 0.6));
    } else if (p.shape === 'star') {
      cx.fill(starP(0, 0, p.w * 0.6, p.w * 0.26, 5, -Math.PI / 2));
    } else if (p.shape === 'flower') {
      cx.fill(flowerP(0, 0, p.w * 0.55));
      cx.fillStyle = PAL.gold;
      cx.beginPath();
      cx.arc(0, 0, p.w * 0.16, 0, Math.PI * 2);
      cx.fill();
    } else if (p.shape === 'bird') {
      cx.beginPath();
      cx.moveTo(-p.w * 0.6, 4);
      cx.lineTo(p.w * 0.4, -3);
      cx.lineTo(p.w * 0.62, -10);
      cx.lineTo(p.w * 0.5, 1);
      cx.lineTo(2, 9);
      cx.closePath();
      cx.fill();
      cx.beginPath();
      cx.moveTo(-2, -1);
      cx.lineTo(5, -p.h * 0.9);
      cx.lineTo(12, -2);
      cx.closePath();
      cx.fill();
    }
    cx.restore();
  }
  for (const r of rings) {
    const pr = r.life / r.ttl;
    cx.save();
    cx.globalAlpha = (1 - pr) * 0.9;
    cx.strokeStyle = PAL.gold;
    cx.lineWidth = 5 * (1 - pr) + 1;
    cx.beginPath();
    cx.arc(r.x, r.y, lerp(20, 120, eoc(pr)), 0, Math.PI * 2);
    cx.stroke();
    cx.globalAlpha = (1 - pr) * 0.4;
    cx.strokeStyle = '#FFF6DC';
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(r.x, r.y, lerp(14, 96, eoc(pr)), 0, Math.PI * 2);
    cx.stroke();
    cx.restore();
  }
  for (const s of sparks) {
    const ps = s.life / s.ttl;
    cx.save();
    cx.translate(s.x, s.y);
    cx.rotate(s.rot + ps * 1.5);
    cx.globalAlpha = Math.sin(Math.PI * clamp01(ps));
    const sz = s.size * (0.6 + 0.6 * eob(clamp01(ps * 2)));
    cx.fillStyle = PAL.gold;
    cx.fill(starP(0, 0, sz, sz * 0.36, 4, -Math.PI / 2));
    cx.fillStyle = '#FFF9E8';
    cx.beginPath();
    cx.arc(0, 0, sz * 0.2, 0, Math.PI * 2);
    cx.fill();
    cx.restore();
  }
}

export function drawRaysAndDust(
  cx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  amb: number,
  dust: DustBit[]
) {
  cx.save();
  const rg = cx.createRadialGradient(cw * 0.28, 120, 40, cw * 0.28, 120, 620);
  rg.addColorStop(0, 'rgba(255,250,235,0.16)');
  rg.addColorStop(1, 'rgba(255,250,235,0)');
  cx.fillStyle = rg;
  cx.fillRect(0, 0, cw, ch * 0.55);
  cx.translate(cw * 0.14, -60);
  cx.rotate(0.52 + Math.sin(amb * 0.25) * 0.02);
  const bg = cx.createLinearGradient(0, 0, 0, 1500);
  bg.addColorStop(0, 'rgba(255,250,235,0.12)');
  bg.addColorStop(1, 'rgba(255,250,235,0)');
  cx.fillStyle = bg;
  cx.fillRect(-70, 0, 150, 1500);
  cx.globalAlpha = 0.6;
  cx.fillRect(130, 0, 90, 1400);
  cx.restore();

  cx.save();
  for (let i = 0; i < dust.length; i++) {
    const d = dust[i];
    const x = (d.x + Math.sin(amb * d.sp + d.ph) * 46 + cw) % cw;
    const y = (d.y + amb * 10 * d.sp) % ch;
    cx.globalAlpha = 0.07 + 0.05 * Math.sin(amb + d.ph);
    cx.fillStyle = i % 3 ? '#FFF6DC' : '#E8C878';
    cx.beginPath();
    cx.arc(x, y, d.r, 0, Math.PI * 2);
    cx.fill();
  }
  cx.restore();
}

export function drawFinaleBanner(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  t: number,
  cw: number,
  ch: number,
  scale: number
) {
  if (t < 52.2) return;
  const bp = ss(52.3, 53.1, t);
  const by = lerp(-240, scale < 0.8 ? 115 : 140, eob(bp));
  const sc = scale < 0.8 ? 0.78 : 1;

  cx.save();
  cx.translate(cw / 2, by);
  cx.scale(sc, sc);
  drawSpr(cx, SPR.banner, 0, 0, { a: bp });
  const x1 = -(SPR.letters1.length * 60) / 2 + 30;
  for (let i = 0; i < SPR.letters1.length; i++) {
    const lp = clamp01((t - 52.55 - i * 0.05) / 0.35);
    if (lp <= 0) continue;
    const s = eob(lp);
    drawSpr(cx, SPR.letters1[i], x1 + i * 60, -42, { r: i % 2 ? 0.06 : -0.06, sx: s, sy: s, a: lp });
  }
  const x2 = -(SPR.letters2.length * 90) / 2 + 45;
  for (let i = 0; i < SPR.letters2.length; i++) {
    const lp = clamp01((t - 52.95 - i * 0.06) / 0.35);
    if (lp <= 0) continue;
    const s = eob(lp);
    drawSpr(cx, SPR.letters2[i], x2 + i * 90, 46, { r: i % 2 ? -0.05 : 0.05, sx: s, sy: s, a: lp });
  }
  cx.restore();

  const corners: [number, number, number][] = [
    [56, 56, 0],
    [cw - 56, 56, Math.PI / 2],
    [cw - 56, ch - 56, Math.PI],
    [56, ch - 56, Math.PI * 1.5],
  ];
  for (let i = 0; i < 4; i++) {
    const op = ss(53.5 + i * 0.12, 54 + i * 0.12, t);
    if (op <= 0) continue;
    drawSpr(cx, SPR.ornament, corners[i][0], corners[i][1], {
      r: corners[i][2],
      sx: eob(op) * sc,
      sy: eob(op) * sc,
      a: op,
    });
  }
}

export function drawHairSelectionCards(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  t: number,
  amb: number,
  hairChoice: number,
  layout: LayoutMode
) {
  const cp = clamp01((t - 5.2) / 0.45);
  const out = 1 - ss(6.35, 6.65, t);
  if (cp <= 0 || out <= 0) return;
  const s = eob(cp) * out;
  const isWide = layout === 'youtube16x9';
  const xs = isWide ? [460, 1460] : [300, 780];
  const baseY = isWide ? 390 : 330;
  const cardScale = isWide ? 0.88 : 0.95;

  for (let i = 0; i < 2; i++) {
    const x = xs[i];
    const y = baseY + Math.sin(amb * 1.4 + i * 2) * 8;
    drawSpr(cx, SPR.card, x, y, {
      r: i ? 0.05 : -0.05,
      sx: s * cardScale,
      sy: s * cardScale,
      a: Math.min(1, cp * 2) * out,
    });
    const ms = 0.24 * s * cardScale;
    drawSpr(cx, i === 0 ? SPR.hairBack0 : SPR.hairBack1, x, y + 18 * s, { sx: ms, sy: ms, a: out });
    drawSpr(cx, i === 0 ? SPR.hairFront0 : SPR.hairFront1, x, y + 18 * s, { sx: ms, sy: ms, a: out });
    if (i === 1) drawSpr(cx, SPR.hairBun, x, y + 18 * s - 210 * ms, { sx: ms, sy: ms, a: out });
    if (i === hairChoice && t > 5.9) {
      cx.save();
      cx.globalAlpha = ss(5.9, 6.15, t) * out;
      cx.strokeStyle = PAL.gold;
      cx.lineWidth = 6;
      cx.stroke(rr(x - 118 * s * cardScale, y - 152 * s * cardScale, 236 * s * cardScale, 304 * s * cardScale, 16));
      cx.restore();
    }
  }
}

export function drawStageLeftRightWidgets(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  outfit: Outfit,
  t: number
) {
  // Painel visual lateral exclusivo do modo YouTube Kids 16:9 (1920x1080)
  // Mostra as peças já recortadas como mini-cartões de papel na mesa esquerda/direita
  const cards: { x: number; y: number; spr: Sprite; label: string; active: boolean }[] = [
    {
      x: 1700,
      y: 420,
      spr: [SPR.top0, SPR.top1, SPR.top2, SPR.top3][outfit.top],
      label: 'Blusa',
      active: t >= WIN.top[1],
    },
    {
      x: 1700,
      y: 660,
      spr: [SPR.bot0, SPR.bot1, SPR.bot2, SPR.bot3][outfit.bottom],
      label: 'Saia / Calça',
      active: t >= WIN.bottom[1],
    },
    {
      x: 240,
      y: 590,
      spr: [SPR.shoe0, SPR.shoe1, SPR.shoe2, SPR.shoe3][outfit.shoes],
      label: 'Sapatos',
      active: t >= WIN.shoeL[1],
    },
  ];
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    cx.save();
    cx.globalAlpha = c.active ? 0.96 : 0.72;
    drawSpr(cx, SPR.card, c.x, c.y, { r: i % 2 ? 0.05 : -0.05, sx: 0.65, sy: 0.65 });
    const sc = Math.min(96 / c.spr.w, 108 / c.spr.h);
    cx.translate(c.x, c.y - 6);
    cx.scale(sc, sc);
    cx.drawImage(c.spr.c, -c.spr.ax - c.spr.pad, -c.spr.ay - c.spr.pad);
    cx.restore();
    if (c.active) {
      cx.save();
      cx.fillStyle = '#5FA383';
      cx.beginPath();
      cx.arc(c.x + 52, c.y - 72, 16, 0, Math.PI * 2);
      cx.fill();
      cx.strokeStyle = '#FFFDF7';
      cx.lineWidth = 3;
      cx.stroke();
      cx.fillStyle = '#FFFDF7';
      cx.font = '800 18px Nunito, sans-serif';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText('✓', c.x + 52, c.y - 71);
      cx.restore();
    }
  }
}

export function drawEntering(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  slot: SlotKey,
  idx: number,
  p: number,
  tgt: { p: { x: number; y: number }; r: number; m: number },
  scale: number,
  layout: LayoutMode
) {
  const e = eio(p);
  const f = FROM[slot];
  // Adapta pontos de origem fora da tela para 1920x1080 ou 1080x1920
  const fx = layout === 'youtube16x9' ? (f.x / 1080) * 1920 : f.x;
  const fy = layout === 'youtube16x9' ? (f.y / 1920) * 1080 : f.y;
  const cxp = (fx + tgt.p.x) / 2 - 90 * scale;
  const cyp = (fy + tgt.p.y) / 2 - 140 * scale;
  const x = (1 - e) * (1 - e) * fx + 2 * (1 - e) * e * cxp + e * e * tgt.p.x;
  const y = (1 - e) * (1 - e) * fy + 2 * (1 - e) * e * cyp + e * e * tgt.p.y;
  const rot = lerp(f.r, tgt.r, e) + Math.sin(p * 6.28) * 0.06 * (1 - p);
  const u = clamp01((p - 0.15) / 0.6);
  const sy = (0.14 + 0.86 * eob(u)) * scale;
  const sx = (0.8 + 0.2 * e) * scale;
  const a = clamp01(p * 5);
  if (p < 0.32) drawSpr(cx, SPR.packet, x, y, { r: rot, sx: scale, sy: scale, a: (1 - p / 0.32) * a });
  const pa = a * clamp01((p - 0.12) / 0.25);
  if (pa > 0) drawPieceGroup(cx, SPR, slot, idx, x, y, rot, sx * tgt.m, sy, pa);
}

export function drawExiting(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  slot: SlotKey,
  idx: number,
  p: number,
  tgt: { p: { x: number; y: number }; r: number; m: number },
  scale: number,
  layout: LayoutMode
) {
  const e = eic(p);
  const f = FROM[slot];
  const fx = layout === 'youtube16x9' ? (f.x / 1080) * 1920 : f.x;
  const fy = layout === 'youtube16x9' ? (f.y / 1920) * 1080 : f.y;
  const x = lerp(tgt.p.x, fx, e);
  const y = lerp(tgt.p.y, fy, e);
  const rot = lerp(tgt.r, f.r, e);
  const sy = (1 - 0.85 * e) * scale;
  const a = 1 - ss(0.55, 1, p);
  if (a > 0) drawPieceGroup(cx, SPR, slot, idx, x, y, rot, tgt.m * scale, sy, a);
}

export function drawPieceGroup(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  slot: SlotKey,
  idx: number,
  x: number,
  y: number,
  r: number,
  sx: number,
  sy: number,
  a: number
) {
  if (slot === 'hair') {
    drawSpr(cx, idx === 0 ? SPR.hairBack0 : SPR.hairBack1, x, y, { r, sx, sy, a });
    drawSpr(cx, idx === 0 ? SPR.hairFront0 : SPR.hairFront1, x, y, { r, sx, sy, a });
    if (idx === 1) drawSpr(cx, SPR.hairBun, x, y - 210 * sy, { r, sx, sy, a });
    return;
  }
  const map: Record<string, Sprite> = {
    top: [SPR.top0, SPR.top1, SPR.top2, SPR.top3][idx],
    bottom: [SPR.bot0, SPR.bot1, SPR.bot2, SPR.bot3][idx],
    shoeL: [SPR.shoe0, SPR.shoe1, SPR.shoe2, SPR.shoe3][idx],
    shoeR: [SPR.shoe0, SPR.shoe1, SPR.shoe2, SPR.shoe3][idx],
    hat: SPR.hat,
    necklace: SPR.necklace,
    boa: SPR.boa,
    gloves: SPR.gloves,
    fan: SPR.fan,
    glasses: SPR.glasses,
    parasol: SPR.parasol,
  };
  const s = map[slot];
  if (s) drawSpr(cx, s, x, y, { r, sx, sy, a });
}

export function targetOf(P: DollPose, slot: SlotKey): { p: { x: number; y: number }; r: number; m: number } {
  if (slot === 'hair') return { p: P.RW(0, -490), r: P.sway, m: 1 };
  if (slot === 'top') return { p: P.RW(0, -292), r: P.sway, m: 1 };
  if (slot === 'bottom') return { p: P.RW(0, -84), r: P.sway, m: 1 };
  if (slot === 'shoeL') return { p: P.RW(P.legL.w.x, P.legL.w.y), r: P.sway + P.tAL + P.kAL, m: -1 };
  if (slot === 'shoeR') return { p: P.RW(P.legR.w.x, P.legR.w.y), r: P.sway + P.tAR + P.kAR, m: 1 };
  if (slot === 'hat') return { p: P.RW(0, -618), r: P.sway - 0.08, m: 1 };
  if (slot === 'necklace') return { p: P.RW(0, -318), r: P.sway, m: 1 };
  if (slot === 'boa') return { p: P.RW(0, -296), r: P.sway, m: 1 };
  if (slot === 'gloves') return { p: P.RW(P.armR.e.x, P.armR.e.y), r: P.sway + P.aUR + P.aFR, m: 1 };
  if (slot === 'fan') return { p: P.RW(P.armR.h.x, P.armR.h.y), r: P.sway - 0.55 + (P.aUR + P.aFR) * 0.3, m: 1 };
  if (slot === 'glasses') return { p: P.RW(0, -490), r: P.sway + P.headTilt, m: 1 };
  return { p: P.RW(-268, -600), r: P.sway - 0.18, m: 1 };
}
