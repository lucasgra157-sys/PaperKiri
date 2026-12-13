import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Download,
  Film,
  Image as ImageIcon,
  Music,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Shirt,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StudioAudio } from './engine/audio';
import { bakeBackgrounds } from './engine/backgrounds';
import { fmtTime, pickMime } from './engine/exporter';
import {
  PAL,
  SpriteBank,
  buildAllSprites,
  clamp,
  clamp01,
  eio,
  mulberry,
  thumbOf,
} from './engine/paperCraft';
import {
  ACC_KEYS,
  DustBit,
  Particle,
  Ring,
  SLOTS,
  STAGES,
  Spark,
  WIN,
  cloneOutfit,
  computePose,
  createDust,
  drawEntering,
  drawExiting,
  drawFinaleBanner,
  drawHairSelectionCards,
  drawParticlesAndFx,
  drawRaysAndDust,
  drawStageLeftRightWidgets,
  randOutfit,
  renderDollCharacter,
  slotEnabled,
  slotIdx,
  stageMetrics,
  targetOf,
} from './engine/renderer';
import { YouTubeKidsSeoPanel } from './components/YouTubeKidsSeoPanel';
import { renderHighCtrThumbnail } from './engine/thumbnailGenerator';
import type {
  AccKey,
  LayoutMode,
  Outfit,
  SlotKey,
  ThumbPalette,
  ThumbPose,
  ThumbTemplate,
  ThumbnailConfig,
} from './engine/types';

type StudioTab = 'timeline' | 'wardrobe' | 'thumbnail' | 'seo' | 'export';

interface SwapAnim {
  slot: SlotKey;
  fromIdx: number | null;
  toIdx: number | null;
  t0: number;
  dur: number;
  sounded: boolean;
}

interface BgFade {
  from: number;
  to: number;
  t0: number;
  dur: number;
}

const NAMES = {
  hair: ['Ondas longas', 'Coque + laço'],
  top: ['Vazada florida', 'Colete kraft', 'Bufante rosa', 'Jaqueta estrelas'],
  bottom: ['Saia longa', 'Pantalona', 'Shorts renda', 'Saia camadas'],
  shoes: ['Sapatilhas', 'Botas kraft', 'Sandálias', 'Bico estrela'],
  acc: {
    hat: 'Chapéu',
    necklace: 'Colar',
    boa: 'Boá',
    gloves: 'Luvas',
    fan: 'Leque',
    glasses: 'Óculos',
    parasol: 'Sombrinha',
  } as Record<AccKey, string>,
  bg: ['Mesa de Artesanato', 'Diorama de Papel', 'Caderno de Kirigami'],
};

const THUMB_PRESETS = [
  { label: 'Transformação!', headline: 'TRANSFORMAÇÃO!', subline: 'DO PAPEL PARA O LOOK REAL!', badge: 'ANTES vs DEPOIS' },
  { label: 'Boneca Mágica', headline: 'BONECA DE PAPEL MÁGICA!', subline: 'VESTINDO LOOK DE PRINCESA', badge: 'DIY KIDS' },
  { label: 'Qual Look?', headline: 'QUAL LOOK VOCÊ PREFERE?', subline: 'COMENTE SUA NOTA DE 0 A 10!', badge: 'DESAFIO KIDS' },
  { label: 'Super Look', headline: 'NOVO LOOK INCRÍVEL!', subline: 'RECORTA E MONTA PASSO A PASSO', badge: 'NOVO VÍDEO!' },
];

function slotColors(slot: SlotKey, o: Outfit): string[] {
  if (slot === 'hair') return o.hair === 1 ? [PAL.blonde, PAL.gold, PAL.red] : [PAL.brown, PAL.brownD, PAL.gold];
  if (slot === 'top')
    return [
      [PAL.white, PAL.mint, PAL.pink],
      [PAL.kraft, PAL.gold, PAL.butter],
      [PAL.pink, PAL.sky, PAL.white],
      [PAL.navy, PAL.gold, PAL.white],
    ][o.top];
  if (slot === 'bottom')
    return [
      [PAL.pink, PAL.gold, PAL.white],
      [PAL.sky, PAL.skyD, PAL.white],
      [PAL.kraft, PAL.butter, PAL.white],
      [PAL.butter, PAL.mint, PAL.pink],
    ][o.bottom];
  if (slot === 'shoeL' || slot === 'shoeR')
    return [
      [PAL.white, PAL.red, PAL.pink],
      [PAL.kraft, PAL.gold, PAL.butter],
      [PAL.sky, PAL.skyD, PAL.gold],
      [PAL.navy, PAL.gold, PAL.white],
    ][o.shoes];
  return [PAL.gold, PAL.pink, PAL.white];
}

function stageIndexAt(t: number): number {
  let i = 0;
  for (let k = 0; k < STAGES.length; k++) if (t >= STAGES[k].t) i = k;
  return i;
}

export default function App() {
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>('timeline');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('youtube16x9');
  const [stagePreview, setStagePreview] = useState<'animation' | 'thumbnail'>('animation');

  const [playing, setPlaying] = useState(true);
  const [autoMode, setAutoMode] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [bgIdx, setBgIdx] = useState(0);
  const [outfit, setOutfit] = useState<Outfit>({
    hair: 0,
    top: 0,
    bottom: 0,
    shoes: 0,
    acc: {
      hat: true,
      necklace: true,
      boa: true,
      gloves: true,
      fan: false,
      glasses: false,
      parasol: false,
    },
  });

  const [soundOn, setSoundOn] = useState(true);
  const [musicVol, setMusicVol] = useState(55);
  const [sfxVol, setSfxVol] = useState(80);
  const [trackName, setTrackName] = useState('Música do ateliê (gerada)');
  const [hasCustomTrack, setHasCustomTrack] = useState(false);

  const [durSel, setDurSel] = useState(60);
  const [fpsSel, setFpsSel] = useState(30);
  const [includeAudio, setIncludeAudio] = useState(true);
  const [recPhase, setRecPhase] = useState<'rec' | 'stopping' | 'conv' | null>(null);
  const [recLabel, setRecLabel] = useState('');
  const [recProgress, setRecProgress] = useState(0);
  const [recElapsed, setRecElapsed] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('kirigami-doll.mp4');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [thumbCfg, setThumbCfg] = useState<ThumbnailConfig>({
    format: 'youtube16x9',
    template: 'transform',
    palette: 'sunny',
    pose: 'star',
    headline: 'TRANSFORMAÇÃO!',
    subline: 'DO PAPEL PARA O LOOK REAL!',
    badgeText: 'DIY KIDS',
    stickerOutline: true,
    showBeforeDoll: true,
    showScissors: true,
  });

  // Refs for mutable animation loop
  const sprRef = useRef<SpriteBank | null>(null);
  const bgsRef = useRef<HTMLCanvasElement[]>([]);
  const dustRef = useRef<DustBit[]>([]);
  const audioRef = useRef<StudioAudio>(new StudioAudio());

  const simRef = useRef({
    t: 0,
    cycle: 0,
    amb: 0,
    playing: true,
    auto: true,
    speed: 1,
    scrubbing: false,
    seed: 987654321,
    bg: 0,
    layout: 'youtube16x9' as LayoutMode,
    outfit: cloneOutfit(outfit),
    prevOutfit: null as Outfit | null,
    exits: [] as { slot: SlotKey; idx: number }[],
    swaps: [] as SwapAnim[],
    bgFade: null as BgFade | null,
    fitOv: {} as Partial<Record<SlotKey, number>>,
    particles: [] as Particle[],
    rings: [] as Ring[],
    sparks: [] as Spark[],
    spawnAcc: 0,
    lastGust: 0,
    lastSpark: 0,
  });

  const recRef = useRef({
    phase: null as 'rec' | 'stopping' | 'conv' | null,
    dur: 60,
    fps: 30,
    elapsed: 0,
    chunks: [] as Blob[],
    recorder: null as MediaRecorder | null,
    stream: null as MediaStream | null,
    mime: '',
    cancelled: false,
    snapshot: null as null | {
      t: number;
      cycle: number;
      outfit: Outfit;
      bg: number;
      playing: boolean;
      auto: boolean;
      speed: number;
      seed: number;
    },
  });

  const toastTimerRef = useRef<number | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  };

  // Precompute UI thumbnails from baked sprites
  const uiThumbs = useMemo(() => {
    if (!ready || !sprRef.current) return null;
    const S = sprRef.current;
    return {
      hair: [thumbOf([S.hairBack0, S.hairFront0], 56), thumbOf([S.hairBack1, S.hairFront1, S.hairBun], 56)],
      top: [
        thumbOf(S.top0, 56),
        thumbOf(S.top1, 56),
        thumbOf([S.top2, S.top2Sleeve], 56),
        thumbOf([S.top3, S.top3SleeveU, S.top3SleeveL], 56),
      ],
      bottom: [thumbOf(S.bot0, 56), thumbOf(S.bot1, 56), thumbOf(S.bot2, 56), thumbOf(S.bot3, 56)],
      shoes: [thumbOf(S.shoe0, 56), thumbOf(S.shoe1, 56), thumbOf(S.shoe2, 56), thumbOf(S.shoe3, 56)],
      acc: {
        hat: thumbOf(S.hat, 48),
        necklace: thumbOf(S.necklace, 48),
        boa: thumbOf(S.boa, 48),
        gloves: thumbOf(S.gloves, 48),
        fan: thumbOf(S.fan, 48),
        glasses: thumbOf(S.glasses, 48),
        parasol: thumbOf(S.parasol, 48),
      } as Record<AccKey, string>,
    };
  }, [ready]);

  const [bgThumbs, setBgThumbs] = useState<string[]>([]);

  const rebuildBackgrounds = (mode: LayoutMode) => {
    const bgs = bakeBackgrounds(mode);
    bgsRef.current = bgs;
    const m = stageMetrics(mode);
    dustRef.current = createDust(m.cw, m.ch);
    const previews = bgs.map((bg) => {
      const c = document.createElement('canvas');
      c.width = mode === 'youtube16x9' ? 128 : 72;
      c.height = mode === 'youtube16x9' ? 72 : 128;
      c.getContext('2d')!.drawImage(bg, 0, 0, c.width, c.height);
      return c.toDataURL();
    });
    setBgThumbs(previews);
  };

  // Init sprites + backgrounds + fonts
  useEffect(() => {
    const sprites = buildAllSprites();
    sprRef.current = sprites;
    rebuildBackgrounds('youtube16x9');
    audioRef.current.bindPlayingCheck(() => simRef.current.playing);
    setReady(true);

    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('800 90px "Baloo 2"'), document.fonts.load('600 40px Caveat')])
        .then(() => {
          sprRef.current = buildAllSprites();
          rebuildBackgrounds(simRef.current.layout);
        })
        .catch(() => {});
    }

    const onPointer = () => audioRef.current.ensure();
    window.addEventListener('pointerdown', onPointer);
    return () => window.removeEventListener('pointerdown', onPointer);
  }, []);

  // Re-render thumbnail preview whenever config, outfit, or tab changes
  useEffect(() => {
    if (!ready || !sprRef.current || !thumbCanvasRef.current) return;
    renderHighCtrThumbnail(thumbCanvasRef.current, sprRef.current, outfit, thumbCfg);
  }, [ready, outfit, thumbCfg, stagePreview, activeTab]);

  // Sync layout mode change
  const handleLayoutChange = (mode: LayoutMode) => {
    setLayoutMode(mode);
    simRef.current.layout = mode;
    simRef.current.bgFade = null;
    rebuildBackgrounds(mode);
    setThumbCfg((prev) => ({ ...prev, format: mode }));
    showToast(mode === 'youtube16x9' ? 'Formato YouTube Kids 1920 × 1080 ativado' : 'Formato Shorts 1080 × 1920 ativado');
  };

  const spawnConfetti = (x: number, y: number, n: number, cols: string[], spread: number, up: number) => {
    const sim = simRef.current;
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      sim.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * spread,
        vy: -Math.random() * up - 60,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 8,
        w: 8 + r * 14,
        h: 6 + Math.random() * 10,
        col: cols[Math.floor(Math.random() * cols.length)],
        shape: Math.random() < 0.5 ? 'rect' : 'tri',
        life: 0,
        ttl: 1.6 + Math.random() * 1.2,
        g: 340,
        fl: Math.random() * 6,
      });
    }
  };

  const celebrate = (x: number, y: number, n: number) => {
    const sim = simRef.current;
    const shapes = ['heart', 'star', 'flower', 'bird', 'rect', 'tri'];
    const cols = [PAL.pink, PAL.red, PAL.gold, PAL.mint, PAL.sky, PAL.white, PAL.butter];
    for (let i = 0; i < n; i++) {
      sim.particles.push({
        x: x + (Math.random() - 0.5) * 160,
        y: y + (Math.random() - 0.5) * 120,
        vx: (Math.random() - 0.5) * 260,
        vy: -Math.random() * 260 - 80,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 5,
        w: 14 + Math.random() * 16,
        h: 10 + Math.random() * 10,
        col: cols[Math.floor(Math.random() * cols.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        life: 0,
        ttl: 2.6 + Math.random() * 2,
        g: 130,
        fl: Math.random() * 6,
      });
    }
  };

  const burstAt = (pt: { x: number; y: number }, cols: string[]) => {
    const sim = simRef.current;
    spawnConfetti(pt.x, pt.y, 14, cols, 420, 240);
    sim.rings.push({ x: pt.x, y: pt.y, life: 0, ttl: 0.55 });
    for (let i = 0; i < 5; i++) {
      sim.sparks.push({
        x: pt.x + (Math.random() - 0.5) * 170,
        y: pt.y + (Math.random() - 0.5) * 150,
        life: 0,
        ttl: 0.6 + Math.random() * 0.3,
        rot: Math.random() * 3,
        size: 10 + Math.random() * 10,
      });
    }
  };

  // Main animation loop
  useEffect(() => {
    if (!ready) return;
    let rafId = 0;
    let lastNow = performance.now();
    let uiLast = 0;

    const slotPhase = (slot: SlotKey) => {
      const sim = simRef.current;
      if (!slotEnabled(slot, sim.outfit)) return 'off';
      const w = WIN[slot];
      if (sim.t < w[0]) return 'pre';
      if (sim.t < w[1]) return 'in';
      return 'on';
    };

    const swapFor = (slot: SlotKey) => {
      const sw = simRef.current.swaps;
      for (let i = 0; i < sw.length; i++) if (sw[i].slot === slot) return sw[i];
      return null;
    };

    const wob = (slot: SlotKey) => {
      const sim = simRef.current;
      let tau = sim.t - WIN[slot][1];
      const ov = sim.fitOv[slot];
      if (ov !== undefined) tau = Math.min(tau, sim.amb - ov);
      if (tau < 0 || tau > 3) return { r: 0, s: 1 };
      return { r: Math.sin(tau * 9) * 0.1 * Math.exp(-2.2 * tau), s: 1 + 0.07 * Math.sin(tau * 7) * Math.exp(-3 * tau) };
    };

    const rollover = () => {
      const sim = simRef.current;
      sim.cycle++;
      sim.prevOutfit = cloneOutfit(sim.outfit);
      sim.exits = [];
      for (const sl of SLOTS) {
        if (slotEnabled(sl, sim.prevOutfit)) sim.exits.push({ slot: sl, idx: slotIdx(sl, sim.prevOutfit) });
      }
      sim.outfit = randOutfit(mulberry(sim.seed + sim.cycle * 7919));
      const nextBg = (sim.bg + 1) % 3;
      sim.bgFade = { from: sim.bg, to: nextBg, t0: sim.amb, dur: 1.1 };
      sim.bg = nextBg;
      sim.t = 0;
      sim.fitOv = {};
      sim.swaps = [];
      audioRef.current.rustle(0.7);
      setOutfit(cloneOutfit(sim.outfit));
      setBgIdx(nextBg);
    };

    const fireEvents = (prev: number, cur: number) => {
      if (cur < prev || cur - prev > 1.5) return;
      const sim = simRef.current;
      const m = stageMetrics(sim.layout);
      const P = computePose(cur, sim.amb, sim.cycle, m.rootX, m.rootY, m.scale);

      for (const slot of SLOTS) {
        const et = WIN[slot][1];
        if (prev < et && et <= cur && slotEnabled(slot, sim.outfit)) {
          const tgt = targetOf(P, slot);
          if (slot === 'shoeL' || slot === 'shoeR') {
            audioRef.current.rustle(0.8);
            audioRef.current.pop(0.7);
          } else if (ACC_KEYS.includes(slot as AccKey)) {
            audioRef.current.sparkle();
            audioRef.current.pop(0.6);
          } else {
            audioRef.current.rustle(1);
            audioRef.current.pop(1);
          }
          burstAt(tgt.p, slotColors(slot, sim.outfit));
        }
      }

      if (prev < 0.35 && 0.35 <= cur) {
        audioRef.current.rustle(0.7);
        spawnConfetti(m.rootX, m.groundY - 260, 10, [PAL.white, PAL.butter, PAL.pink], 300, 180);
      }
      if (prev < 5.35 && 5.35 <= cur) audioRef.current.snip();
      if (prev < 39.0 && 39.0 <= cur) {
        audioRef.current.click();
        const tl = targetOf(P, 'shoeL');
        const tr = targetOf(P, 'shoeR');
        sim.rings.push({ x: tl.p.x, y: tl.p.y, life: 0, ttl: 0.5 });
        sim.rings.push({ x: tr.p.x, y: tr.p.y, life: 0, ttl: 0.5 });
        for (let i = 0; i < 6; i++) {
          sim.sparks.push({
            x: m.rootX + (Math.random() - 0.5) * 260,
            y: m.groundY - 50 + (Math.random() - 0.5) * 90,
            life: 0,
            ttl: 0.7,
            rot: Math.random() * 3,
            size: 12,
          });
        }
      }
      if (prev < 49.6 && 49.6 <= cur) audioRef.current.whoosh();
      if (prev < 52.4 && 52.4 <= cur) {
        audioRef.current.tada();
        celebrate(m.rootX, m.rootY - 120, 24);
        celebrate(m.rootX - 240, m.rootY - 300, 12);
        celebrate(m.rootX + 240, m.rootY - 300, 12);
      }
      if (prev < 55.5 && 55.5 <= cur) {
        audioRef.current.thud(1);
        spawnConfetti(m.rootX, m.groundY, 12, [PAL.gold, PAL.white, PAL.pink], 320, 160);
      }
      if (prev < 57.1 && 57.1 <= cur) audioRef.current.thud(0.6);
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const raw = Math.max(0, (now - lastNow) / 1000);
      lastNow = now;
      const dt = Math.min(0.05, raw);
      const sim = simRef.current;
      const SPR = sprRef.current;
      const cv = stageCanvasRef.current;
      if (!SPR || !cv) return;

      const m = stageMetrics(sim.layout);
      if (cv.width !== m.cw || cv.height !== m.ch) {
        cv.width = m.cw;
        cv.height = m.ch;
      }
      const cx = cv.getContext('2d')!;

      const perf = performance.now() / 1000;
      for (let i = sim.swaps.length - 1; i >= 0; i--) {
        if (perf >= sim.swaps[i].t0 + sim.swaps[i].dur) {
          sim.fitOv[sim.swaps[i].slot] = sim.amb;
          sim.swaps.splice(i, 1);
        }
      }

      if (recRef.current.phase === 'rec') {
        recRef.current.elapsed += Math.min(0.1, raw);
      }

      if (sim.playing) {
        sim.amb += dt;
        if (!sim.scrubbing) {
          const prev = sim.t;
          sim.t += dt * sim.speed;
          fireEvents(prev, sim.t);
          if (recRef.current.phase === 'rec' && recRef.current.elapsed >= recRef.current.dur) {
            sim.t = Math.min(sim.t, 60);
            recRef.current.phase = 'stopping';
            setRecPhase('stopping');
            try {
              recRef.current.recorder?.stop();
            } catch {
              // handled by onstop
            }
          } else if (sim.t >= 60) {
            if (sim.auto || recRef.current.phase === 'rec') rollover();
            else sim.t = 60;
          }
        }

        const rate = sim.t < 5 ? 5 : sim.t > 48 ? 9 : 0.5;
        sim.spawnAcc += dt * rate;
        const shapes = ['rect', 'tri', 'rect', 'heart', 'star'];
        const cols = [PAL.pink, PAL.gold, PAL.mint, PAL.sky, PAL.white, PAL.butter];
        while (sim.spawnAcc > 1) {
          sim.spawnAcc -= 1;
          sim.particles.push({
            x: Math.random() * m.cw,
            y: -30,
            vx: (Math.random() - 0.5) * 40,
            vy: 40 + Math.random() * 50,
            rot: Math.random() * 6.28,
            vr: (Math.random() - 0.5) * 3,
            w: 7 + Math.random() * 10,
            h: 6 + Math.random() * 8,
            col: cols[Math.floor(Math.random() * cols.length)],
            shape: shapes[Math.floor(Math.random() * shapes.length)],
            life: 0,
            ttl: 9,
            g: 8,
            fl: Math.random() * 6,
          });
        }
        if (sim.amb - sim.lastGust > 8) {
          sim.lastGust = sim.amb;
          for (let g = 0; g < 7; g++) {
            sim.particles.push({
              x: Math.random() * m.cw,
              y: -30,
              vx: (Math.random() - 0.5) * 40,
              vy: 40 + Math.random() * 50,
              rot: Math.random() * 6.28,
              vr: (Math.random() - 0.5) * 3,
              w: 8 + Math.random() * 9,
              h: 6 + Math.random() * 7,
              col: cols[Math.floor(Math.random() * cols.length)],
              shape: shapes[Math.floor(Math.random() * shapes.length)],
              life: 0,
              ttl: 9,
              g: 8,
              fl: Math.random() * 6,
            });
          }
          audioRef.current.rustle(0.22);
        }
        if (sim.t > 48 && sim.amb - sim.lastSpark > 1.1) {
          sim.lastSpark = sim.amb;
          sim.sparks.push({
            x: m.rootX + (Math.random() - 0.5) * 560 * m.scale,
            y: m.rootY - 400 * m.scale + Math.random() * 800 * m.scale,
            life: 0,
            ttl: 0.7,
            rot: Math.random() * 3,
            size: 9 + Math.random() * 9,
          });
        }

        for (let i = sim.particles.length - 1; i >= 0; i--) {
          const p = sim.particles[i];
          p.life += dt;
          p.vy += p.g * dt;
          p.vx *= 0.995;
          p.x += p.vx * dt + Math.sin(p.life * 3 + p.fl) * 22 * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
          if (p.life > p.ttl || p.y > m.ch + 80) sim.particles.splice(i, 1);
        }
        if (sim.particles.length > 260) sim.particles.splice(0, sim.particles.length - 260);
        for (let i = sim.rings.length - 1; i >= 0; i--) {
          sim.rings[i].life += dt;
          if (sim.rings[i].life > sim.rings[i].ttl) sim.rings.splice(i, 1);
        }
        for (let i = sim.sparks.length - 1; i >= 0; i--) {
          sim.sparks[i].life += dt;
          if (sim.sparks[i].life > sim.sparks[i].ttl) sim.sparks.splice(i, 1);
        }
      }

      // Draw frame
      const bgs = bgsRef.current;
      if (bgs.length === 3) {
        if (sim.bgFade) {
          const bf = sim.bgFade;
          const p = clamp01((sim.amb - bf.t0) / bf.dur);
          cx.drawImage(bgs[bf.from], 0, 0);
          if (p >= 1) {
            sim.bgFade = null;
            cx.drawImage(bgs[sim.bg], 0, 0);
          } else {
            const e = eio(p);
            const wp = e * (m.cw + 240);
            cx.save();
            const clip = new Path2D();
            clip.moveTo(0, 0);
            clip.lineTo(wp, 0);
            clip.lineTo(wp - 240, m.ch);
            clip.lineTo(0, m.ch);
            clip.closePath();
            cx.clip(clip);
            cx.drawImage(bgs[bf.to], 0, 0);
            cx.restore();
            const edge = new Path2D();
            edge.moveTo(wp, 0);
            edge.lineTo(wp - 240, m.ch);
            edge.lineTo(wp - 330, m.ch);
            edge.lineTo(wp - 90, 0);
            edge.closePath();
            const eg = cx.createLinearGradient(wp - 330, 0, wp, 0);
            eg.addColorStop(0, 'rgba(70,45,20,0)');
            eg.addColorStop(0.8, 'rgba(70,45,20,0.22)');
            eg.addColorStop(1, 'rgba(255,255,250,0.5)');
            cx.fillStyle = eg;
            cx.fill(edge);
          }
        } else {
          cx.drawImage(bgs[sim.bg], 0, 0);
        }
      }

      drawRaysAndDust(cx, m.cw, m.ch, sim.amb, dustRef.current);

      if (sim.layout === 'youtube16x9') {
        drawStageLeftRightWidgets(cx, SPR, sim.outfit, sim.t);
      }

      const P = computePose(sim.t, sim.amb, sim.cycle, m.rootX, m.rootY, m.scale);

      // Ground shadow
      const gs = Math.max(0.5, 1 + P.hopY / 500) * m.scale;
      const gx = m.rootX + (P.spinP > 0 && P.spinP < 1 ? Math.sin(P.spinAng) * 30 * m.scale : 0);
      cx.save();
      cx.translate(gx, m.groundY);
      cx.scale(1, 0.26);
      const sg = cx.createRadialGradient(0, 0, 20, 0, 0, 260 * gs);
      sg.addColorStop(0, `rgba(60,40,20,${(0.3 * Math.min(1, gs / m.scale)).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(60,40,20,0)');
      cx.fillStyle = sg;
      cx.beginPath();
      cx.arc(0, 0, 260 * gs, 0, Math.PI * 2);
      cx.fill();
      cx.restore();

      renderDollCharacter(
        cx,
        SPR,
        P,
        sim.outfit,
        {
          hairOn: slotPhase('hair') === 'on' && !swapFor('hair'),
          topOn: slotPhase('top') === 'on' && !swapFor('top'),
          botOn: slotPhase('bottom') === 'on' && !swapFor('bottom'),
          shoeLOn: slotPhase('shoeL') === 'on' && !swapFor('shoeL'),
          shoeROn: slotPhase('shoeR') === 'on' && !swapFor('shoeR'),
          accOn: (k) => slotPhase(k) === 'on' && !swapFor(k),
          wob,
        },
        sim.t,
        sim.amb
      );

      if (sim.cycle > 0 && sim.t < 1.5) {
        for (const ex of sim.exits) {
          drawExiting(cx, SPR, ex.slot, ex.idx, clamp01(sim.t / 1.4), targetOf(P, ex.slot), m.scale, sim.layout);
        }
      }

      for (const slot of SLOTS) {
        const sw = swapFor(slot);
        if (sw) {
          const p = (perf - sw.t0) / sw.dur;
          const tgt = targetOf(P, sw.slot);
          if (p < 0) {
            if (sw.fromIdx !== null) {
              // drawPieceGroup at tgt
              drawExiting(cx, SPR, sw.slot, sw.fromIdx, 0, tgt, m.scale, sim.layout);
            }
          } else {
            if (sw.fromIdx !== null && p < 0.55) {
              drawExiting(cx, SPR, sw.slot, sw.fromIdx, clamp01(p / 0.55), tgt, m.scale, sim.layout);
            }
            if (sw.toIdx !== null && p > 0.4) {
              drawEntering(cx, SPR, sw.slot, sw.toIdx, clamp01((p - 0.4) / 0.6), tgt, m.scale, sim.layout);
            }
            if (!sw.sounded && p > 0.9) {
              sw.sounded = true;
              if (sw.toIdx !== null) {
                audioRef.current.pop(0.8);
                burstAt(tgt.p, slotColors(sw.slot, sim.outfit));
              }
            }
          }
          continue;
        }
        if (slotPhase(slot) === 'in') {
          const w = WIN[slot];
          const p = clamp01((sim.t - w[0]) / (w[1] - w[0]));
          drawEntering(cx, SPR, slot, slotIdx(slot, sim.outfit), p, targetOf(P, slot), m.scale, sim.layout);
        }
      }

      drawHairSelectionCards(cx, SPR, sim.t, sim.amb, sim.outfit.hair, sim.layout);
      drawParticlesAndFx(cx, sim.particles, sim.rings, sim.sparks);
      drawFinaleBanner(cx, SPR, sim.t, m.cw, m.ch, m.scale);

      if (now - uiLast > 140) {
        uiLast = now;
        if (!sim.scrubbing) setCurrentTime(sim.t);
        setStageIdx(stageIndexAt(sim.t));
        if (recRef.current.phase === 'rec') {
          setRecElapsed(recRef.current.elapsed);
          setRecProgress(clamp01(recRef.current.elapsed / recRef.current.dur));
          setRecLabel(`Gravando animação… ${fmtTime(recRef.current.elapsed)} / ${fmtTime(recRef.current.dur)}`);
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [ready]);

  // Actions
  const pushSwap = (slot: SlotKey, fromIdx: number | null, toIdx: number | null, delay = 0) => {
    const sw = simRef.current.swaps;
    for (let i = sw.length - 1; i >= 0; i--) if (sw[i].slot === slot) sw.splice(i, 1);
    sw.push({ slot, fromIdx, toIdx, t0: performance.now() / 1000 + delay, dur: 0.95, sounded: false });
    audioRef.current.rustle(0.5);
  };

  const slotPhaseNow = (slot: SlotKey) => {
    const sim = simRef.current;
    if (!slotEnabled(slot, sim.outfit)) return 'off';
    const w = WIN[slot];
    if (sim.t < w[0]) return 'pre';
    if (sim.t < w[1]) return 'in';
    return 'on';
  };

  const handleSetSlot = (slot: 'hair' | 'top' | 'bottom' | 'shoes', val: number) => {
    audioRef.current.uiTick();
    const sim = simRef.current;
    const old = sim.outfit[slot];
    sim.outfit[slot] = val;
    if (slot === 'shoes') {
      if (slotPhaseNow('shoeL') === 'on') pushSwap('shoeL', old, val, 0);
      if (slotPhaseNow('shoeR') === 'on') pushSwap('shoeR', old, val, 0.12);
    } else if (slotPhaseNow(slot) === 'on') {
      pushSwap(slot, old, val, 0);
    }
    setOutfit(cloneOutfit(sim.outfit));
  };

  const handleToggleAcc = (key: AccKey) => {
    audioRef.current.uiTick();
    const sim = simRef.current;
    const wasOn = sim.outfit.acc[key];
    sim.outfit.acc[key] = !wasOn;
    if (sim.t >= WIN[key][1]) {
      pushSwap(key, wasOn ? 0 : null, wasOn ? null : 0, 0);
    }
    setOutfit(cloneOutfit(sim.outfit));
  };

  const handleSetBg = (idx: number) => {
    audioRef.current.uiTick();
    const sim = simRef.current;
    if (idx !== sim.bg) {
      sim.bgFade = { from: sim.bg, to: idx, t0: sim.amb, dur: 1.1 };
      audioRef.current.fold();
    }
    sim.bg = idx;
    setBgIdx(idx);
  };

  const handleTogglePlay = () => {
    audioRef.current.uiTick();
    const sim = simRef.current;
    if (!sim.playing && sim.t >= 60 && !sim.auto) {
      handleRestart();
      return;
    }
    sim.playing = !sim.playing;
    setPlaying(sim.playing);
    audioRef.current.musicDuck(!sim.playing);
  };

  const handleRestart = () => {
    const sim = simRef.current;
    sim.t = 0;
    sim.cycle = 0;
    sim.prevOutfit = null;
    sim.exits = [];
    sim.swaps = [];
    sim.fitOv = {};
    sim.particles = [];
    sim.rings = [];
    sim.sparks = [];
    sim.playing = true;
    setPlaying(true);
    setCurrentTime(0);
    setStageIdx(0);
    audioRef.current.musicDuck(false);
  };

  const handleRandomLook = () => {
    const sim = simRef.current;
    sim.seed = (Math.random() * 1e9) | 0;
    sim.outfit = randOutfit(mulberry(sim.seed));
    setOutfit(cloneOutfit(sim.outfit));
    handleRestart();
    showToast('Look aleatório recortado!');
  };

  const handleJumpTo = (t: number) => {
    const sim = simRef.current;
    sim.t = clamp(t, 0, 60);
    sim.fitOv = {};
    setCurrentTime(sim.t);
    setStageIdx(stageIndexAt(sim.t));
  };

  const handlePrevStage = () => {
    const i = stageIndexAt(simRef.current.t);
    if (simRef.current.t - STAGES[i].t > 0.8 || i === 0) handleJumpTo(STAGES[i].t);
    else handleJumpTo(STAGES[i - 1].t);
  };

  const handleNextStage = () => {
    const i = stageIndexAt(simRef.current.t);
    if (i < 6) handleJumpTo(STAGES[i + 1].t + 0.01);
    else handleJumpTo(0);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    audioRef.current.setSound(next);
  };

  const handleDownloadThumbnail = (res: 'hd' | 'yt720') => {
    if (!sprRef.current) return;
    const temp = document.createElement('canvas');
    renderHighCtrThumbnail(temp, sprRef.current, outfit, thumbCfg);
    let outCanvas = temp;
    if (res === 'yt720' && thumbCfg.format === 'youtube16x9') {
      const c720 = document.createElement('canvas');
      c720.width = 1280;
      c720.height = 720;
      const tctx = c720.getContext('2d')!;
      tctx.imageSmoothingQuality = 'high';
      tctx.drawImage(temp, 0, 0, 1280, 720);
      outCanvas = c720;
    }
    const url = outCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `thumbnail-kirigami-${outCanvas.width}x${outCanvas.height}.png`;
    a.click();
    audioRef.current.sparkle();
    showToast(`Thumbnail ${outCanvas.width}×${outCanvas.height} PNG baixada!`);
  };

  // Video export
  const codecMime = useMemo(() => pickMime(), []);
  const startExport = () => {
    if (recRef.current.phase) return;
    const cv = stageCanvasRef.current;
    if (!cv || typeof MediaRecorder === 'undefined' || !cv.captureStream) {
      showToast('Gravação não suportada neste navegador.');
      return;
    }
    if (stagePreview !== 'animation') setStagePreview('animation');
    audioRef.current.ensure();
    if (!codecMime) {
      showToast('Nenhum formato de vídeo suportado.');
      return;
    }

    const sim = simRef.current;
    recRef.current.snapshot = {
      t: sim.t,
      cycle: sim.cycle,
      outfit: cloneOutfit(sim.outfit),
      bg: sim.bg,
      playing: sim.playing,
      auto: sim.auto,
      speed: sim.speed,
      seed: sim.seed,
    };
    recRef.current.dur = durSel;
    recRef.current.fps = fpsSel;
    recRef.current.elapsed = 0;
    recRef.current.chunks = [];
    recRef.current.cancelled = false;
    recRef.current.mime = codecMime;

    sim.speed = durSel < 60 ? 60 / durSel : 1;
    sim.auto = true;
    setAutoMode(true);
    handleRestart();

    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);

    const stream = cv.captureStream(fpsSel);
    if (includeAudio && audioRef.current.recDest) {
      for (const tr of audioRef.current.recDest.stream.getAudioTracks()) stream.addTrack(tr);
    }
    recRef.current.stream = stream;

    const bitrate = durSel <= 60 ? (fpsSel === 60 ? 14000000 : 9000000) : durSel <= 180 ? 8000000 : 6000000;
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType: codecMime, videoBitsPerSecond: bitrate, audioBitsPerSecond: 128000 });
    } catch {
      recorder = new MediaRecorder(stream, { mimeType: codecMime });
    }
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size) recRef.current.chunks.push(ev.data);
    };
    recorder.onstop = () => {
      recRef.current.stream?.getVideoTracks().forEach((vt) => vt.stop());
      const cancelled = recRef.current.cancelled;
      const blob = new Blob(recRef.current.chunks, { type: recRef.current.mime.split(';')[0] });
      recRef.current.chunks = [];
      recRef.current.recorder = null;
      recRef.current.stream = null;

      const snap = recRef.current.snapshot;
      if (snap) {
        sim.t = snap.t;
        sim.cycle = snap.cycle;
        sim.outfit = snap.outfit;
        sim.bg = snap.bg;
        sim.auto = snap.auto;
        sim.speed = snap.speed;
        sim.seed = snap.seed;
        sim.playing = snap.playing;
        setOutfit(cloneOutfit(snap.outfit));
        setBgIdx(snap.bg);
        setAutoMode(snap.auto);
        setPlaying(snap.playing);
      }
      recRef.current.snapshot = null;
      recRef.current.phase = null;
      setRecPhase(null);

      if (cancelled) {
        showToast('Gravação cancelada.');
        return;
      }
      if (blob.size < 2000) {
        showToast('A gravação ficou vazia — tente novamente.');
        return;
      }

      const url = URL.createObjectURL(blob);
      const ext = recRef.current.mime.includes('mp4') ? 'mp4' : 'webm';
      const name = `kirigami-${layoutMode === 'youtube16x9' ? '1920x1080' : '1080x1920'}-${recRef.current.dur}s.${ext}`;
      setDownloadUrl(url);
      setDownloadName(name);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      showToast(`Vídeo ${name} pronto!`);
    };

    recRef.current.recorder = recorder;
    recRef.current.phase = 'rec';
    setRecPhase('rec');
    setRecLabel('Gravando animação…');
    setRecProgress(0);
    setRecElapsed(0);
    recorder.start(1000);
    showToast(`Gravando ${fmtTime(durSel)} em ${layoutMode === 'youtube16x9' ? '1920×1080' : '1080×1920'} — mantenha a aba visível`);
  };

  const cancelExport = () => {
    if (recRef.current.phase === 'rec') {
      recRef.current.cancelled = true;
      recRef.current.phase = 'stopping';
      setRecPhase('stopping');
      try {
        recRef.current.recorder?.stop();
      } catch {
        // ignore
      }
    }
  };

  const activeDimLabel =
    stagePreview === 'thumbnail'
      ? thumbCfg.format === 'youtube16x9'
        ? '1920 × 1080 · Thumbnail YouTube 16:9'
        : '1080 × 1920 · Capa Shorts 9:16'
      : layoutMode === 'youtube16x9'
        ? '1920 × 1080 · Canal Kids YouTube 16:9'
        : '1080 × 1920 · Shorts / Reels 9:16';

  const isWideFrame =
    stagePreview === 'thumbnail' ? thumbCfg.format === 'youtube16x9' : layoutMode === 'youtube16x9';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar: Clean 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-[#C9A26B] bg-[#FFFBF2]/95 backdrop-blur-sm">
        <div className="max-w-[1460px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('timeline');
            }}
            className="font-display text-2xl font-extrabold tracking-tight text-[#4A3826] whitespace-nowrap shrink-0"
          >
            Kirigami <span className="text-[#D9484B]">Doll</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-bold text-[#7A6244]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('timeline');
                setStagePreview('animation');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'timeline'
                  ? 'border-[#D9484B] text-[#4A3826]'
                  : 'border-transparent hover:text-[#4A3826]'
              }`}
            >
              Linha do Tempo
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('wardrobe');
                setStagePreview('animation');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'wardrobe'
                  ? 'border-[#D9484B] text-[#4A3826]'
                  : 'border-transparent hover:text-[#4A3826]'
              }`}
            >
              Guarda-roupa
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('thumbnail');
                setStagePreview('thumbnail');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'thumbnail'
                  ? 'border-[#D9484B] text-[#4A3826]'
                  : 'border-transparent hover:text-[#4A3826]'
              }`}
            >
              Thumbnails CTR
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seo')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'seo'
                  ? 'border-[#D9484B] text-[#4A3826]'
                  : 'border-transparent hover:text-[#4A3826]'
              }`}
            >
              SEO Kids
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'export'
                  ? 'border-[#D9484B] text-[#4A3826]'
                  : 'border-transparent hover:text-[#4A3826]'
              }`}
            >
              Som &amp; Exportar
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('export');
                setStagePreview('animation');
              }}
              className="px-4 py-2 text-xs font-extrabold text-[#FFF3E2] bg-[#D9484B] hover:bg-[#C94347] rounded-xl border border-[#A93A3E] shadow-[0_3px_0_#A93A3E] active:translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Exportar Vídeo
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Grid */}
      <main
        id="studio"
        className="max-w-[1460px] w-full mx-auto px-5 py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] gap-6 items-start"
      >
        {/* Left: Stage Column */}
        <section className="flex flex-col items-center gap-3 min-w-0">
          {/* Workspace Format & Mode Toolbar */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 bg-[#FFFBF2] border border-[#D9BE93] rounded-2xl px-4 py-2.5 shadow-sm">
            <div className="flex items-center gap-1 p-1 bg-[#F3E4C8] rounded-xl">
              <button
                type="button"
                onClick={() => handleLayoutChange('youtube16x9')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  layoutMode === 'youtube16x9'
                    ? 'bg-[#33507E] text-[#FFF3E2] shadow-sm'
                    : 'text-[#6A5236] hover:text-[#4A3826]'
                }`}
              >
                YouTube Kids 16:9
              </button>
              <button
                type="button"
                onClick={() => handleLayoutChange('shorts9x16')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  layoutMode === 'shorts9x16'
                    ? 'bg-[#33507E] text-[#FFF3E2] shadow-sm'
                    : 'text-[#6A5236] hover:text-[#4A3826]'
                }`}
              >
                Shorts 9:16
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F3E4C8] rounded-xl">
              <button
                type="button"
                onClick={() => setStagePreview('animation')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stagePreview === 'animation'
                    ? 'bg-[#FFFBF2] text-[#4A3826] shadow-sm'
                    : 'text-[#6A5236] hover:text-[#4A3826]'
                }`}
              >
                Palco Animado
              </button>
              <button
                type="button"
                onClick={() => {
                  setStagePreview('thumbnail');
                  setActiveTab('thumbnail');
                }}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stagePreview === 'thumbnail'
                    ? 'bg-[#D9484B] text-[#FFF3E2] shadow-sm'
                    : 'text-[#6A5236] hover:text-[#4A3826]'
                }`}
              >
                Thumbnail CTR
              </button>
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#6A5236] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoMode}
                  onChange={(e) => {
                    setAutoMode(e.target.checked);
                    simRef.current.auto = e.target.checked;
                  }}
                  className="w-4 h-4 accent-[#5FA383] cursor-pointer"
                />
                Automático
              </label>

              <button
                type="button"
                onClick={handleToggleSound}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  soundOn
                    ? 'bg-[#FFFBF2] border-[#C9A26B] text-[#4A3826] hover:bg-[#F6EAD2]'
                    : 'bg-[#FBEAE6] border-[#A93A3E] text-[#A93A3E]'
                }`}
              >
                {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{soundOn ? 'Som ligado' : 'Sem som'}</span>
              </button>
            </div>
          </div>

          {/* Framed Craft Stage */}
          <div className="relative w-full flex justify-center">
            <div
              className={`relative bg-gradient-to-br from-[#FFF8EA] to-[#F3E4C8] p-3 rounded-2xl border border-[#D9BE93] shadow-[0_24px_60px_rgba(122,82,40,0.24)] transition-all ${
                isWideFrame ? 'w-full max-w-[960px] aspect-video' : 'h-[min(78vh,920px)] aspect-[9/16] max-w-full'
              }`}
            >
              <canvas
                ref={stageCanvasRef}
                width={layoutMode === 'youtube16x9' ? 1920 : 1080}
                height={layoutMode === 'youtube16x9' ? 1080 : 1920}
                className={`w-full h-full rounded-xl bg-[#FAF1E0] ${
                  stagePreview === 'animation' ? 'block' : 'hidden'
                }`}
              />
              <canvas
                ref={thumbCanvasRef}
                width={thumbCfg.format === 'youtube16x9' ? 1920 : 1080}
                height={thumbCfg.format === 'youtube16x9' ? 1080 : 1920}
                className={`w-full h-full rounded-xl bg-[#FFE45E] ${
                  stagePreview === 'thumbnail' ? 'block' : 'hidden'
                }`}
              />

              {recPhase === 'rec' && (
                <div className="absolute top-6 left-6 z-10 inline-flex items-center gap-2 bg-[#3E2A1E]/85 text-[#FFE9DC] font-extrabold text-xs px-3 py-1.5 rounded-full">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A4E] animate-pulse" />
                  <span className="tabular-nums">REC {fmtTime(recElapsed)}</span>
                </div>
              )}

              {!ready && (
                <div className="absolute inset-3 rounded-xl bg-[#FFFBF2] flex flex-col items-center justify-center gap-3 font-display text-lg text-[#7A6244]">
                  <Scissors className="w-8 h-8 text-[#D9484B]" />
                  <span>Recortando papéis…</span>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs font-bold text-[#7A6244] text-center">
            {activeDimLabel} <span aria-hidden="true">·</span> Interface oculta na exportação
          </p>
        </section>

        {/* Right: Studio Craft Panel */}
        <aside className="bg-gradient-to-b from-[#EBD5AE] to-[#DEC294] border border-[#B9945F] rounded-2xl p-4 shadow-[0_20px_48px_rgba(122,82,40,0.22)] lg:sticky lg:top-20 lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto">
          {/* Mobile / Quick Panel Tabs */}
          <div className="grid grid-cols-5 gap-1 p-1 bg-[#D6B785]/60 rounded-xl mb-3">
            {(
              [
                ['timeline', 'Cenas'],
                ['wardrobe', 'Roupas'],
                ['thumbnail', 'Thumbs'],
                ['seo', 'SEO Kids'],
                ['export', 'Exportar'],
              ] as [StudioTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  if (id === 'thumbnail') setStagePreview('thumbnail');
                  else if (id === 'timeline' || id === 'wardrobe') setStagePreview('animation');
                }}
                className={`py-2 px-1 text-[11px] font-extrabold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === id
                    ? 'bg-[#FFFBF2] text-[#4A3826] shadow-sm'
                    : 'text-[#5C4326] hover:bg-[#FFFBF2]/40'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: TIMELINE & SCENES */}
          {activeTab === 'timeline' && (
            <div className="space-y-3">
              <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870]">
                <h2 className="font-display text-base font-bold text-[#4A3826] mb-2.5 flex items-center gap-2">
                  <Play className="w-4 h-4 text-[#D9484B]" /> Linha do tempo
                </h2>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handlePrevStage}
                    title="Cena anterior"
                    className="p-2.5 rounded-xl bg-[#F4E7CF] border border-[#B9945F] text-[#4A3826] hover:brightness-105 cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#33507E] text-[#FFF3E2] font-extrabold text-sm border border-[#24395C] shadow-[0_3px_0_#24395C] active:translate-y-0.5 cursor-pointer"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{playing ? 'Pausar' : 'Reproduzir'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStage}
                    title="Próxima cena"
                    className="p-2.5 rounded-xl bg-[#F4E7CF] border border-[#B9945F] text-[#4A3826] hover:brightness-105 cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-2.5">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-dashed border-[#B9945F] text-xs font-extrabold text-[#4A3826] hover:bg-[#F6EAD2] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
                  </button>
                  <button
                    type="button"
                    onClick={handleRandomLook}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#F6DFA0] border border-[#C08F2F] text-xs font-extrabold text-[#4A3826] shadow-[0_2px_0_#C08F2F] cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" /> Look Aleatório
                  </button>
                </div>

                <div className="mt-3">
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={0.01}
                    value={currentTime}
                    onChange={(e) => {
                      simRef.current.scrubbing = true;
                      handleJumpTo(parseFloat(e.target.value));
                    }}
                    onMouseUp={() => {
                      simRef.current.scrubbing = false;
                    }}
                    onTouchEnd={() => {
                      simRef.current.scrubbing = false;
                    }}
                    className="w-full timeline-range"
                    aria-label="Posição da linha do tempo"
                  />
                  <div className="flex items-center justify-between text-xs font-bold text-[#7A6244] mt-1">
                    <span className="tabular-nums">{fmtTime(currentTime)} / 01:00</span>
                    <span className="text-[#33507E] font-extrabold">{STAGES[stageIdx].n}</span>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 mt-2.5">
                  {STAGES.map((st, idx) => (
                    <button
                      key={st.t}
                      type="button"
                      onClick={() => handleJumpTo(st.t + 0.01)}
                      title={st.n}
                      className={`py-1.5 px-0.5 rounded-lg border text-center transition-colors cursor-pointer ${
                        idx === stageIdx
                          ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                          : 'bg-[#F7ECD6] border-[#C9A870] text-[#7A6244] hover:bg-[#FBF3DC]'
                      }`}
                    >
                      <span className="block font-display text-xs leading-none">{idx + 1}</span>
                      <span className="block text-[8px] font-extrabold truncate mt-0.5">{st.s}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870]">
                <h2 className="font-display text-base font-bold text-[#4A3826] mb-2.5 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#D9484B]" /> Cenário de papel
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  {NAMES.bg.map((name, idx) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handleSetBg(idx)}
                      className={`p-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                        bgIdx === idx
                          ? 'border-[#33507E] ring-2 ring-[#33507E]/30 bg-[#EAF1F9]'
                          : 'border-[#C9A870] bg-[#FFFDF6] hover:border-[#C08F2F]'
                      }`}
                    >
                      {bgThumbs[idx] && (
                        <img
                          src={bgThumbs[idx]}
                          alt={name}
                          referrerPolicy="no-referrer"
                          className={`w-full rounded-lg object-cover border border-[#E0C68A] ${
                            layoutMode === 'youtube16x9' ? 'aspect-video' : 'aspect-[9/14]'
                          }`}
                        />
                      )}
                      <span className="block text-[10.5px] font-extrabold text-[#4A3826] mt-1.5 leading-tight">
                        {name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WARDROBE */}
          {activeTab === 'wardrobe' && uiThumbs && (
            <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#4A3826] flex items-center gap-2">
                  <Shirt className="w-4 h-4 text-[#D9484B]" /> Guarda-roupa de papel
                </h2>
                <button
                  type="button"
                  onClick={handleRandomLook}
                  className="text-xs font-extrabold text-[#33507E] hover:underline cursor-pointer"
                >
                  Sortear tudo
                </button>
              </div>

              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Cabelo</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {NAMES.hair.map((n, i) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleSetSlot('hair', i)}
                      className={`flex items-center gap-2 p-1.5 rounded-xl border text-left text-xs font-extrabold cursor-pointer ${
                        outfit.hair === i
                          ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                          : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                      }`}
                    >
                      <img src={uiThumbs.hair[i]} alt="" className="w-9 h-9 object-contain shrink-0" />
                      <span className="truncate">{n}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Blusa / Parte de cima</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {NAMES.top.map((n, i) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleSetSlot('top', i)}
                      className={`flex items-center gap-2 p-1.5 rounded-xl border text-left text-xs font-extrabold cursor-pointer ${
                        outfit.top === i
                          ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                          : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                      }`}
                    >
                      <img src={uiThumbs.top[i]} alt="" className="w-9 h-9 object-contain shrink-0" />
                      <span className="truncate">{n}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Saia / Calça</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {NAMES.bottom.map((n, i) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleSetSlot('bottom', i)}
                      className={`flex items-center gap-2 p-1.5 rounded-xl border text-left text-xs font-extrabold cursor-pointer ${
                        outfit.bottom === i
                          ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                          : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                      }`}
                    >
                      <img src={uiThumbs.bottom[i]} alt="" className="w-9 h-9 object-contain shrink-0" />
                      <span className="truncate">{n}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Sapatos (encaixe anatômico)</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {NAMES.shoes.map((n, i) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleSetSlot('shoes', i)}
                      className={`flex items-center gap-2 p-1.5 rounded-xl border text-left text-xs font-extrabold cursor-pointer ${
                        outfit.shoes === i
                          ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                          : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                      }`}
                    >
                      <img src={uiThumbs.shoes[i]} alt="" className="w-9 h-9 object-contain shrink-0" />
                      <span className="truncate">{n}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Acessórios</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {ACC_KEYS.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleToggleAcc(k)}
                      className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border text-[10px] font-extrabold cursor-pointer ${
                        outfit.acc[k]
                          ? 'bg-[#E4F4EA] border-[#5FA383] text-[#2E5B44]'
                          : 'bg-[#FFFDF6] border-[#C9A870] text-[#7A6244]'
                      }`}
                    >
                      <img src={uiThumbs.acc[k]} alt="" className="w-8 h-8 object-contain" />
                      <span className="truncate w-full text-center">{NAMES.acc[k]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HIGH-CTR THUMBNAIL STUDIO */}
          {activeTab === 'thumbnail' && (
            <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#4A3826] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D9484B]" /> Gerador de Thumbnail CTR
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const p = THUMB_PRESETS[Math.floor(Math.random() * THUMB_PRESETS.length)];
                    setThumbCfg((prev) => ({
                      ...prev,
                      headline: p.headline,
                      subline: p.subline,
                      badgeText: p.badge,
                    }));
                  }}
                  className="text-xs font-extrabold text-[#33507E] hover:underline cursor-pointer"
                >
                  Ideia de Título
                </button>
              </div>

              {/* Format */}
              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1">Formato da Capa</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setThumbCfg((c) => ({ ...c, format: 'youtube16x9' }))}
                    className={`py-2 px-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      thumbCfg.format === 'youtube16x9'
                        ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                        : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                    }`}
                  >
                    YouTube 16:9
                  </button>
                  <button
                    type="button"
                    onClick={() => setThumbCfg((c) => ({ ...c, format: 'shorts9x16' }))}
                    className={`py-2 px-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      thumbCfg.format === 'shorts9x16'
                        ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                        : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                    }`}
                  >
                    Shorts 9:16
                  </button>
                </div>
              </div>

              {/* Templates */}
              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1">Modelo de Alto Clique</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['transform', 'Antes vs Depois'],
                      ['mystery', 'Mistério (?)'],
                      ['tutorial', 'Tutorial DIY'],
                      ['surprise', 'Super Surpresa'],
                    ] as [ThumbTemplate, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setThumbCfg((c) => ({ ...c, template: id }))}
                      className={`py-2 px-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                        thumbCfg.template === id
                          ? 'bg-[#EAF1F9] border-[#33507E] text-[#24395C]'
                          : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Palettes */}
              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1">Fundo Sunburst Kids</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ['sunny', 'Solar', '#FFB703'],
                      ['berry', 'Rosa', '#FF477E'],
                      ['sky', 'Céu', '#3A86FF'],
                      ['pastel', 'Candy', '#FFADAD'],
                    ] as [ThumbPalette, string, string][]
                  ).map(([id, label, color]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setThumbCfg((c) => ({ ...c, palette: id }))}
                      className={`py-1.5 px-1 rounded-xl border text-[11px] font-extrabold flex flex-col items-center gap-1 cursor-pointer ${
                        thumbCfg.palette === id
                          ? 'border-[#33507E] bg-[#EAF1F9]'
                          : 'border-[#C9A870] bg-[#FFFDF6]'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full border border-white shadow-sm" style={{ background: color }} />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pose */}
              <div>
                <p className="text-[11px] font-extrabold text-[#7A6244] mb-1">Pose da Boneca</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['star', 'Estrela'],
                      ['wave', 'Aceno'],
                      ['closeup', 'Close-up'],
                    ] as [ThumbPose, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setThumbCfg((c) => ({ ...c, pose: id }))}
                      className={`py-1.5 px-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                        thumbCfg.pose === id
                          ? 'bg-[#EAF1F9] border-[#33507E] text-[#24395C]'
                          : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Copy Controls */}
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] font-extrabold text-[#7A6244] block mb-1">Título Principal (3D)</label>
                  <input
                    type="text"
                    value={thumbCfg.headline}
                    onChange={(e) => setThumbCfg((c) => ({ ...c, headline: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#B9945F] bg-[#FFFDF6] text-xs font-extrabold text-[#4A3826]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-extrabold text-[#7A6244] block mb-1">Subtítulo</label>
                    <input
                      type="text"
                      value={thumbCfg.subline}
                      onChange={(e) => setThumbCfg((c) => ({ ...c, subline: e.target.value }))}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-[#B9945F] bg-[#FFFDF6] text-xs font-bold text-[#4A3826]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-extrabold text-[#7A6244] block mb-1">Selo Adesivo</label>
                    <input
                      type="text"
                      value={thumbCfg.badgeText}
                      onChange={(e) => setThumbCfg((c) => ({ ...c, badgeText: e.target.value }))}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-[#B9945F] bg-[#FFFDF6] text-xs font-bold text-[#4A3826]"
                    />
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-3 text-xs font-bold text-[#4A3826]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={thumbCfg.stickerOutline}
                    onChange={(e) => setThumbCfg((c) => ({ ...c, stickerOutline: e.target.checked }))}
                    className="accent-[#D9484B]"
                  />
                  Contorno adesivo
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={thumbCfg.showScissors}
                    onChange={(e) => setThumbCfg((c) => ({ ...c, showScissors: e.target.checked }))}
                    className="accent-[#D9484B]"
                  />
                  Tesoura craft
                </label>
                {thumbCfg.template === 'transform' && (
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={thumbCfg.showBeforeDoll}
                      onChange={(e) => setThumbCfg((c) => ({ ...c, showBeforeDoll: e.target.checked }))}
                      className="accent-[#D9484B]"
                    />
                    Boneca Antes
                  </label>
                )}
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap gap-1.5">
                {THUMB_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() =>
                      setThumbCfg((c) => ({
                        ...c,
                        headline: p.headline,
                        subline: p.subline,
                        badgeText: p.badge,
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#F6EAD2] border border-[#C9A870] text-[10.5px] font-extrabold text-[#4A3826] hover:bg-[#F6DFA0] cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleDownloadThumbnail('hd')}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D9484B] hover:bg-[#C94347] text-[#FFF3E2] font-display font-bold text-sm border border-[#A93A3E] shadow-[0_3px_0_#A93A3E] cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  Baixar Thumbnail PNG ({thumbCfg.format === 'youtube16x9' ? '1920×1080' : '1080×1920'})
                </button>
                {thumbCfg.format === 'youtube16x9' && (
                  <button
                    type="button"
                    onClick={() => handleDownloadThumbnail('yt720')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#E4F4EA] border border-[#5FA383] text-[#2E5B44] font-extrabold text-xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Baixar Padrão YouTube (1280×720 PNG)
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: YOUTUBE KIDS PRE-BUILT SEO */}
          {activeTab === 'seo' && (
            <YouTubeKidsSeoPanel
              outfit={outfit}
              bgIdx={bgIdx}
              layoutMode={layoutMode}
              durationSec={durSel}
              onSyncThumbnail={(patch) => {
                setThumbCfg((prev) => ({
                  ...prev,
                  headline: patch.headline,
                  subline: patch.subline,
                  badgeText: patch.badgeText,
                }));
                setStagePreview('thumbnail');
                setActiveTab('thumbnail');
                showToast('Título e selo aplicados na Thumbnail CTR!');
              }}
              onToast={showToast}
            />
          )}

          {/* TAB 5: AUDIO & VIDEO EXPORT */}
          {activeTab === 'export' && (
            <div className="space-y-3">
              <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870]">
                <h2 className="font-display text-base font-bold text-[#4A3826] mb-2 flex items-center gap-2">
                  <Music className="w-4 h-4 text-[#D9484B]" /> Ateliê de som
                </h2>
                <div className="space-y-2.5">
                  <div className="grid grid-cols-[64px_1fr_32px] items-center gap-2">
                    <span className="text-xs font-extrabold text-[#7A6244]">Música</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={musicVol}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        setMusicVol(v);
                        audioRef.current.setMusicVol(v / 100);
                      }}
                      className="craft-range"
                    />
                    <span className="text-xs font-extrabold text-right tabular-nums">{musicVol}</span>
                  </div>
                  <div className="grid grid-cols-[64px_1fr_32px] items-center gap-2">
                    <span className="text-xs font-extrabold text-[#7A6244]">Efeitos</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sfxVol}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        setSfxVol(v);
                        audioRef.current.setSfxVol(v / 100);
                      }}
                      className="craft-range"
                    />
                    <span className="text-xs font-extrabold text-right tabular-nums">{sfxVol}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4E7CF] border border-[#B9945F] text-xs font-extrabold text-[#4A3826] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Importar MP3 / WAV
                  </button>
                  <span className="text-xs font-bold text-[#7A6244] truncate max-w-[160px]">{trackName}</span>
                  {hasCustomTrack && (
                    <button
                      type="button"
                      onClick={() => {
                        audioRef.current.resetMusic();
                        setHasCustomTrack(false);
                        setTrackName('Música do ateliê (gerada)');
                        showToast('Música original restaurada.');
                      }}
                      className="text-xs font-extrabold text-[#D9484B] cursor-pointer"
                    >
                      Restaurar
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".mp3,.wav,audio/mpeg,audio/wav,audio/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      audioRef.current
                        .importFile(f)
                        .then((name) => {
                          setTrackName(name);
                          setHasCustomTrack(true);
                          showToast(`Música importada: ${name}`);
                        })
                        .catch(() => showToast('Não foi possível decodificar o áudio.'));
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>

              <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870]">
                <h2 className="font-display text-base font-bold text-[#4A3826] mb-2.5 flex items-center gap-2">
                  <Film className="w-4 h-4 text-[#D9484B]" /> Exportar vídeo
                </h2>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10.5px] font-extrabold text-[#7A6244] block mb-1">Duração</label>
                    <select
                      value={durSel}
                      disabled={!!recPhase}
                      onChange={(e) => setDurSel(parseInt(e.target.value, 10))}
                      className="w-full px-2.5 py-2 rounded-xl border border-[#B9945F] bg-[#F4E7CF] text-xs font-extrabold text-[#4A3826]"
                    >
                      <option value={15}>15 segundos</option>
                      <option value={30}>30 segundos</option>
                      <option value={60}>60 segundos</option>
                      <option value={180}>3 minutos</option>
                      <option value={300}>5 minutos</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10.5px] font-extrabold text-[#7A6244] block mb-1">Quadros (FPS)</label>
                    <select
                      value={fpsSel}
                      disabled={!!recPhase}
                      onChange={(e) => setFpsSel(parseInt(e.target.value, 10))}
                      className="w-full px-2.5 py-2 rounded-xl border border-[#B9945F] bg-[#F4E7CF] text-xs font-extrabold text-[#4A3826]"
                    >
                      <option value={30}>30 fps</option>
                      <option value={60}>60 fps</option>
                    </select>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#7A6244] my-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAudio}
                    disabled={!!recPhase}
                    onChange={(e) => setIncludeAudio(e.target.checked)}
                    className="w-4 h-4 accent-[#D9484B]"
                  />
                  Incluir música e efeitos no vídeo
                </label>

                <button
                  type="button"
                  disabled={!!recPhase || !codecMime}
                  onClick={startExport}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D9484B] hover:bg-[#C94347] disabled:opacity-50 text-[#FFF3E2] font-display font-bold text-sm border border-[#A93A3E] shadow-[0_3px_0_#A93A3E] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Exportar Vídeo ({layoutMode === 'youtube16x9' ? '1920×1080' : '1080×1920'})
                </button>

                <p className="text-[11px] font-bold text-[#7A6244] mt-2 leading-relaxed">
                  Formato: {codecMime ? (codecMime.includes('mp4') ? 'MP4 direto' : 'WebM HD') : 'Não suportado'} ·
                  Mantenha esta aba visível durante a gravação.
                </p>

                {recPhase && (
                  <div className="mt-3 p-3 rounded-xl bg-[#FBEAE6] border border-[#A93A3E]">
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#A93A3E]">
                      <span>{recLabel}</span>
                      <span className="tabular-nums">{Math.round(recProgress * 100)}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#EFD8CE] overflow-hidden mt-2">
                      <div
                        className="h-full bg-gradient-to-r from-[#D9484B] to-[#E3B34C] transition-all"
                        style={{ width: `${Math.round(recProgress * 100)}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={cancelExport}
                      className="mt-2 text-xs font-extrabold text-[#A93A3E] underline cursor-pointer"
                    >
                      Cancelar gravação
                    </button>
                  </div>
                )}

                {downloadUrl && (
                  <div className="mt-3 p-3 rounded-xl bg-[#E4F4EA] border border-[#5FA383]">
                    <p className="text-xs font-extrabold text-[#2E5B44] mb-2">Vídeo gravado com sucesso!</p>
                    <a
                      href={downloadUrl}
                      download={downloadName}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#BFE3CE] border border-[#5FA383] text-xs font-extrabold text-[#2E5B44]"
                    >
                      <Download className="w-3.5 h-3.5" /> Baixar {downloadName}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </main>

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#3E3226] text-[#FFF3E2] font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
