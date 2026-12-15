import { ACC_KEYS, SKIN_TONES } from './collections';
import {
  PAL,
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
import type { SpriteBank } from './wardrobeSprites';
import type {
  AccKey,
  AnimConfig,
  DollBaseId,
  EntryAnimStyle,
  ExpressionId,
  LayoutMode,
  Outfit,
  PaperPatternId,
  PetId,
  SlotKey,
  Sprite,
  StageDef,
} from './types';

export { ACC_KEYS };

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
  necklace: [42.0, 43.2],
  boa: [43.3, 44.3],
  gloves: [44.4, 45.3],
  fan: [45.4, 46.1],
  glasses: [45.8, 46.5],
  parasol: [46.2, 47.0],
  crown: [40.4, 41.8],
  wings: [41.5, 42.9],
  wand: [45.2, 46.2],
  backpack: [41.6, 42.8],
  kitty: [46.3, 47.4],
  earHeadband: [40.6, 41.8],
  giantBow: [40.8, 42.0],
  scarf: [42.6, 43.8],
  heartBag: [44.5, 45.6],
  starGlasses: [45.7, 46.6],
  mic: [45.9, 46.9],
  bouquet: [46.0, 47.0],
  umbrella: [46.1, 47.1],
  carnivalMask: [45.6, 46.5],
  heroCape: [41.2, 42.6],
  flowerCrown: [40.7, 41.9],
  mermaidStar: [41.0, 42.1],
  balloon: [46.6, 47.7],
  angelWings: [41.4, 42.8],
  batWings: [41.4, 42.8],
  lightstick: [45.8, 46.8],
  micGlow: [45.9, 46.9],
  mermaidTail: [43.4, 44.6],
  knightSword: [45.3, 46.3],
  knightShield: [45.5, 46.5],
  spaceHelmet: [40.5, 41.9],
  sakuraFan: [45.4, 46.2],
  paperLantern: [46.1, 47.1],
  beadsCollar: [42.1, 43.3],
  strawHat: [40.4, 41.8],
  galaxyCrown: [40.5, 41.8],
  neonGlasses: [45.7, 46.6],
  angelHalo: [40.6, 41.8],
  kpopEars: [40.7, 41.9],
  pandeiro: [46.0, 47.0],
  jetpack: [41.5, 42.8],
  catTail: [43.5, 44.5],
  dragonTail: [43.5, 44.5],
  wizardBook: [45.6, 46.6],
  origamiCrane: [42.4, 43.5],
  newspaperBow: [40.9, 42.1],
  capyOrange: [40.6, 41.8],
};

const BASE_FROM: Record<string, { x: number; y: number; r: number }> = {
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

export function fromPoint(slot: SlotKey) {
  return BASE_FROM[slot] ?? { x: slot.length % 2 ? -200 : 1280, y: 520, r: slot.length % 2 ? -0.45 : 0.45 };
}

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
  scale = 1,
  animCfg?: AnimConfig,
  bgIdx = 0,
  reactionTimes?: { hair?: number; bottom?: number }
): DollPose {
  const style = animCfg?.idleStyle ?? 'breeze';
  const isSpace = bgIdx === 9 || bgIdx === 18 || style === 'float' || style === 'meditate';
  const isTwirl = style === 'twirl';
  const isHeartIdle = style === 'heart' || style === 'kpop';

  const sway = Math.sin(amb * 0.9) * 0.02 + Math.sin(amb * 0.53 + 1.3) * 0.008;
  const bx = 1 + Math.sin(amb * 1.6) * 0.004;
  const sy = 1 + Math.sin(amb * 1.6) * 0.006;

  // Reação ao cabelo novo (sacudida alegre da cabeça)
  let hairReact = 0;
  if (animCfg?.pieceReactions !== false) {
    const hairAutoTau = t - WIN.hair[1];
    if (hairAutoTau > 0 && hairAutoTau < 1.8) {
      hairReact += Math.sin(hairAutoTau * 16) * 0.16 * Math.exp(-2.2 * hairAutoTau);
    }
    if (reactionTimes?.hair !== undefined) {
      const rt = amb - reactionTimes.hair;
      if (rt > 0 && rt < 1.6) hairReact += Math.sin(rt * 17) * 0.18 * Math.exp(-2.4 * rt);
    }
  }

  let headTilt =
    Math.sin(amb * 0.7 + 1) * 0.035 + bump(t, 9.4, 1.2) * 0.1 - bump(t, 41.9, 1) * 0.06 + hairReact;
  const armSwing = Math.sin(amb * 1.1) * 0.03;
  const armLift = bump(t, 19, 2.6) * 0.72;
  const starS = ss(48, 49.3, t);

  let aUL = 0.12 + armSwing + armLift + starS * 2.25;
  let aUR = -0.12 - armSwing - armLift - starS * 2.25;
  let aFL = 0.06 + starS * 0.22;
  let aFR = -0.06 - starS * 0.22;

  const stepL = bump(t, 29.6, 1.6) * 0.14;
  const stepR = bump(t, 30.4, 1.6) * 0.14;
  const liftL = bump(t, 35.2, 1.5);
  const liftR = bump(t, 38.6, 1.5);

  let tAL = 0.04 + stepL + liftL * 0.22 + starS * 0.09;
  let tAR = -0.04 - stepR - liftR * 0.22 - starS * 0.09;
  let kAL = -liftL * 0.62;
  let kAR = liftR * 0.62;

  if (starS < 0.25) {
    if (isHeartIdle) {
      const heartPulse = 0.7 + 0.3 * Math.sin(amb * 2.2);
      aUL = lerp(aUL, 2.25, heartPulse);
      aUR = lerp(aUR, -2.25, heartPulse);
      aFL = lerp(aFL, 1.38, heartPulse);
      aFR = lerp(aFR, -1.38, heartPulse);
    } else if (style === 'victory' || style === 'wave') {
      aUR = -1.9 + Math.sin(amb * 4.5) * 0.25;
      aFR = -0.35 + Math.sin(amb * 5.2) * 0.2;
      headTilt += 0.08;
    } else if (style === 'hero' || style === 'runwayPose') {
      aUL = 0.72;
      aUR = -0.72;
      aFL = -1.2;
      aFR = 1.2;
      tAL += 0.08;
      tAR -= 0.1;
    } else if (style === 'ballet') {
      aUL = 2.4 + Math.sin(amb * 1.4) * 0.1;
      aUR = -2.4 - Math.sin(amb * 1.4) * 0.1;
      aFL = 0.65;
      aFR = -0.65;
      tAR -= 0.28;
      kAR = 0.65;
    } else if (style === 'rockstar') {
      aUR = -2.25 + Math.sin(amb * 6) * 0.16;
      aFR = -0.5;
      aUL = 0.55;
      aFL = -0.9;
      headTilt += Math.sin(amb * 5) * 0.09;
    } else if (style === 'curtsy') {
      aUL = 0.52;
      aUR = -0.52;
      tAL += 0.12;
      kAL = -0.24;
      headTilt += 0.11;
    } else if (style === 'hug') {
      aUL = 0.85;
      aUR = -0.85;
      aFL = -1.45;
      aFR = 1.45;
    } else if (style === 'cheer') {
      aUL = 2.4 + Math.sin(amb * 6) * 0.28;
      aUR = -2.4 - Math.sin(amb * 6) * 0.28;
    } else if (style === 'meditate') {
      aUL = 0.72;
      aUR = -0.72;
      aFL = -1.25;
      aFR = 1.25;
      tAL = 0.45;
      tAR = -0.45;
      kAL = -1.35;
      kAR = 1.35;
    } else if (isSpace) {
      aUL += 0.34 + Math.sin(amb * 1.3) * 0.12;
      aUR -= 0.34 + Math.sin(amb * 1.3) * 0.12;
    }
  }

  const sp = clamp01((t - 49.6) / 2.3);
  let spinAng = 6.28318 * eio(sp);

  // Twirl idle periodic gentle spin or bottom piece reaction
  if (isTwirl && (sp <= 0 || sp >= 1)) {
    const cyc = amb % 6.5;
    if (cyc < 1.8) {
      spinAng = 6.28318 * eio(cyc / 1.8);
    }
  }
  if (animCfg?.pieceReactions !== false && reactionTimes?.bottom !== undefined) {
    const bt = amb - reactionTimes.bottom;
    if (bt > 0 && bt < 1.3) spinAng = 6.28318 * eio(bt / 1.3);
  }

  const cosS = Math.cos(spinAng);
  const spinSX = Math.abs(cosS) < 0.08 ? (cosS < 0 ? -0.08 : 0.08) : cosS;
  const backView = cosS < 0 && spinAng > 0.01 && spinAng < 6.27;

  let swayEff = sway;
  if (spinAng > 0.01 && spinAng < 6.27) swayEff += Math.sin(spinAng * 2) * 0.03;

  let hopY = isSpace
    ? -38 + Math.sin(amb * 1.45) * 24
    : style === 'jump'
      ? -Math.abs(Math.sin(amb * 3.8)) * 75
      : 0;
  let sqx = 1;
  let sqy = 1;
  const h1 = (t - 54.6) / 0.85;
  if (h1 > 0 && h1 < 1) hopY += -110 * Math.sin(Math.PI * h1);
  const h2 = (t - 56.5) / 0.6;
  if (h2 > 0 && h2 < 1) hopY += -60 * Math.sin(Math.PI * h2);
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

export function drawDollBaseEars(
  cx: CanvasRenderingContext2D,
  P: DollPose,
  dollBase: DollBaseId = 'classic',
  skinTone = 1
) {
  if (dollBase === 'classic' || dollBase === 'porcelain' || dollBase === 'angel' || dollBase === 'starChild') {
    return;
  }
  const hw = P.RW(0, -490);
  const tone = SKIN_TONES[clamp(skinTone, 0, SKIN_TONES.length - 1)];
  cx.save();
  cx.translate(hw.x, hw.y);
  cx.rotate(P.sway + P.headTilt);
  cx.scale(P.spinSX * P.bx, P.sy);
  cx.globalAlpha *= P.dollA;
  cx.lineJoin = 'round';

  for (const s of [-1, 1]) {
    if (dollBase === 'kitty' || dollBase === 'fox') {
      const p = new Path2D();
      p.moveTo(s * 62, -96);
      p.lineTo(s * 124, -186);
      p.lineTo(s * 138, -56);
      p.closePath();
      cx.fillStyle = dollBase === 'fox' ? '#F77F00' : '#FFFDF7';
      cx.fill(p);
      cx.strokeStyle = PAL.ink;
      cx.lineWidth = 4;
      cx.stroke(p);
      const inner = new Path2D();
      inner.moveTo(s * 76, -98);
      inner.lineTo(s * 114, -158);
      inner.lineTo(s * 122, -74);
      inner.closePath();
      cx.fillStyle = dollBase === 'fox' ? '#FFFDF7' : '#FFAFCC';
      cx.fill(inner);
    } else if (dollBase === 'bunny') {
      cx.fillStyle = '#FFF0F6';
      cx.strokeStyle = PAL.ink;
      cx.lineWidth = 4;
      cx.beginPath();
      cx.ellipse(s * 54, -196, 26, 86, s * 0.14, 0, Math.PI * 2);
      cx.fill();
      cx.stroke();
      cx.fillStyle = '#FFAFCC';
      cx.beginPath();
      cx.ellipse(s * 54, -196, 13, 62, s * 0.14, 0, Math.PI * 2);
      cx.fill();
    } else if (dollBase === 'bear' || dollBase === 'panda' || dollBase === 'capybara') {
      const col = dollBase === 'panda' ? '#2B2D42' : dollBase === 'capybara' ? '#A46A3C' : '#C68B59';
      cx.fillStyle = col;
      cx.strokeStyle = PAL.ink;
      cx.lineWidth = 4;
      cx.beginPath();
      cx.arc(s * 102, -110, 38, 0, Math.PI * 2);
      cx.fill();
      cx.stroke();
      cx.fillStyle = dollBase === 'panda' ? '#495057' : '#F6E3CE';
      cx.beginPath();
      cx.arc(s * 102, -110, 18, 0, Math.PI * 2);
      cx.fill();
    } else if (dollBase === 'elf' || dollBase === 'vampire') {
      const p = new Path2D();
      p.moveTo(s * 116, -8);
      p.lineTo(s * 184, -44);
      p.lineTo(s * 122, 34);
      p.closePath();
      cx.fillStyle = dollBase === 'vampire' ? '#EAE4F2' : tone.base;
      cx.fill(p);
      cx.strokeStyle = PAL.ink;
      cx.lineWidth = 3.5;
      cx.stroke(p);
    } else if (dollBase === 'mermaid') {
      const p = new Path2D();
      p.moveTo(s * 118, -28);
      p.quadraticCurveTo(s * 186, -54, s * 170, 20);
      p.quadraticCurveTo(s * 144, 42, s * 118, 28);
      p.closePath();
      cx.fillStyle = '#48CAE4';
      cx.fill(p);
      cx.strokeStyle = '#0096C7';
      cx.lineWidth = 3.5;
      cx.stroke(p);
    } else if (dollBase === 'devil') {
      const horn = new Path2D();
      horn.moveTo(s * 48, -112);
      horn.quadraticCurveTo(s * 76, -186, s * 110, -172);
      horn.quadraticCurveTo(s * 88, -124, s * 74, -104);
      horn.closePath();
      cx.fillStyle = '#E63946';
      cx.fill(horn);
      cx.strokeStyle = PAL.ink;
      cx.lineWidth = 3.5;
      cx.stroke(horn);
    } else if (dollBase === 'robot' || dollBase === 'alien') {
      cx.strokeStyle = dollBase === 'robot' ? '#0096C7' : '#52B788';
      cx.lineWidth = 6;
      cx.beginPath();
      cx.moveTo(s * 68, -114);
      cx.lineTo(s * 92, -176);
      cx.stroke();
      cx.fillStyle = dollBase === 'robot' ? '#00F5D4' : '#A8F9A0';
      cx.beginPath();
      cx.arc(s * 94, -182, 14, 0, Math.PI * 2);
      cx.fill();
      cx.stroke();
    } else if (dollBase === 'origamiDoll') {
      // Origami folded geometric cheek/head highlight
      cx.strokeStyle = 'rgba(122,84,44,0.35)';
      cx.lineWidth = 2.5;
      cx.beginPath();
      cx.moveTo(0, -130);
      cx.lineTo(s * 110, 0);
      cx.lineTo(0, 120);
      cx.stroke();
    }
  }
  cx.restore();
}

export function drawFace(
  cx: CanvasRenderingContext2D,
  P: DollPose,
  skinTone = 1,
  expression: ExpressionId = 'happy',
  dollBase: DollBaseId = 'classic'
) {
  const hw = P.RW(0, -490);
  const tone = SKIN_TONES[clamp(skinTone, 0, SKIN_TONES.length - 1)];
  cx.save();
  cx.translate(hw.x, hw.y);
  cx.rotate(P.sway + P.headTilt);
  cx.scale(P.spinSX * P.bx, P.sy);
  cx.globalAlpha *= P.dollA;
  const lid = P.lid;
  const sm = P.smile;

  // Base face decals (panda eye patches, robot cheek bolts, starChild/porcelain)
  if (dollBase === 'panda') {
    for (const s of [-1, 1]) {
      cx.fillStyle = '#2B2D42';
      cx.beginPath();
      cx.ellipse(56 * s, 10, 28, 34, s * 0.24, 0, Math.PI * 2);
      cx.fill();
    }
  } else if (dollBase === 'robot') {
    for (const s of [-1, 1]) {
      cx.fillStyle = '#90E0EF';
      cx.beginPath();
      cx.arc(106 * s, 10, 12, 0, Math.PI * 2);
      cx.fill();
      cx.strokeStyle = '#0077B6';
      cx.lineWidth = 2.5;
      cx.stroke();
    }
  }

  for (let s = -1; s <= 1; s += 2) {
    const ex = 56 * s;
    cx.strokeStyle = dollBase === 'panda' ? '#FFFDF7' : 'rgba(110,80,48,0.78)';
    cx.lineWidth = 4;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(ex - 17, -26 - sm * 4);
    cx.quadraticCurveTo(ex, -34 - sm * 6, ex + 17, -26 - sm * 4);
    cx.stroke();

    const isSleepy = expression === 'sleepy' || expression === 'shy';
    const isWinkRight = expression === 'wink' && s === 1;
    const isKissEye = expression === 'kiss' && s === -1;

    if (expression === 'cool') {
      cx.fillStyle = '#1D3557';
      cx.fill(rr(ex - 26, -8, 52, 32, 10));
      cx.fillStyle = 'rgba(255,255,255,0.45)';
      cx.fillRect(ex - 16, -2, 16, 6);
    } else if (expression === 'robotLed' || dollBase === 'robot') {
      cx.fillStyle = '#023E8A';
      cx.fill(rr(ex - 20, -6, 40, 28, 8));
      cx.fillStyle = '#00F5D4';
      cx.beginPath();
      cx.arc(ex, 8, 9, 0, Math.PI * 2);
      cx.fill();
    } else if (expression === 'dizzy') {
      cx.strokeStyle = PAL.navyD;
      cx.lineWidth = 3.5;
      cx.beginPath();
      cx.arc(ex, 10, 14, 0, Math.PI * 1.6);
      cx.stroke();
      cx.beginPath();
      cx.arc(ex, 10, 6, 0, Math.PI * 1.5);
      cx.stroke();
    } else if (expression === 'heartEyes') {
      cx.fillStyle = '#FF4D6D';
      cx.fill(heartP(ex, 10, 20));
    } else if (lid > 0.92 || isSleepy || isWinkRight || isKissEye) {
      cx.strokeStyle = dollBase === 'panda' ? '#FFFFFF' : PAL.navyD;
      cx.lineWidth = 4.6;
      cx.beginPath();
      cx.moveTo(ex - 16, 12);
      cx.quadraticCurveTo(ex, expression === 'sleepy' ? 22 : 2, ex + 16, 12);
      cx.stroke();
    } else if (expression === 'starry' || expression === 'magical') {
      cx.fillStyle = PAL.navyD;
      cx.beginPath();
      cx.ellipse(ex, 10, 16, 20, 0, 0, Math.PI * 2);
      cx.fill();
      cx.fillStyle = expression === 'magical' ? '#00F5D4' : '#FFE45E';
      cx.fill(starP(ex, 10, 11, 4.5, 4, -Math.PI / 2));
    } else {
      const eh = (expression === 'surprised' ? 23 : 19) * (1 - lid * 0.9);
      cx.fillStyle = dollBase === 'vampire' ? '#9D4EDD' : PAL.navyD;
      cx.beginPath();
      cx.ellipse(ex, 10, expression === 'surprised' ? 16 : 14.5, Math.max(2, eh), 0, 0, Math.PI * 2);
      cx.fill();
      cx.fillStyle = 'rgba(255,255,255,0.94)';
      cx.beginPath();
      cx.arc(ex - 4, 10 - eh * 0.35, 4.8, 0, Math.PI * 2);
      cx.fill();
      cx.beginPath();
      cx.arc(ex + 5, 10 + eh * 0.25, 2.3, 0, Math.PI * 2);
      cx.fill();
    }

    const blushRad = expression === 'shy' || expression === 'puffy' ? 32 : 26;
    const cg = cx.createRadialGradient(88 * s, 52, 2, 88 * s, 52, blushRad);
    cg.addColorStop(0, expression === 'shy' ? '#FF70A6' : tone.blush);
    cg.addColorStop(1, 'rgba(243,168,184,0)');
    cx.fillStyle = cg;
    cx.beginPath();
    cx.arc(88 * s, 52, blushRad, 0, Math.PI * 2);
    cx.fill();
  }

  // Kitty whiskers / StarChild / Mermaid scales / Capybara snout
  if (dollBase === 'kitty' || dollBase === 'fox') {
    cx.strokeStyle = PAL.ink;
    cx.lineWidth = 2.6;
    for (const s of [-1, 1]) {
      cx.beginPath();
      cx.moveTo(s * 78, 40);
      cx.lineTo(s * 114, 34);
      cx.moveTo(s * 78, 52);
      cx.lineTo(s * 116, 54);
      cx.stroke();
    }
  } else if (dollBase === 'capybara' || dollBase === 'bear') {
    cx.fillStyle = dollBase === 'capybara' ? '#C68B59' : '#F6E3CE';
    cx.beginPath();
    cx.ellipse(0, 44, 24, 17, 0, 0, Math.PI * 2);
    cx.fill();
  } else if (dollBase === 'starChild' || dollBase === 'alien') {
    cx.fillStyle = dollBase === 'starChild' ? '#FFD166' : '#80ED99';
    cx.fill(starP(-82, 48, 10, 4, 4, 0));
    cx.fill(starP(82, 48, 10, 4, 4, 0));
  }

  // Nose
  if (dollBase === 'kitty' || dollBase === 'bunny' || dollBase === 'capybara' || dollBase === 'panda') {
    cx.fillStyle = dollBase === 'capybara' || dollBase === 'panda' ? '#3D2B1F' : '#FF5C8A';
    cx.beginPath();
    cx.ellipse(0, 34, 8, 6, 0, 0, Math.PI * 2);
    cx.fill();
  } else {
    cx.strokeStyle = tone.shade;
    cx.lineWidth = 2.6;
    cx.beginPath();
    cx.arc(0, 32, 6, 0.3, 2.8);
    cx.stroke();
  }

  // Mouth (16 expressions + vampire fangs!)
  if (expression === 'kiss') {
    cx.fillStyle = PAL.red;
    cx.beginPath();
    cx.ellipse(0, 66, 8, 9, 0, 0, Math.PI * 2);
    cx.fill();
    cx.fillStyle = PAL.pink;
    cx.fill(heartP(36, 48, 12));
  } else if (expression === 'surprised' || expression === 'singing') {
    cx.fillStyle = '#B34A4A';
    cx.beginPath();
    cx.ellipse(0, 68, expression === 'singing' ? 14 : 11, expression === 'singing' ? 17 : 14, 0, 0, Math.PI * 2);
    cx.fill();
    if (expression === 'singing') {
      cx.fillStyle = PAL.gold;
      cx.font = 'bold 28px sans-serif';
      cx.fillText('♪', 38, 52);
    }
  } else if (expression === 'sleepy' || expression === 'puffy') {
    cx.fillStyle = expression === 'puffy' ? PAL.ink : '#B34A4A';
    cx.beginPath();
    cx.arc(0, 64, expression === 'puffy' ? 4 : 7, 0, Math.PI * 2);
    cx.fill();
  } else if (expression === 'tongue') {
    cx.strokeStyle = PAL.ink;
    cx.lineWidth = 4;
    cx.beginPath();
    cx.moveTo(-18, 60);
    cx.quadraticCurveTo(0, 74, 18, 60);
    cx.stroke();
    cx.fillStyle = '#FF5C8A';
    cx.beginPath();
    cx.ellipse(6, 72, 9, 12, 0, 0, Math.PI);
    cx.fill();
  } else if (expression === 'vampire' || dollBase === 'vampire') {
    cx.strokeStyle = PAL.ink;
    cx.lineWidth = 4;
    cx.beginPath();
    cx.moveTo(-19, 62);
    cx.quadraticCurveTo(0, 78, 19, 62);
    cx.stroke();
    cx.fillStyle = '#FFFFFF';
    for (const fx of [-10, 10]) {
      cx.beginPath();
      cx.moveTo(fx - 4, 65);
      cx.lineTo(fx, 76);
      cx.lineTo(fx + 4, 65);
      cx.closePath();
      cx.fill();
    }
  } else if (sm > 0.82) {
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
  const tone = SKIN_TONES[clamp(outfit.skinTone, 0, SKIN_TONES.length - 1)];
  const B = SPR.body;
  const hairSet = SPR.getHair(outfit.hairShape, outfit.hairColor);
  const topDef = SPR.tops[clamp(outfit.top, 0, SPR.tops.length - 1)];
  const botSpr = SPR.bots[clamp(outfit.bottom, 0, SPR.bots.length - 1)];
  const shoeSpr = SPR.shoes[clamp(outfit.shoes, 0, SPR.shoes.length - 1)];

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
      cx.fillStyle = tone.base;
      cx.beginPath();
      cx.arc(0, 0, 16, 0, Math.PI * 2);
      cx.fill();
      cx.strokeStyle = tone.shade;
      cx.lineWidth = 2;
      cx.stroke();
      cx.restore();
    }
    drawSpr(cx, B.brad, p.x, p.y, { sx: P.spinSX * Math.abs(P.bx), sy: P.sy, a: P.dollA });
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

  const hairR = Math.sin(amb * 1.1) * 0.015;
  const skirtR = Math.sin(amb * 1.3 + 1) * 0.02;
  const boaR = Math.sin(amb * 1.5) * 0.02;
  const fanWave = t > 46 ? Math.sin(amb * 3) * 0.12 : 0;

  // Back-layer accessories (wings, angelWings, batWings, heroCape, backpack, jetpack, tails, parasol, umbrella)
  if (vis.accOn('heroCape')) {
    const wcp = vis.wob('heroCape');
    drawLocal(SPR.acc.heroCape, 0, -290, Math.sin(amb * 2) * 0.04 + wcp.r, wcp.s, wcp.s);
  }
  if (vis.accOn('wings')) {
    const wwg = vis.wob('wings');
    const wingFlutter = Math.sin(amb * 4) * 0.06;
    drawLocal(SPR.acc.wings, 0, -240, wwg.r, (1 - Math.abs(wingFlutter)) * wwg.s, wwg.s);
  }
  if (vis.accOn('angelWings')) {
    const waw = vis.wob('angelWings');
    drawLocal(SPR.acc.angelWings, 0, -246, waw.r, (1 - Math.abs(Math.sin(amb * 3) * 0.05)) * waw.s, waw.s);
  }
  if (vis.accOn('batWings')) {
    const wbw = vis.wob('batWings');
    drawLocal(SPR.acc.batWings, 0, -246, wbw.r, (1 - Math.abs(Math.sin(amb * 4.5) * 0.06)) * wbw.s, wbw.s);
  }
  if (vis.accOn('catTail')) {
    const wct = vis.wob('catTail');
    drawLocal(SPR.acc.catTail, 54, -40, Math.sin(amb * 3) * 0.14 + wct.r, wct.s, wct.s);
  }
  if (vis.accOn('dragonTail')) {
    const wdt = vis.wob('dragonTail');
    drawLocal(SPR.acc.dragonTail, 54, -36, Math.sin(amb * 2.5) * 0.1 + wdt.r, wdt.s, wdt.s);
  }
  if (vis.accOn('backpack')) {
    const wbp = vis.wob('backpack');
    drawLocal(SPR.acc.backpack, 0, -250, wbp.r, wbp.s, wbp.s);
  }
  if (vis.accOn('jetpack')) {
    const wjp = vis.wob('jetpack');
    drawLocal(SPR.acc.jetpack, 0, -248, wjp.r, wjp.s, wjp.s);
  }

  for (const umbrellaKey of ['parasol', 'umbrella'] as const) {
    if (vis.accOn(umbrellaKey)) {
      const pw = P.RW(-268, -600);
      drawSpr(cx, SPR.acc[umbrellaKey], pw.x, pw.y, {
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
      cx.restore();
    }
  }

  if (vis.hairOn && !P.backView) {
    const w0 = vis.wob('hair');
    drawLocal(hairSet.back, 0, -490, hairR + w0.r, w0.s, w0.s);
  }

  // Legs + Shoes
  drawLimbAt(B.legU, P.legL.s, P.tAL, -1);
  drawLimbAt(B.legU, P.legR.s, P.tAR, 1);
  drawLimbAt(B.legL, P.legL.e, P.tAL + P.kAL, -1);
  drawLimbAt(B.legL, P.legR.e, P.tAR + P.kAR, 1);
  drawJoint(-48, 16, true);
  drawJoint(48, 16, true);
  drawJoint(P.legL.e.x, P.legL.e.y, true);
  drawJoint(P.legR.e.x, P.legR.e.y, true);

  if (vis.shoeLOn) {
    const wl = vis.wob('shoeL');
    drawLimbAt(shoeSpr, P.legL.w, P.tAL + P.kAL + wl.r, -1);
  }
  if (vis.shoeROn) {
    const wr = vis.wob('shoeR');
    drawLimbAt(shoeSpr, P.legR.w, P.tAR + P.kAR + wr.r, 1);
  }

  // Upper arms behind torso
  drawLimbAt(B.armU, P.armL.s, P.aUL, -1);
  drawLimbAt(B.armU, P.armR.s, P.aUR, 1);
  if (vis.topOn && topDef.sleeveU) {
    drawLimbAt(topDef.sleeveU, P.armL.s, P.aUL, -1);
    drawLimbAt(topDef.sleeveU, P.armR.s, P.aUR, 1);
  }

  drawLocal(B.torso, 0, -320);
  drawLocal(B.undTop, 0, -268);
  drawLocal(B.undBot, 0, -70);

  if (vis.botOn) {
    const wb = vis.wob('bottom');
    drawLocal(botSpr, 0, -84, skirtR + wb.r, wb.s, wb.s);
  }
  if (vis.accOn('mermaidTail')) {
    const wmt = vis.wob('mermaidTail');
    drawLocal(SPR.acc.mermaidTail, 0, -84, skirtR + wmt.r, wmt.s, wmt.s);
  }

  if (vis.topOn) {
    const wt = vis.wob('top');
    drawLocal(topDef.main, 0, -292, wt.r, wt.s, wt.s);
  }

  // Forearms + hands
  drawLimbAt(B.armL, P.armL.e, P.aUL + P.aFL, -1);
  drawLimbAt(B.armL, P.armR.e, P.aUR + P.aFR, 1);

  if (vis.topOn) {
    if (topDef.puffSleeve) {
      drawLimbAt(topDef.puffSleeve, P.armL.s, P.aUL, -1);
      drawLimbAt(topDef.puffSleeve, P.armR.s, P.aUR, 1);
    }
    if (topDef.sleeveL) {
      drawLimbAt(topDef.sleeveL, P.armL.e, P.aUL + P.aFL, -1);
      drawLimbAt(topDef.sleeveL, P.armR.e, P.aUR + P.aFR, 1);
    }
  }

  drawJoint(-88, -252, false);
  drawJoint(88, -252, false);

  if (vis.accOn('gloves') && !P.backView) {
    const wg = vis.wob('gloves');
    drawLimbAt(SPR.acc.gloves, P.armL.e, P.aUL + P.aFL + wg.r, -1);
    drawLimbAt(SPR.acc.gloves, P.armR.e, P.aUR + P.aFR + wg.r, 1);
  }

  drawJoint(P.armL.e.x, P.armL.e.y, false);
  drawJoint(P.armR.e.x, P.armR.e.y, false);

  if (vis.accOn('heartBag')) {
    const whb = vis.wob('heartBag');
    drawLocal(SPR.acc.heartBag, -110, -86, 0.08 + whb.r, whb.s, whb.s);
  }

  if (vis.accOn('kitty')) {
    const wk = vis.wob('kitty');
    drawLocal(SPR.acc.kitty, -42, -135, Math.sin(amb * 2) * 0.04 + wk.r, wk.s, wk.s);
  }

  if (vis.accOn('origamiCrane')) {
    const woc = vis.wob('origamiCrane');
    drawLocal(SPR.acc.origamiCrane, 92, -310, Math.sin(amb * 2.4) * 0.08 + woc.r, woc.s, woc.s);
  }

  if (vis.accOn('necklace') && !P.backView) {
    const wn = vis.wob('necklace');
    drawLocal(SPR.acc.necklace, 0, -318, wn.r, wn.s, wn.s);
  }
  if (vis.accOn('beadsCollar') && !P.backView) {
    const wbc = vis.wob('beadsCollar');
    drawLocal(SPR.acc.beadsCollar, 0, -316, wbc.r, wbc.s, wbc.s);
  }
  if (vis.accOn('scarf')) {
    const ws = vis.wob('scarf');
    drawLocal(SPR.acc.scarf, 0, -310, ws.r, ws.s, ws.s);
  }
  if (vis.accOn('boa')) {
    const wbo = vis.wob('boa');
    drawLocal(SPR.acc.boa, 0, -296, boaR + wbo.r, wbo.s, wbo.s);
  }

  drawDollBaseEars(cx, P, outfit.dollBase ?? 'classic', outfit.skinTone);
  drawLocal(B.head, 0, -490, P.headTilt);
  if (!P.backView) drawFace(cx, P, outfit.skinTone, outfit.expression, outfit.dollBase ?? 'classic');

  if (P.backView) {
    drawLocal(hairSet.back, 0, -490, hairR);
    if (vis.hairOn && hairSet.topExtra) drawLocal(hairSet.topExtra, 0, -695, hairR);
  } else if (vis.hairOn) {
    const wf = vis.wob('hair');
    drawLocal(hairSet.front, 0, -490, hairR + wf.r, wf.s, wf.s);
    if (hairSet.topExtra) drawLocal(hairSet.topExtra, 0, -695, hairR + wf.r, wf.s, wf.s);
  }

  // Head & Face accessories
  if (vis.accOn('angelHalo')) {
    const wah = vis.wob('angelHalo');
    drawLocal(SPR.acc.angelHalo, 0, -685 + Math.sin(amb * 2.5) * 8, P.headTilt + wah.r, wah.s, wah.s);
  }
  if (vis.accOn('flowerCrown')) {
    const wfc = vis.wob('flowerCrown');
    drawLocal(SPR.acc.flowerCrown, 0, -600, P.headTilt + wfc.r, wfc.s, wfc.s);
  }
  if (vis.accOn('earHeadband')) {
    const weh = vis.wob('earHeadband');
    drawLocal(SPR.acc.earHeadband, 0, -610, P.headTilt + weh.r, weh.s, weh.s);
  }
  if (vis.accOn('kpopEars')) {
    const wke = vis.wob('kpopEars');
    drawLocal(SPR.acc.kpopEars, 0, -614, P.headTilt + wke.r, wke.s, wke.s);
  }
  if (vis.accOn('giantBow')) {
    const wgb = vis.wob('giantBow');
    drawLocal(SPR.acc.giantBow, 0, -640, P.headTilt + wgb.r, wgb.s, wgb.s);
  }
  if (vis.accOn('newspaperBow')) {
    const wnb = vis.wob('newspaperBow');
    drawLocal(SPR.acc.newspaperBow, 0, -642, P.headTilt + wnb.r, wnb.s, wnb.s);
  }
  if (vis.accOn('capyOrange')) {
    const wco = vis.wob('capyOrange');
    drawLocal(SPR.acc.capyOrange, 0, -650, P.headTilt + wco.r, wco.s, wco.s);
  }
  if (vis.accOn('crown')) {
    const wcr = vis.wob('crown');
    drawLocal(SPR.acc.crown, 0, -648, P.headTilt + wcr.r, wcr.s, wcr.s);
  }
  if (vis.accOn('galaxyCrown')) {
    const wgc = vis.wob('galaxyCrown');
    drawLocal(SPR.acc.galaxyCrown, 0, -648, P.headTilt + wgc.r, wgc.s, wgc.s);
  }
  if (vis.accOn('hat')) {
    const wh = vis.wob('hat');
    drawLocal(SPR.acc.hat, 0, -618, -0.08 + wh.r, wh.s, wh.s);
  }
  if (vis.accOn('strawHat')) {
    const wsh = vis.wob('strawHat');
    drawLocal(SPR.acc.strawHat, 0, -618, -0.06 + wsh.r, wsh.s, wsh.s);
  }
  if (vis.accOn('mermaidStar')) {
    const wms = vis.wob('mermaidStar');
    drawLocal(SPR.acc.mermaidStar, -104, -578, -0.2 + P.headTilt + wms.r, wms.s, wms.s);
  }

  if (!P.backView) {
    if (vis.accOn('glasses')) {
      const wgl = vis.wob('glasses');
      drawLocal(SPR.acc.glasses, 0, -490, P.headTilt + wgl.r, wgl.s, wgl.s);
    }
    if (vis.accOn('starGlasses')) {
      const wsg = vis.wob('starGlasses');
      drawLocal(SPR.acc.starGlasses, 0, -490, P.headTilt + wsg.r, wsg.s, wsg.s);
    }
    if (vis.accOn('neonGlasses')) {
      const wng = vis.wob('neonGlasses');
      drawLocal(SPR.acc.neonGlasses, 0, -490, P.headTilt + wng.r, wng.s, wng.s);
    }
    if (vis.accOn('carnivalMask')) {
      const wcm = vis.wob('carnivalMask');
      drawLocal(SPR.acc.carnivalMask, 0, -490, P.headTilt + wcm.r, wcm.s, wcm.s);
    }
  }
  if (vis.accOn('spaceHelmet')) {
    const wsh2 = vis.wob('spaceHelmet');
    drawLocal(SPR.acc.spaceHelmet, 0, -496, P.headTilt + wsh2.r, wsh2.s, wsh2.s);
  }

  // Hand-held accessories
  if (vis.accOn('fan')) {
    const wfa = vis.wob('fan');
    drawLimbAt(SPR.acc.fan, P.armR.h, -0.55 + fanWave + (P.aUR + P.aFR) * 0.3 + wfa.r, 1);
  }
  if (vis.accOn('sakuraFan')) {
    const wsf = vis.wob('sakuraFan');
    drawLimbAt(SPR.acc.sakuraFan, P.armR.h, -0.55 + fanWave + (P.aUR + P.aFR) * 0.3 + wsf.r, 1);
  }
  if (vis.accOn('wand')) {
    const wwd = vis.wob('wand');
    drawLimbAt(SPR.acc.wand, P.armR.h, 0.25 + fanWave + (P.aUR + P.aFR) * 0.5 + wwd.r, 1);
  }
  if (vis.accOn('mic')) {
    const wmc = vis.wob('mic');
    drawLimbAt(SPR.acc.mic, P.armR.h, 0.1 + (P.aUR + P.aFR) * 0.5 + wmc.r, 1);
  }
  if (vis.accOn('micGlow')) {
    const wmg = vis.wob('micGlow');
    drawLimbAt(SPR.acc.micGlow, P.armR.h, 0.1 + (P.aUR + P.aFR) * 0.5 + wmg.r, 1);
  }
  if (vis.accOn('lightstick')) {
    const wls = vis.wob('lightstick');
    drawLimbAt(SPR.acc.lightstick, P.armR.h, 0.2 + Math.sin(amb * 5) * 0.18 + (P.aUR + P.aFR) * 0.4 + wls.r, 1);
  }
  if (vis.accOn('knightSword')) {
    const wks = vis.wob('knightSword');
    drawLimbAt(SPR.acc.knightSword, P.armR.h, 0.22 + (P.aUR + P.aFR) * 0.4 + wks.r, 1);
  }
  if (vis.accOn('knightShield')) {
    const wksh = vis.wob('knightShield');
    drawLimbAt(SPR.acc.knightShield, P.armL.h, (P.aUL + P.aFL) * 0.3 + wksh.r, 1);
  }
  if (vis.accOn('pandeiro')) {
    const wpd = vis.wob('pandeiro');
    drawLimbAt(SPR.acc.pandeiro, P.armL.h, Math.sin(amb * 6) * 0.14 + wpd.r, 1);
  }
  if (vis.accOn('paperLantern')) {
    const wpl = vis.wob('paperLantern');
    drawLimbAt(SPR.acc.paperLantern, P.armL.h, Math.sin(amb * 2.2) * 0.1 + wpl.r, 1);
  }
  if (vis.accOn('wizardBook')) {
    const wwb = vis.wob('wizardBook');
    drawLimbAt(SPR.acc.wizardBook, P.armL.h, (P.aUL + P.aFL) * 0.3 + wwb.r, 1);
  }
  if (vis.accOn('bouquet')) {
    const wbq = vis.wob('bouquet');
    drawLimbAt(SPR.acc.bouquet, P.armL.h, -0.2 + (P.aUL + P.aFL) * 0.4 + wbq.r, 1);
  }
  if (vis.accOn('balloon')) {
    const wbl = vis.wob('balloon');
    drawLimbAt(SPR.acc.balloon, P.armL.h, Math.sin(amb * 2) * 0.08 + wbl.r, 1);
  }

  // Animated Paper Pet companion beside the doll!
  const petId: PetId = outfit.pet ?? 'none';
  const petSpr = SPR.pets?.[petId];
  if (petId !== 'none' && petSpr) {
    const petBob = petId === 'butterfly' ? -240 + Math.sin(amb * 4) * 32 : -Math.abs(Math.sin(amb * 3.1)) * 18;
    const petPt = P.RW(212, 574 + petBob);
    drawSpr(cx, petSpr, petPt.x, petPt.y, {
      r: Math.sin(amb * 2.4) * 0.05,
      sx: Math.abs(P.bx) * 0.92,
      sy: P.sy * 0.92,
      a: P.dollA,
    });
  }
}

export function cloneOutfit(o: Outfit): Outfit {
  return {
    dollBase: o.dollBase ?? 'classic',
    pet: o.pet ?? 'none',
    hairShape: o.hairShape,
    hairColor: o.hairColor,
    top: o.top,
    bottom: o.bottom,
    shoes: o.shoes,
    skinTone: o.skinTone,
    expression: o.expression,
    paperPattern: o.paperPattern,
    acc: { ...o.acc },
  };
}

export function randOutfit(rnd: () => number, current?: Outfit): Outfit {
  const patterns: PaperPatternId[] = [
    'plain',
    'lace',
    'kraft',
    'metallic',
    'glitter',
    'polka',
    'stripes',
    'gingham',
    'stars',
    'flowers',
    'hearts',
    'rainbow',
    'holographic',
    'sheetMusic',
    'origami',
    'newspaper',
    'watercolor',
    'galaxy',
    'tartan',
    'goldLeaf',
    'cardboard',
    'pixel',
    'confetti',
    'clouds',
  ];
  const exps: ExpressionId[] = [
    'happy',
    'wink',
    'kiss',
    'surprised',
    'starry',
    'heartEyes',
    'tongue',
    'shy',
    'cool',
    'singing',
    'magical',
  ];
  const bases: DollBaseId[] = [
    'classic',
    'kitty',
    'robot',
    'capybara',
    'vampire',
    'elf',
    'mermaid',
    'alien',
    'bear',
    'bunny',
    'angel',
    'devil',
    'fox',
    'panda',
    'porcelain',
    'starChild',
    'origamiDoll',
  ];
  const pets: PetId[] = [
    'none',
    'capybara',
    'dragon',
    'unicorn',
    'kitty',
    'puppy',
    'bunny',
    'fox',
    'owl',
    'axolotl',
    'redPanda',
    'penguin',
    'butterfly',
  ];
  const o: Outfit = {
    dollBase: bases[Math.floor(rnd() * bases.length)],
    pet: pets[Math.floor(rnd() * pets.length)],
    hairShape: Math.floor(rnd() * 16),
    hairColor: Math.floor(rnd() * 12),
    top: Math.floor(rnd() * 32),
    bottom: Math.floor(rnd() * 28),
    shoes: Math.floor(rnd() * 26),
    skinTone: current ? current.skinTone : Math.floor(rnd() * 6),
    expression: exps[Math.floor(rnd() * exps.length)],
    paperPattern: patterns[Math.floor(rnd() * patterns.length)],
    acc: Object.fromEntries(ACC_KEYS.map((k, idx) => [k, idx < 7 ? rnd() < 0.2 : rnd() < 0.08])) as Record<
      AccKey,
      boolean
    >,
  };
  let n = 0;
  for (const k of ACC_KEYS) if (o.acc[k]) n++;
  if (n < 2) {
    o.acc.crown = true;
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
  if (slot === 'hair') return o.hairShape;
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
    } else if (p.shape === 'flower' || p.shape === 'petal') {
      cx.fill(flowerP(0, 0, p.w * 0.55));
    } else if (p.shape === 'bird') {
      cx.beginPath();
      cx.moveTo(-p.w * 0.6, 4);
      cx.lineTo(p.w * 0.4, -3);
      cx.lineTo(p.w * 0.62, -10);
      cx.lineTo(2, 9);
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

export function drawFinaleOverlay(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  t: number,
  cw: number,
  ch: number,
  scale: number,
  finaleStyle: AnimConfig['finaleStyle']
) {
  if (t < 52.2) return;
  const bp = ss(52.3, 53.1, t);

  if (finaleStyle === 'polaroid') {
    // Polaroid flash + frame around center stage!
    const flash = Math.max(0, 1 - Math.abs(t - 52.6) * 2.5);
    if (flash > 0) {
      cx.save();
      cx.fillStyle = `rgba(255,255,255,${flash * 0.75})`;
      cx.fillRect(0, 0, cw, ch);
      cx.restore();
    }
    const fw = cw * (cw > ch ? 0.44 : 0.84);
    const fh = ch * (cw > ch ? 0.88 : 0.72);
    const fx = (cw - fw) / 2;
    const fy = (ch - fh) / 2 - (cw > ch ? 0 : 40);
    cx.save();
    cx.globalAlpha = bp;
    cx.strokeStyle = '#FFFDF7';
    cx.lineWidth = 34;
    cx.strokeRect(fx, fy, fw, fh);
    cx.fillStyle = '#FFFDF7';
    cx.fillRect(fx - 17, fy + fh - 16, fw + 34, 72);
    cx.fillStyle = PAL.ink;
    cx.font = '600 42px Caveat, cursive';
    cx.textAlign = 'center';
    cx.fillText('Foto Polaroid · Look Perfeito Kirigami ♥', cw / 2, fy + fh + 32);
    cx.restore();
    return;
  }

  const by = lerp(-240, scale < 0.8 ? 115 : 140, eob(bp));
  const sc = scale < 0.8 ? 0.78 : 1;

  cx.save();
  cx.translate(cw / 2, by);
  cx.scale(sc, sc);
  drawSpr(cx, SPR.body.banner, 0, 0, { a: bp });
  const x1 = -(SPR.body.letters1.length * 60) / 2 + 30;
  for (let i = 0; i < SPR.body.letters1.length; i++) {
    const lp = clamp01((t - 52.55 - i * 0.05) / 0.35);
    if (lp <= 0) continue;
    const s = eob(lp);
    drawSpr(cx, SPR.body.letters1[i], x1 + i * 60, -42, { r: i % 2 ? 0.06 : -0.06, sx: s, sy: s, a: lp });
  }
  const x2 = -(SPR.body.letters2.length * 90) / 2 + 45;
  for (let i = 0; i < SPR.body.letters2.length; i++) {
    const lp = clamp01((t - 52.95 - i * 0.06) / 0.35);
    if (lp <= 0) continue;
    const s = eob(lp);
    drawSpr(cx, SPR.body.letters2[i], x2 + i * 90, 46, { r: i % 2 ? -0.05 : 0.05, sx: s, sy: s, a: lp });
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
    drawSpr(cx, SPR.body.ornament, corners[i][0], corners[i][1], {
      r: corners[i][2],
      sx: eob(op) * sc,
      sy: eob(op) * sc,
      a: op,
    });
  }
}

export function drawSequenceBanner(
  cx: CanvasRenderingContext2D,
  t: number,
  cw: number,
  ch: number,
  index: number,
  total: number,
  title: string
) {
  if (t > 4.4) return;
  const enter = ss(0.15, 0.75, t);
  const exit = 1 - ss(3.6, 4.3, t);
  const alpha = enter * exit;
  if (alpha <= 0.01) return;

  const isWide = cw > ch;
  const bw = isWide ? 620 : 720;
  const bh = isWide ? 96 : 112;
  const x = cw / 2;
  const targetY = isWide ? 82 : 122;
  const y = lerp(-110, targetY, eob(enter)) - (1 - exit) * 50;

  cx.save();
  cx.globalAlpha = alpha;
  cx.translate(x, y);
  cx.shadowColor = 'rgba(60, 38, 18, 0.28)';
  cx.shadowBlur = 18;
  cx.shadowOffsetY = 8;

  const card = rr(-bw / 2, -bh / 2, bw, bh, 24);
  cx.fillStyle = '#FFFBF2';
  cx.fill(card);
  cx.shadowColor = 'transparent';
  cx.lineWidth = 4;
  cx.strokeStyle = PAL.kraft;
  cx.stroke(card);

  cx.setLineDash([8, 6]);
  cx.lineWidth = 2;
  cx.strokeStyle = PAL.gold;
  cx.stroke(rr(-bw / 2 + 10, -bh / 2 + 10, bw - 20, bh - 20, 16));
  cx.setLineDash([]);

  // Left sequence number tag in craft red
  const tagW = isWide ? 132 : 148;
  const tag = rr(-bw / 2 + 18, -bh / 2 + 18, tagW, bh - 36, 14);
  cx.fillStyle = PAL.red;
  cx.fill(tag);

  cx.fillStyle = '#FFF8EE';
  cx.font = `800 ${isWide ? 28 : 32}px "Baloo 2", Nunito, sans-serif`;
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  cx.fillText(`${index + 1} / ${total}`, -bw / 2 + 18 + tagW / 2, 2);

  cx.fillStyle = PAL.ink;
  cx.font = `800 ${isWide ? 32 : 36}px "Baloo 2", Nunito, sans-serif`;
  cx.textAlign = 'left';
  const textX = -bw / 2 + 34 + tagW;
  const cleanTitle = (title.trim() || `Boneca ${index + 1}`).slice(0, 26);
  cx.fillText(cleanTitle, textX, 2);
  cx.restore();
}

export function drawHairSelectionCards(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  t: number,
  amb: number,
  outfit: Outfit,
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

  const altColor = (outfit.hairColor + 1) % 12;
  for (let i = 0; i < 2; i++) {
    const x = xs[i];
    const y = baseY + Math.sin(amb * 1.4 + i * 2) * 8;
    drawSpr(cx, SPR.body.card, x, y, {
      r: i ? 0.05 : -0.05,
      sx: s * cardScale,
      sy: s * cardScale,
      a: Math.min(1, cp * 2) * out,
    });
    const hs = SPR.getHair(i === 0 ? outfit.hairShape : (outfit.hairShape + 1) % 16, i === 0 ? outfit.hairColor : altColor);
    const ms = 0.24 * s * cardScale;
    drawSpr(cx, hs.back, x, y + 18 * s, { sx: ms, sy: ms, a: out });
    drawSpr(cx, hs.front, x, y + 18 * s, { sx: ms, sy: ms, a: out });
    if (hs.topExtra) drawSpr(cx, hs.topExtra, x, y + 18 * s - 210 * ms, { sx: ms, sy: ms, a: out });
    if (i === 0 && t > 5.9) {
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
  const cards: { x: number; y: number; spr: Sprite; active: boolean }[] = [
    { x: 1700, y: 420, spr: SPR.tops[outfit.top].main, active: t >= WIN.top[1] },
    { x: 1700, y: 660, spr: SPR.bots[outfit.bottom], active: t >= WIN.bottom[1] },
    { x: 240, y: 590, spr: SPR.shoes[outfit.shoes], active: t >= WIN.shoeL[1] },
  ];
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    cx.save();
    cx.globalAlpha = c.active ? 0.96 : 0.72;
    drawSpr(cx, SPR.body.card, c.x, c.y, { r: i % 2 ? 0.05 : -0.05, sx: 0.65, sy: 0.65 });
    const sc = Math.min(96 / c.spr.w, 108 / c.spr.h);
    cx.translate(c.x, c.y - 6);
    cx.scale(sc, sc);
    cx.drawImage(c.spr.c, -c.spr.ax - c.spr.pad, -c.spr.ay - c.spr.pad);
    cx.restore();
  }
}

export function drawEntering(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  outfit: Outfit,
  slot: SlotKey,
  idx: number,
  p: number,
  tgt: { p: { x: number; y: number }; r: number; m: number },
  scale: number,
  layout: LayoutMode,
  entryStyle: EntryAnimStyle = 'slide'
) {
  const e = eio(p);
  const f = fromPoint(slot);
  const fx = layout === 'youtube16x9' ? (f.x / 1080) * 1920 : f.x;
  const fy = layout === 'youtube16x9' ? (f.y / 1920) * 1080 : f.y;

  if (entryStyle === 'popup') {
    // Desdobrar como cartão pop-up 3D no ponto alvo!
    const unfold = clamp01((p - 0.08) / 0.85);
    const sx = (0.85 + 0.15 * eob(unfold)) * scale;
    const sy = Math.max(0.05, eob(unfold)) * scale;
    const rot = tgt.r + Math.sin((1 - unfold) * Math.PI) * 0.14;
    drawPieceGroup(cx, SPR, outfit, slot, idx, tgt.p.x, tgt.p.y, rot, sx * tgt.m, sy, clamp01(p * 4));
    return;
  }

  if (entryStyle === 'scissor') {
    // Tesoura recortando a peça no ar enquanto ela surge no destino!
    const reveal = clamp01(p * 1.15);
    const sy = (0.5 + 0.5 * eob(reveal)) * scale;
    drawPieceGroup(cx, SPR, outfit, slot, idx, tgt.p.x, tgt.p.y, tgt.r, scale * tgt.m, sy, clamp01(p * 3));
    if (p < 0.92) {
      const ang = p * Math.PI * 3;
      const sx = tgt.p.x + Math.cos(ang) * 90 * scale;
      const syp = tgt.p.y + Math.sin(ang) * 70 * scale;
      drawSpr(cx, SPR.body.scissorsTool, sx, syp, { r: ang + 0.6 + Math.sin(p * 34) * 0.25, sx: scale * 0.85, sy: scale * 0.85 });
    }
    return;
  }

  if (entryStyle === 'drop') {
    const startY = -200;
    const y = lerp(startY, tgt.p.y, eob(p));
    drawPieceGroup(cx, SPR, outfit, slot, idx, tgt.p.x, y, tgt.r, scale * tgt.m, scale, clamp01(p * 4));
    return;
  }

  const cxp = (fx + tgt.p.x) / 2 - 90 * scale;
  const cyp = (fy + tgt.p.y) / 2 - 140 * scale;
  const x = (1 - e) * (1 - e) * fx + 2 * (1 - e) * e * cxp + e * e * tgt.p.x;
  const y = (1 - e) * (1 - e) * fy + 2 * (1 - e) * e * cyp + e * e * tgt.p.y;
  const rot = lerp(f.r, tgt.r, e) + Math.sin(p * 6.28) * 0.06 * (1 - p);
  const u = clamp01((p - 0.15) / 0.6);
  const sy = (0.14 + 0.86 * eob(u)) * scale;
  const sx = (0.8 + 0.2 * e) * scale;
  const a = clamp01(p * 5);
  if (p < 0.32) drawSpr(cx, SPR.body.packet, x, y, { r: rot, sx: scale, sy: scale, a: (1 - p / 0.32) * a });
  const pa = a * clamp01((p - 0.12) / 0.25);
  if (pa > 0) drawPieceGroup(cx, SPR, outfit, slot, idx, x, y, rot, sx * tgt.m, sy, pa);
}

export function drawExiting(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  outfit: Outfit,
  slot: SlotKey,
  idx: number,
  p: number,
  tgt: { p: { x: number; y: number }; r: number; m: number },
  scale: number,
  layout: LayoutMode
) {
  const e = eic(p);
  const f = fromPoint(slot);
  const fx = layout === 'youtube16x9' ? (f.x / 1080) * 1920 : f.x;
  const fy = layout === 'youtube16x9' ? (f.y / 1920) * 1080 : f.y;
  const x = lerp(tgt.p.x, fx, e);
  const y = lerp(tgt.p.y, fy, e);
  const rot = lerp(tgt.r, f.r, e);
  const sy = (1 - 0.85 * e) * scale;
  const a = 1 - ss(0.55, 1, p);
  if (a > 0) drawPieceGroup(cx, SPR, outfit, slot, idx, x, y, rot, tgt.m * scale, sy, a);
}

export function drawPieceGroup(
  cx: CanvasRenderingContext2D,
  SPR: SpriteBank,
  outfit: Outfit,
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
    const hs = SPR.getHair(idx, outfit.hairColor);
    drawSpr(cx, hs.back, x, y, { r, sx, sy, a });
    drawSpr(cx, hs.front, x, y, { r, sx, sy, a });
    if (hs.topExtra) drawSpr(cx, hs.topExtra, x, y - 205 * sy, { r, sx, sy, a });
    return;
  }
  if (slot === 'top') {
    const spr = SPR.tops[clamp(idx, 0, SPR.tops.length - 1)].main;
    drawSpr(cx, spr, x, y, { r, sx, sy, a });
    return;
  }
  if (slot === 'bottom') {
    const spr = SPR.bots[clamp(idx, 0, SPR.bots.length - 1)];
    drawSpr(cx, spr, x, y, { r, sx, sy, a });
    return;
  }
  if (slot === 'shoeL' || slot === 'shoeR') {
    const spr = SPR.shoes[clamp(idx, 0, SPR.shoes.length - 1)];
    drawSpr(cx, spr, x, y, { r, sx, sy, a });
    return;
  }
  const spr = SPR.acc[slot as AccKey];
  if (spr) drawSpr(cx, spr, x, y, { r, sx, sy, a });
}

export function targetOf(P: DollPose, slot: SlotKey): { p: { x: number; y: number }; r: number; m: number } {
  if (slot === 'hair') return { p: P.RW(0, -490), r: P.sway, m: 1 };
  if (slot === 'top') return { p: P.RW(0, -292), r: P.sway, m: 1 };
  if (slot === 'bottom') return { p: P.RW(0, -84), r: P.sway, m: 1 };
  if (slot === 'shoeL') return { p: P.RW(P.legL.w.x, P.legL.w.y), r: P.sway + P.tAL + P.kAL, m: -1 };
  if (slot === 'shoeR') return { p: P.RW(P.legR.w.x, P.legR.w.y), r: P.sway + P.tAR + P.kAR, m: 1 };
  if (slot === 'hat' || slot === 'strawHat') return { p: P.RW(0, -618), r: P.sway - 0.08, m: 1 };
  if (slot === 'crown' || slot === 'galaxyCrown') return { p: P.RW(0, -648), r: P.sway + P.headTilt, m: 1 };
  if (slot === 'earHeadband' || slot === 'kpopEars') return { p: P.RW(0, -610), r: P.sway + P.headTilt, m: 1 };
  if (slot === 'giantBow' || slot === 'newspaperBow') return { p: P.RW(0, -640), r: P.sway + P.headTilt, m: 1 };
  if (slot === 'angelHalo') return { p: P.RW(0, -685), r: P.sway + P.headTilt, m: 1 };
  if (slot === 'capyOrange') return { p: P.RW(0, -650), r: P.sway + P.headTilt, m: 1 };
  if (slot === 'flowerCrown') return { p: P.RW(0, -600), r: P.sway + P.headTilt, m: 1 };
  if (slot === 'mermaidStar') return { p: P.RW(-104, -578), r: P.sway - 0.2, m: 1 };
  if (slot === 'necklace' || slot === 'beadsCollar') return { p: P.RW(0, -318), r: P.sway, m: 1 };
  if (slot === 'scarf') return { p: P.RW(0, -310), r: P.sway, m: 1 };
  if (slot === 'boa') return { p: P.RW(0, -296), r: P.sway, m: 1 };
  if (slot === 'wings' || slot === 'angelWings' || slot === 'batWings') return { p: P.RW(0, -246), r: P.sway, m: 1 };
  if (slot === 'heroCape') return { p: P.RW(0, -290), r: P.sway, m: 1 };
  if (slot === 'backpack' || slot === 'jetpack') return { p: P.RW(0, -250), r: P.sway, m: 1 };
  if (slot === 'catTail' || slot === 'dragonTail') return { p: P.RW(54, -40), r: P.sway, m: 1 };
  if (slot === 'mermaidTail') return { p: P.RW(0, -84), r: P.sway, m: 1 };
  if (slot === 'origamiCrane') return { p: P.RW(92, -310), r: P.sway, m: 1 };
  if (slot === 'kitty') return { p: P.RW(-42, -135), r: P.sway, m: 1 };
  if (slot === 'heartBag') return { p: P.RW(-110, -86), r: P.sway + 0.08, m: 1 };
  if (slot === 'gloves') return { p: P.RW(P.armR.e.x, P.armR.e.y), r: P.sway + P.aUR + P.aFR, m: 1 };
  if (slot === 'fan' || slot === 'sakuraFan' || slot === 'wand' || slot === 'mic' || slot === 'micGlow' || slot === 'lightstick' || slot === 'knightSword') {
    return { p: P.RW(P.armR.h.x, P.armR.h.y), r: P.sway + (P.aUR + P.aFR) * 0.4, m: 1 };
  }
  if (slot === 'bouquet' || slot === 'balloon' || slot === 'knightShield' || slot === 'pandeiro' || slot === 'paperLantern' || slot === 'wizardBook') {
    return { p: P.RW(P.armL.h.x, P.armL.h.y), r: P.sway, m: 1 };
  }
  if (slot === 'glasses' || slot === 'starGlasses' || slot === 'neonGlasses' || slot === 'carnivalMask' || slot === 'spaceHelmet') {
    return { p: P.RW(0, -490), r: P.sway + P.headTilt, m: 1 };
  }
  return { p: P.RW(-268, -600), r: P.sway - 0.18, m: 1 };
}
