import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Download,
  Film,
  Image as ImageIcon,
  Layers,
  Music,
  Palette,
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
  Wand2,
} from 'lucide-react';
import { StudioAudio } from './engine/audio';
import { clearBackgroundCaches, getBackgroundCanvas, getBackgroundThumb } from './engine/backgrounds';
import {
  ACC_KEYS,
  ACC_META,
  BG_NAMES,
  BOTTOM_NAMES,
  COLLECTIONS,
  DOLL_BASE_DEFS,
  EXPRESSIONS,
  GAME_MODES,
  HAIR_COLORS,
  HAIR_PRESETS,
  HAIR_SHAPES,
  IDLE_POSES,
  PAPER_PATTERNS,
  PET_DEFS,
  SHOE_NAMES,
  SKIN_TONES,
  TOP_NAMES,
} from './engine/collections';
import { fmtTime, pickMime } from './engine/exporter';
import { PAL, clamp, clamp01, eio, mulberry, thumbOf } from './engine/paperCraft';
import {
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
  drawFinaleOverlay,
  drawHairSelectionCards,
  drawParticlesAndFx,
  drawRaysAndDust,
  drawSequenceBanner,
  drawStageLeftRightWidgets,
  randOutfit,
  renderDollCharacter,
  slotEnabled,
  slotIdx,
  stageMetrics,
  targetOf,
} from './engine/renderer';
import { drawSceneLiveEffects } from './engine/sceneLiveEffects';
import { SequenceBuilderPanel } from './components/SequenceBuilderPanel';
import { YouTubeKidsSeoPanel } from './components/YouTubeKidsSeoPanel';
import { renderHighCtrThumbnail } from './engine/thumbnailGenerator';
import { SpriteBank, buildSpriteBank } from './engine/wardrobeSprites';
import {
  MAX_SEQUENCE_ITEMS,
  type AccKey,
  type AnimConfig,
  type DollBaseId,
  type DollSequenceItem,
  type EntryAnimStyle,
  type EpisodeCollection,
  type FinaleAnimStyle,
  type GameModeId,
  type IdleAnimStyle,
  type LayoutMode,
  type Outfit,
  type PaperPatternId,
  type PetId,
  type SlotKey,
  type ThumbPalette,
  type ThumbPose,
  type ThumbTemplate,
  type ThumbnailConfig,
} from './engine/types';

type StudioTab = 'timeline' | 'wardrobe' | 'sequences' | 'thumbnail' | 'seo' | 'export';
type TimelineSubTab = 'player' | 'modes' | 'scenes' | 'animations';
type WardrobeSubTab = 'collections' | 'clothes' | 'hair' | 'acc';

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

const THUMB_PRESETS = [
  { label: 'Transformação!', headline: 'TRANSFORMAÇÃO!', subline: 'DO PAPEL PARA O LOOK REAL!', badge: 'ANTES vs DEPOIS' },
  { label: 'Boneca Mágica', headline: 'BONECA DE PAPEL MÁGICA!', subline: 'VESTINDO LOOK DE PRINCESA', badge: 'DIY KIDS' },
  { label: 'Qual Look?', headline: 'QUAL LOOK VOCÊ PREFERE?', subline: 'COMENTE SUA NOTA DE 0 A 10!', badge: 'DESAFIO KIDS' },
  { label: 'Super Look', headline: 'NOVO LOOK INCRÍVEL!', subline: 'RECORTA E MONTA PASSO A PASSO', badge: 'NOVO VÍDEO!' },
];

function normalizeOutfit(raw: Partial<Outfit> | undefined): Outfit {
  const base = createDefaultOutfit();
  if (!raw) return base;
  const acc = { ...base.acc };
  if (raw.acc) {
    for (const k of ACC_KEYS) {
      if (typeof raw.acc[k] === 'boolean') acc[k] = raw.acc[k];
    }
  }
  return {
    ...base,
    ...raw,
    dollBase: raw.dollBase ?? 'classic',
    pet: raw.pet ?? 'none',
    acc,
  };
}

function createDefaultOutfit(): Outfit {
  const acc = Object.fromEntries(ACC_KEYS.map((k) => [k, false])) as Record<AccKey, boolean>;
  acc.hat = true;
  acc.necklace = true;
  acc.boa = true;
  acc.gloves = true;
  return {
    hairShape: 0,
    hairColor: 0,
    top: 0,
    bottom: 0,
    shoes: 0,
    skinTone: 1,
    expression: 'happy',
    paperPattern: 'plain',
    dollBase: 'classic',
    pet: 'none',
    acc,
  };
}

function makeSeqId(): string {
  return `seq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function collectionToSequenceItem(col: EpisodeCollection, durationSec = 20, skinTone = 1): DollSequenceItem {
  const acc = Object.fromEntries(ACC_KEYS.map((k) => [k, col.acc.includes(k)])) as Record<AccKey, boolean>;
  return {
    id: makeSeqId(),
    title: col.name,
    bgIdx: col.bgIdx,
    durationSec,
    outfit: {
      hairShape: col.hairShape,
      hairColor: col.hairColor,
      top: col.top,
      bottom: col.bottom,
      shoes: col.shoes,
      skinTone,
      expression: col.expression,
      paperPattern: col.paperPattern,
      dollBase: col.dollBase ?? 'classic',
      pet: col.pet ?? 'none',
      acc,
    },
    animCfg: {
      entryStyle: col.entryStyle,
      idleStyle: col.idleStyle,
      finaleStyle: col.finaleStyle,
      pieceReactions: true,
    },
  };
}

function loadInitialSequences(): DollSequenceItem[] {
  try {
    const raw = localStorage.getItem('kirigami_doll_sequences_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, MAX_SEQUENCE_ITEMS).map((item: DollSequenceItem) => ({
          ...item,
          outfit: normalizeOutfit(item.outfit),
        }));
      }
    }
  } catch {
    // ignore storage errors
  }
  return [
    collectionToSequenceItem(COLLECTIONS[3], 20, 1),
    collectionToSequenceItem(COLLECTIONS[4], 20, 2),
    collectionToSequenceItem(COLLECTIONS[5], 20, 3),
  ];
}

function slotColors(slot: SlotKey, o: Outfit): string[] {
  if (slot === 'hair') {
    const hc = HAIR_COLORS[o.hairColor] ?? HAIR_COLORS[0];
    return [hc.main, hc.light, PAL.gold];
  }
  if (slot === 'top' || slot === 'bottom' || slot === 'shoeL' || slot === 'shoeR') {
    return [PAL.pink, PAL.gold, PAL.sky, PAL.white];
  }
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
  const [timelineSub, setTimelineSub] = useState<TimelineSubTab>('player');
  const [wardrobeSub, setWardrobeSub] = useState<WardrobeSubTab>('collections');

  const [layoutMode, setLayoutMode] = useState<LayoutMode>('youtube16x9');
  const [stagePreview, setStagePreview] = useState<'animation' | 'thumbnail'>('animation');

  const [playing, setPlaying] = useState(true);
  const [autoMode, setAutoMode] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [bgIdx, setBgIdx] = useState(0);
  const [outfit, setOutfit] = useState<Outfit>(createDefaultOutfit);
  const [animCfg, setAnimCfg] = useState<AnimConfig>({
    entryStyle: 'popup',
    idleStyle: 'breeze',
    finaleStyle: 'banner',
    pieceReactions: true,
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

  const [sequences, setSequences] = useState<DollSequenceItem[]>(loadInitialSequences);
  const [selectedSeqId, setSelectedSeqId] = useState<string | null>(null);
  const [sequencePlayActive, setSequencePlayActive] = useState(false);
  const [activeSeqIndex, setActiveSeqIndex] = useState<number | null>(null);
  const [showSeqBanner, setShowSeqBanner] = useState(true);

  const [gameMode, setGameMode] = useState<GameModeId>('free');
  const [battleRival, setBattleRival] = useState<Outfit>(() => randOutfit(mulberry(424242)));
  const [battleWinner, setBattleWinner] = useState<'player' | 'rival' | null>(null);
  const [mysteryRevealed, setMysteryRevealed] = useState(5);
  const [speedrunLeft, setSpeedrunLeft] = useState(45);
  const [speedrunRunning, setSpeedrunRunning] = useState(false);
  const [challengePaper, setChallengePaper] = useState<PaperPatternId>('holographic');
  const [storyLine, setStoryLine] = useState('A bonequinha recebeu um convite mágico para o baile de origami!');
  const [runwayScore, setRunwayScore] = useState<number | null>(null);

  const sprRef = useRef<SpriteBank | null>(null);
  const rivalSprRef = useRef<SpriteBank | null>(null);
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
    animCfg: { ...animCfg },
    reactions: {} as { hair?: number; bottom?: number },
    gameMode: 'free' as GameModeId,
    battleRival: cloneOutfit(battleRival),
    battleWinner: null as 'player' | 'rival' | null,
    mysteryRevealed: 5,
    speedrunLeft: 45,
    speedrunRunning: false,
    challengePaper: 'holographic' as PaperPatternId,
    storyLine: 'A bonequinha recebeu um convite mágico para o baile de origami!',
    runwayScore: null as number | null,
    photoFlash: 0,
    seqPlay: {
      active: false,
      items: [] as DollSequenceItem[],
      index: 0,
      showBanner: true,
    },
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
    isSequence: false,
    seqCount: 0,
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
      animCfg: AnimConfig;
      playing: boolean;
      auto: boolean;
      speed: number;
      seed: number;
      seqActive: boolean;
      seqIndex: number;
    },
  });

  const toastTimerRef = useRef<number | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  };

  // Persist sequences in localStorage & sync with simRef
  useEffect(() => {
    try {
      localStorage.setItem('kirigami_doll_sequences_v1', JSON.stringify(sequences));
    } catch {
      // ignore storage errors
    }
    simRef.current.seqPlay.items = sequences;
  }, [sequences]);

  useEffect(() => {
    simRef.current.seqPlay.showBanner = showSeqBanner;
  }, [showSeqBanner]);

  // Sync sprite bank when skinTone or paperPattern changes
  const [spriteVersion, setSpriteVersion] = useState(0);
  useEffect(() => {
    if (!ready) return;
    sprRef.current = buildSpriteBank(outfit.skinTone, outfit.paperPattern);
    setSpriteVersion((v) => v + 1);
  }, [ready, outfit.skinTone, outfit.paperPattern]);

  // Precompute UI thumbnails from active SpriteBank
  const uiThumbs = useMemo(() => {
    if (!ready || !sprRef.current) return null;
    const S = sprRef.current;
    return {
      top: S.tops.map((t) =>
        thumbOf(
          [
            t.main,
            ...(t.puffSleeve ? [t.puffSleeve] : []),
            ...(t.sleeveU ? [t.sleeveU] : []),
            ...(t.sleeveL ? [t.sleeveL] : []),
          ],
          48
        )
      ),
      bottom: S.bots.map((b) => thumbOf(b, 48)),
      shoes: S.shoes.map((s) => thumbOf(s, 48)),
      acc: Object.fromEntries(ACC_KEYS.map((k) => [k, thumbOf(S.acc[k], 44)])) as Record<AccKey, string>,
      hairPresets: HAIR_PRESETS.map((p) => {
        const hs = S.getHair(p.shape, p.color);
        return thumbOf([hs.back, hs.front, ...(hs.topExtra ? [hs.topExtra] : [])], 48);
      }),
    };
  }, [ready, spriteVersion]);

  const [bgThumbs, setBgThumbs] = useState<string[]>([]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const list: string[] = new Array(BG_NAMES.length).fill('');
    let idx = 0;

    const step = () => {
      if (cancelled) return;
      const end = Math.min(BG_NAMES.length, idx + 3);
      for (; idx < end; idx++) {
        list[idx] = getBackgroundThumb(idx, layoutMode);
      }
      setBgThumbs([...list]);
      if (idx < BG_NAMES.length) {
        window.setTimeout(step, 16);
      }
    };
    step();
    return () => {
      cancelled = true;
    };
  }, [ready, layoutMode]);

  // Init sprites + dust + audio
  useEffect(() => {
    sprRef.current = buildSpriteBank(outfit.skinTone, outfit.paperPattern);
    rivalSprRef.current = buildSpriteBank(battleRival.skinTone, battleRival.paperPattern);
    const m = stageMetrics('youtube16x9');
    dustRef.current = createDust(m.cw, m.ch);
    audioRef.current.bindPlayingCheck(() => simRef.current.playing);
    setReady(true);

    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('800 90px "Baloo 2"'), document.fonts.load('600 40px Caveat')])
        .then(() => {
          clearBackgroundCaches();
          sprRef.current = buildSpriteBank(simRef.current.outfit.skinTone, simRef.current.outfit.paperPattern);
          rivalSprRef.current = buildSpriteBank(
            simRef.current.battleRival.skinTone,
            simRef.current.battleRival.paperPattern
          );
          setSpriteVersion((v) => v + 1);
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
  }, [ready, outfit, thumbCfg, stagePreview, activeTab, spriteVersion]);

  const handleLayoutChange = (mode: LayoutMode) => {
    setLayoutMode(mode);
    simRef.current.layout = mode;
    simRef.current.bgFade = null;
    const m = stageMetrics(mode);
    dustRef.current = createDust(m.cw, m.ch);
    setThumbCfg((prev) => ({ ...prev, format: mode }));
    showToast(mode === 'youtube16x9' ? 'Formato YouTube Kids 1920 × 1080 ativado' : 'Formato Shorts 1080 × 1920 ativado');
  };

  const spawnConfetti = (x: number, y: number, n: number, cols: string[], spread: number, up: number, shapeForce?: string) => {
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
        shape: shapeForce || (Math.random() < 0.5 ? 'rect' : 'tri'),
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

    const loadSeqStep = (item: DollSequenceItem, idx: number) => {
      const sim = simRef.current;
      sim.seqPlay.index = idx;
      sim.outfit = cloneOutfit(item.outfit);
      sim.animCfg = { ...item.animCfg };
      sim.speed = 60 / Math.max(5, item.durationSec);
      sprRef.current = buildSpriteBank(item.outfit.skinTone, item.outfit.paperPattern);
      if (item.bgIdx !== sim.bg) {
        sim.bgFade = { from: sim.bg, to: item.bgIdx, t0: sim.amb, dur: 1.1 };
        sim.bg = item.bgIdx;
      }
      sim.t = 0;
      sim.fitOv = {};
      sim.swaps = [];
      audioRef.current.rustle(0.7);
      setOutfit(cloneOutfit(item.outfit));
      setBgIdx(item.bgIdx);
      setAnimCfg({ ...item.animCfg });
      setActiveSeqIndex(idx);
    };

    const rollover = () => {
      const sim = simRef.current;
      if (sim.seqPlay.active && sim.seqPlay.items.length > 0) {
        const nextIdx = sim.seqPlay.index + 1;
        if (nextIdx >= sim.seqPlay.items.length) {
          if (recRef.current.phase === 'rec' && recRef.current.isSequence) {
            sim.t = 60;
            recRef.current.phase = 'stopping';
            setRecPhase('stopping');
            try {
              recRef.current.recorder?.stop();
            } catch {
              // handled by onstop
            }
            return;
          }
          if (!sim.auto) {
            sim.t = 60;
            sim.playing = false;
            sim.seqPlay.active = false;
            setPlaying(false);
            setSequencePlayActive(false);
            setActiveSeqIndex(null);
            return;
          }
        }
        const targetIdx = nextIdx >= sim.seqPlay.items.length ? 0 : nextIdx;
        sim.cycle++;
        sim.prevOutfit = cloneOutfit(sim.outfit);
        sim.exits = [];
        for (const sl of SLOTS) {
          if (slotEnabled(sl, sim.prevOutfit)) sim.exits.push({ slot: sl, idx: slotIdx(sl, sim.prevOutfit) });
        }
        loadSeqStep(sim.seqPlay.items[targetIdx], targetIdx);
        return;
      }

      sim.cycle++;
      sim.prevOutfit = cloneOutfit(sim.outfit);
      sim.exits = [];
      for (const sl of SLOTS) {
        if (slotEnabled(sl, sim.prevOutfit)) sim.exits.push({ slot: sl, idx: slotIdx(sl, sim.prevOutfit) });
      }
      sim.outfit = randOutfit(mulberry(sim.seed + sim.cycle * 7919), sim.outfit);
      sprRef.current = buildSpriteBank(sim.outfit.skinTone, sim.outfit.paperPattern);
      const nextBg = (sim.bg + 1) % BG_NAMES.length;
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
      const P = computePose(cur, sim.amb, sim.cycle, m.rootX, m.rootY, m.scale, sim.animCfg, sim.bg, sim.reactions);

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

      if (sim.gameMode === 'speedrun' && sim.speedrunRunning && sim.speedrunLeft > 0) {
        sim.speedrunLeft = Math.max(0, sim.speedrunLeft - dt);
        if (sim.speedrunLeft === 0) {
          sim.speedrunRunning = false;
          audioRef.current.tada();
          celebrate(m.rootX, m.rootY - 120, 26);
        }
      }
      if (sim.photoFlash > 0) {
        sim.photoFlash = Math.max(0, sim.photoFlash - dt * 2.4);
      }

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
          if (
            recRef.current.phase === 'rec' &&
            ((!recRef.current.isSequence && recRef.current.elapsed >= recRef.current.dur) ||
              (recRef.current.isSequence && recRef.current.elapsed >= recRef.current.dur + 2.5))
          ) {
            sim.t = Math.min(sim.t, 60);
            recRef.current.phase = 'stopping';
            setRecPhase('stopping');
            try {
              recRef.current.recorder?.stop();
            } catch {
              // handled by onstop
            }
          } else if (sim.t >= 60) {
            if (sim.auto || sim.seqPlay.active || recRef.current.phase === 'rec') rollover();
            else sim.t = 60;
          }
        }

        const isPetalsFinale = sim.animCfg.finaleStyle === 'petals' && sim.t > 52.2;
        const rate = isPetalsFinale ? 18 : sim.t < 5 ? 5 : sim.t > 48 ? 9 : 0.5;
        sim.spawnAcc += dt * rate;
        const shapes = isPetalsFinale ? ['flower', 'petal', 'heart'] : ['rect', 'tri', 'rect', 'heart', 'star'];
        const cols = isPetalsFinale
          ? [PAL.pink, '#FFB7D5', PAL.butter, PAL.white, '#E6B8FF']
          : [PAL.pink, PAL.gold, PAL.mint, PAL.sky, PAL.white, PAL.butter];

        while (sim.spawnAcc > 1) {
          sim.spawnAcc -= 1;
          sim.particles.push({
            x: Math.random() * m.cw,
            y: -30,
            vx: (Math.random() - 0.5) * (isPetalsFinale ? 85 : 40),
            vy: (isPetalsFinale ? 80 : 40) + Math.random() * 55,
            rot: Math.random() * 6.28,
            vr: (Math.random() - 0.5) * 3.5,
            w: 8 + Math.random() * 11,
            h: 6 + Math.random() * 8,
            col: cols[Math.floor(Math.random() * cols.length)],
            shape: shapes[Math.floor(Math.random() * shapes.length)],
            life: 0,
            ttl: 9,
            g: isPetalsFinale ? 16 : 8,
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

      // Draw Background (cached lazy per scene + layout)
      if (sim.bgFade) {
        const bf = sim.bgFade;
        const fromBg = getBackgroundCanvas(bf.from, sim.layout);
        const toBg = getBackgroundCanvas(bf.to, sim.layout);
        const p = clamp01((sim.amb - bf.t0) / bf.dur);
        cx.drawImage(fromBg, 0, 0);
        if (p >= 1) {
          sim.bgFade = null;
          cx.drawImage(getBackgroundCanvas(sim.bg, sim.layout), 0, 0);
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
          cx.drawImage(toBg, 0, 0);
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
        cx.drawImage(getBackgroundCanvas(sim.bg, sim.layout), 0, 0);
      }

      // Live kirigami scene animations (waves, butterflies, sewing needle, snow, flames...)
      drawSceneLiveEffects(cx, sim.bg, sim.layout, sim.amb, sim.t);
      drawRaysAndDust(cx, m.cw, m.ch, sim.amb, dustRef.current);

      if (sim.layout === 'youtube16x9' && sim.gameMode !== 'battle') {
        drawStageLeftRightWidgets(cx, SPR, sim.outfit, sim.t);
      }

      const isBattle = sim.gameMode === 'battle';
      const isMystery = sim.gameMode === 'mystery';
      const battleOffset = isBattle ? (sim.layout === 'youtube16x9' ? 275 : 175) * m.scale : 0;
      const dollScale = isBattle ? (sim.layout === 'youtube16x9' ? m.scale * 0.92 : m.scale * 0.8) : m.scale;
      const playerX = m.rootX - battleOffset;

      const P = computePose(sim.t, sim.amb, sim.cycle, playerX, m.rootY, dollScale, sim.animCfg, sim.bg, sim.reactions);

      // Runway spotlights
      if (sim.gameMode === 'runway') {
        cx.save();
        for (const sx of [m.cw * 0.25, m.cw * 0.75]) {
          const beam = cx.createLinearGradient(sx, 0, m.rootX, m.groundY);
          beam.addColorStop(0, 'rgba(255,244,185,0.34)');
          beam.addColorStop(1, 'rgba(255,244,185,0)');
          cx.fillStyle = beam;
          cx.beginPath();
          cx.moveTo(sx - 40, 0);
          cx.lineTo(sx + 40, 0);
          cx.lineTo(m.rootX + 220 * m.scale, m.groundY);
          cx.lineTo(m.rootX - 220 * m.scale, m.groundY);
          cx.closePath();
          cx.fill();
        }
        cx.restore();
      }

      // Ground shadow (player)
      const gs = Math.max(0.45, 1 + P.hopY / 500) * dollScale;
      const gx = playerX + (P.spinP > 0 && P.spinP < 1 ? Math.sin(P.spinAng) * 30 * dollScale : 0);
      cx.save();
      cx.translate(gx, m.groundY);
      cx.scale(1, 0.26);
      const sg = cx.createRadialGradient(0, 0, 20, 0, 0, 260 * gs);
      sg.addColorStop(0, `rgba(60,40,20,${(0.3 * Math.min(1, gs / dollScale)).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(60,40,20,0)');
      cx.fillStyle = sg;
      cx.beginPath();
      cx.arc(0, 0, 260 * gs, 0, Math.PI * 2);
      cx.fill();
      cx.restore();

      const mysteryAllow = (tier: number) => !isMystery || sim.mysteryRevealed >= tier;

      renderDollCharacter(
        cx,
        SPR,
        P,
        sim.outfit,
        {
          hairOn: mysteryAllow(1) && slotPhase('hair') === 'on' && !swapFor('hair'),
          topOn: mysteryAllow(2) && slotPhase('top') === 'on' && !swapFor('top'),
          botOn: mysteryAllow(3) && slotPhase('bottom') === 'on' && !swapFor('bottom'),
          shoeLOn: mysteryAllow(4) && slotPhase('shoeL') === 'on' && !swapFor('shoeL'),
          shoeROn: mysteryAllow(4) && slotPhase('shoeR') === 'on' && !swapFor('shoeR'),
          accOn: (k) => mysteryAllow(5) && slotPhase(k) === 'on' && !swapFor(k),
          wob,
        },
        sim.t,
        sim.amb
      );

      // Battle Rival Doll on the right
      if (isBattle && rivalSprRef.current) {
        const rivalX = m.rootX + battleOffset;
        const PR = computePose(
          Math.max(48, sim.t),
          sim.amb + 1.4,
          sim.cycle + 1,
          rivalX,
          m.rootY,
          dollScale,
          sim.animCfg,
          sim.bg,
          {}
        );
        cx.save();
        cx.translate(rivalX, m.groundY);
        cx.scale(1, 0.26);
        const sgr = cx.createRadialGradient(0, 0, 20, 0, 0, 250 * dollScale);
        sgr.addColorStop(0, 'rgba(60,40,20,0.28)');
        sgr.addColorStop(1, 'rgba(60,40,20,0)');
        cx.fillStyle = sgr;
        cx.beginPath();
        cx.arc(0, 0, 250 * dollScale, 0, Math.PI * 2);
        cx.fill();
        cx.restore();

        renderDollCharacter(
          cx,
          rivalSprRef.current,
          PR,
          sim.battleRival,
          {
            hairOn: true,
            topOn: true,
            botOn: true,
            shoeLOn: true,
            shoeROn: true,
            accOn: (k) => sim.battleRival.acc[k],
            wob: () => ({ r: 0, s: 1 }),
          },
          Math.max(48, sim.t),
          sim.amb + 1.4
        );

        // VS Medallion & Winner Banner
        cx.save();
        cx.translate(m.rootX, m.rootY - 70 * m.scale);
        cx.fillStyle = '#D9484B';
        cx.strokeStyle = '#FFF9EC';
        cx.lineWidth = 6;
        cx.beginPath();
        cx.arc(0, 0, 44 * m.scale, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = '#FFF9EC';
        cx.font = `800 ${Math.round(30 * m.scale)}px "Baloo 2", sans-serif`;
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText('VS', 0, 2);
        cx.restore();

        if (sim.battleWinner) {
          const wx = sim.battleWinner === 'player' ? playerX : rivalX;
          cx.save();
          cx.translate(wx, m.rootY - 460 * dollScale);
          cx.fillStyle = '#FFE066';
          cx.strokeStyle = '#9C6F1E';
          cx.lineWidth = 4;
          cx.beginPath();
          cx.roundRect(-115 * m.scale, -26 * m.scale, 230 * m.scale, 52 * m.scale, 16);
          cx.fill();
          cx.stroke();
          cx.fillStyle = '#4A3826';
          cx.font = `800 ${Math.round(24 * m.scale)}px "Baloo 2", sans-serif`;
          cx.textAlign = 'center';
          cx.textBaseline = 'middle';
          cx.fillText('👑 CAMPEÃ!', 0, 2);
          cx.restore();
        }
      }

      if (sim.cycle > 0 && sim.t < 1.5 && sim.prevOutfit) {
        for (const ex of sim.exits) {
          drawExiting(cx, SPR, sim.prevOutfit, ex.slot, ex.idx, clamp01(sim.t / 1.4), targetOf(P, ex.slot), m.scale, sim.layout);
        }
      }

      for (const slot of SLOTS) {
        const sw = swapFor(slot);
        if (sw) {
          const p = (perf - sw.t0) / sw.dur;
          const tgt = targetOf(P, sw.slot);
          if (p < 0) {
            if (sw.fromIdx !== null) {
              drawExiting(cx, SPR, sim.outfit, sw.slot, sw.fromIdx, 0, tgt, m.scale, sim.layout);
            }
          } else {
            if (sw.fromIdx !== null && p < 0.55) {
              drawExiting(cx, SPR, sim.outfit, sw.slot, sw.fromIdx, clamp01(p / 0.55), tgt, m.scale, sim.layout);
            }
            if (sw.toIdx !== null && p > 0.4) {
              drawEntering(
                cx,
                SPR,
                sim.outfit,
                sw.slot,
                sw.toIdx,
                clamp01((p - 0.4) / 0.6),
                tgt,
                m.scale,
                sim.layout,
                sim.animCfg.entryStyle
              );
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
          drawEntering(
            cx,
            SPR,
            sim.outfit,
            slot,
            slotIdx(slot, sim.outfit),
            p,
            targetOf(P, slot),
            m.scale,
            sim.layout,
            sim.animCfg.entryStyle
          );
        }
      }

      if (!isBattle && !isMystery) {
        drawHairSelectionCards(cx, SPR, sim.t, sim.amb, sim.outfit, sim.layout);
      }
      drawParticlesAndFx(cx, sim.particles, sim.rings, sim.sparks);
      drawFinaleOverlay(cx, SPR, sim.t, m.cw, m.ch, m.scale, sim.animCfg.finaleStyle);

      // Interactive Game Mode Stage Overlays
      if (isMystery && sim.mysteryRevealed < 5) {
        const labels = ['💇 Cabelo', '👗 Blusa', '🩳 Saia', '👠 Sapatos', '🎀 Extras'];
        cx.save();
        const boxW = 128 * m.scale;
        const gap = 16 * m.scale;
        const startX = m.rootX - ((labels.length - 1) * (boxW + gap)) / 2;
        labels.forEach((lbl, idx) => {
          const open = sim.mysteryRevealed >= idx + 1;
          const bx = startX + idx * (boxW + gap);
          const by = 82 * m.scale;
          cx.fillStyle = open ? '#E4F4EA' : '#F4D89C';
          cx.strokeStyle = open ? '#5FA383' : '#9E7334';
          cx.lineWidth = 4;
          cx.beginPath();
          cx.roundRect(bx - boxW / 2, by - 28 * m.scale, boxW, 56 * m.scale, 14);
          cx.fill();
          cx.stroke();
          cx.fillStyle = open ? '#2E5B44' : '#4A3826';
          cx.font = `800 ${Math.round(18 * m.scale)}px "Baloo 2", sans-serif`;
          cx.textAlign = 'center';
          cx.textBaseline = 'middle';
          cx.fillText(open ? lbl : '🎁 ?', bx, by + 1);
        });
        cx.restore();
      }

      if (sim.gameMode === 'speedrun') {
        cx.save();
        cx.translate(m.cw - 160 * m.scale, 76 * m.scale);
        cx.fillStyle = sim.speedrunLeft <= 10 ? '#D9484B' : '#FFF9EC';
        cx.strokeStyle = '#9C6F1E';
        cx.lineWidth = 4;
        cx.beginPath();
        cx.roundRect(-110 * m.scale, -30 * m.scale, 220 * m.scale, 60 * m.scale, 18);
        cx.fill();
        cx.stroke();
        cx.fillStyle = sim.speedrunLeft <= 10 ? '#FFF9EC' : '#4A3826';
        cx.font = `800 ${Math.round(28 * m.scale)}px "Baloo 2", sans-serif`;
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(`⏱️ ${Math.ceil(sim.speedrunLeft)}s`, 0, 2);
        cx.restore();
      }

      if (sim.gameMode === 'story' && sim.storyLine) {
        cx.save();
        const bw = Math.min(m.cw * 0.78, 720 * m.scale);
        cx.translate(m.rootX, 82 * m.scale);
        cx.fillStyle = '#FFFDF6';
        cx.strokeStyle = '#B9945F';
        cx.lineWidth = 4;
        cx.beginPath();
        cx.roundRect(-bw / 2, -34 * m.scale, bw, 68 * m.scale, 20);
        cx.fill();
        cx.stroke();
        cx.fillStyle = '#4A3826';
        cx.font = `800 ${Math.round(21 * m.scale)}px "Baloo 2", sans-serif`;
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(`📖 ${sim.storyLine}`, 0, 2, bw - 36);
        cx.restore();
      }

      if (sim.gameMode === 'runway' && sim.runwayScore !== null) {
        cx.save();
        cx.translate(m.rootX, 86 * m.scale);
        cx.fillStyle = '#FFE680';
        cx.strokeStyle = '#A8741E';
        cx.lineWidth = 5;
        cx.beginPath();
        cx.roundRect(-170 * m.scale, -34 * m.scale, 340 * m.scale, 68 * m.scale, 20);
        cx.fill();
        cx.stroke();
        cx.fillStyle = '#4A3826';
        cx.font = `800 ${Math.round(30 * m.scale)}px "Baloo 2", sans-serif`;
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(`⭐ NOTA ${sim.runwayScore} / 10`, 0, 2);
        cx.restore();
      }

      if (sim.photoFlash > 0) {
        cx.fillStyle = `rgba(255,255,255,${sim.photoFlash.toFixed(3)})`;
        cx.fillRect(0, 0, m.cw, m.ch);
      }

      if (sim.seqPlay.active && sim.seqPlay.showBanner && sim.seqPlay.items[sim.seqPlay.index]) {
        const curSeq = sim.seqPlay.items[sim.seqPlay.index];
        drawSequenceBanner(cx, sim.t, m.cw, m.ch, sim.seqPlay.index, sim.seqPlay.items.length, curSeq.title);
      }

      if (now - uiLast > 140) {
        uiLast = now;
        if (!sim.scrubbing) setCurrentTime(sim.t);
        setStageIdx(stageIndexAt(sim.t));
        if (sim.gameMode === 'speedrun') {
          setSpeedrunLeft(Math.ceil(sim.speedrunLeft));
          setSpeedrunRunning(sim.speedrunRunning);
        }
        if (recRef.current.phase === 'rec') {
          setRecElapsed(recRef.current.elapsed);
          setRecProgress(clamp01(recRef.current.elapsed / recRef.current.dur));
          const prefix = recRef.current.isSequence
            ? `Gravando ${sim.seqPlay.index + 1}/${sim.seqPlay.items.length}… `
            : 'Gravando animação… ';
          setRecLabel(`${prefix}${fmtTime(recRef.current.elapsed)} / ${fmtTime(recRef.current.dur)}`);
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

  const handleSetHair = (shape: number, color: number) => {
    audioRef.current.uiTick();
    const sim = simRef.current;
    const oldShape = sim.outfit.hairShape;
    sim.outfit.hairShape = shape;
    sim.outfit.hairColor = color;
    sim.reactions.hair = sim.amb;
    if (slotPhaseNow('hair') === 'on') pushSwap('hair', oldShape, shape, 0);
    setOutfit(cloneOutfit(sim.outfit));
  };

  const handleSetSlot = (slot: 'top' | 'bottom' | 'shoes', val: number) => {
    audioRef.current.uiTick();
    const sim = simRef.current;
    const old = sim.outfit[slot];
    sim.outfit[slot] = val;
    if (slot === 'bottom') {
      sim.reactions.bottom = sim.amb;
    }
    if (slot === 'shoes') {
      if (slotPhaseNow('shoeL') === 'on') pushSwap('shoeL', old, val, 0);
      if (slotPhaseNow('shoeR') === 'on') pushSwap('shoeR', old, val, 0.12);
    } else if (slotPhaseNow(slot) === 'on') {
      pushSwap(slot, old, val, 0);
    }
    setOutfit(cloneOutfit(sim.outfit));
  };

  const handleUpdateAppearance = (
    patch: Partial<Pick<Outfit, 'skinTone' | 'expression' | 'paperPattern' | 'dollBase' | 'pet'>>
  ) => {
    audioRef.current.uiTick();
    const sim = simRef.current;
    const needRebuild =
      (patch.skinTone !== undefined && patch.skinTone !== sim.outfit.skinTone) ||
      (patch.paperPattern !== undefined && patch.paperPattern !== sim.outfit.paperPattern);
    Object.assign(sim.outfit, patch);
    if (needRebuild) {
      sprRef.current = buildSpriteBank(sim.outfit.skinTone, sim.outfit.paperPattern);
    }
    setOutfit(cloneOutfit(sim.outfit));
  };

  const handleRandomPattern = () => {
    const cur = simRef.current.outfit.paperPattern;
    const pool = PAPER_PATTERNS.filter((p) => p.id !== cur);
    const next = pool[Math.floor(Math.random() * pool.length)];
    handleUpdateAppearance({ paperPattern: next.id });
    audioRef.current.sparkle();
    showToast(`Padrão de papel sorteado: ${next.name}`);
  };

  const STORY_PROMPTS = [
    'A bonequinha recebeu um convite mágico para o baile de origami!',
    'Hoje tem show de K-Pop com lightstick e chuva de estrelas!',
    'Alerta de missão espacial: capivara astronauta pronta para decolar!',
    'Festival das cerejeiras: hora de abrir o leque de papel sakura!',
    'Festa junina no ateliê com fogueira, bandeirolas e chapéu de palha!',
    'A bonequinha encontrou um dragãozinho de papel no reino encantado!',
  ];

  const handleActivateMode = (mode: GameModeId) => {
    audioRef.current.sparkle();
    const sim = simRef.current;
    sim.gameMode = mode;
    setGameMode(mode);
    setStagePreview('animation');
    sim.t = Math.max(sim.t, 49);
    setCurrentTime(sim.t);

    if (mode === 'battle') {
      const rival = randOutfit(mulberry((Math.random() * 1e9) | 0));
      sim.battleRival = cloneOutfit(rival);
      sim.battleWinner = null;
      rivalSprRef.current = buildSpriteBank(rival.skinTone, rival.paperPattern);
      setBattleRival(rival);
      setBattleWinner(null);
      showToast('Batalha de Looks ativada! Vote na campeã.');
    } else if (mode === 'mystery') {
      const hidden = randOutfit(mulberry((Math.random() * 1e9) | 0));
      sim.outfit = cloneOutfit(hidden);
      sprRef.current = buildSpriteBank(hidden.skinTone, hidden.paperPattern);
      setOutfit(cloneOutfit(hidden));
      sim.mysteryRevealed = 0;
      setMysteryRevealed(0);
      showToast('Look Misterioso! Abra as 5 caixinhas surpresa.');
    } else if (mode === 'roulette') {
      handleRandomLook();
      sim.t = 50;
    } else if (mode === 'runway') {
      sim.runwayScore = 10;
      setRunwayScore(10);
      handleUpdateAnimCfg({ idleStyle: 'runwayPose', finaleStyle: 'runway' });
      showToast('Desfile na passarela iniciado!');
    } else if (mode === 'colorChallenge') {
      const pick = PAPER_PATTERNS[Math.floor(Math.random() * PAPER_PATTERNS.length)].id;
      sim.challengePaper = pick;
      setChallengePaper(pick);
      showToast(`Desafio: monte um look usando o papel ${PAPER_PATTERNS.find((p) => p.id === pick)?.name}!`);
    } else if (mode === 'speedrun') {
      sim.speedrunLeft = 45;
      sim.speedrunRunning = true;
      setSpeedrunLeft(45);
      setSpeedrunRunning(true);
      showToast('Speedrun de 45 segundos iniciado!');
    } else if (mode === 'story') {
      const line = STORY_PROMPTS[Math.floor(Math.random() * STORY_PROMPTS.length)];
      sim.storyLine = line;
      setStoryLine(line);
      showToast('Modo História ativado!');
    } else if (mode === 'photoshoot') {
      sim.photoFlash = 1;
      handleUpdateAnimCfg({ idleStyle: 'victory', finaleStyle: 'polaroid' });
      audioRef.current.click();
      showToast('Estúdio Polaroid pronto! Clique em Fotografar.');
    } else if (mode === 'chaos') {
      const crazy = randOutfit(mulberry((Math.random() * 1e9) | 0));
      sim.outfit = cloneOutfit(crazy);
      sprRef.current = buildSpriteBank(crazy.skinTone, crazy.paperPattern);
      setOutfit(cloneOutfit(crazy));
      handleUpdateAnimCfg({ idleStyle: 'jump', finaleStyle: 'petals' });
      showToast('Modo Caos Criativo ativado!');
    } else if (mode === 'origamiPure') {
      handleUpdateAppearance({ dollBase: 'origamiDoll', paperPattern: 'origami' });
      handleSetSlot('top', 22);
      handleSetBg(27);
      showToast('Kirigami Puro: papel jornal e dobraduras!');
    } else {
      showToast('Ateliê Livre ativado.');
    }
  };

  const handleUnwrapMystery = () => {
    const sim = simRef.current;
    const next = Math.min(5, sim.mysteryRevealed + 1);
    sim.mysteryRevealed = next;
    setMysteryRevealed(next);
    audioRef.current.pop(1);
    const m = stageMetrics(sim.layout);
    burstAt({ x: m.rootX, y: m.rootY - 120 * m.scale }, [PAL.gold, PAL.pink, PAL.sky]);
    if (next === 5) {
      audioRef.current.tada();
      celebrate(m.rootX, m.rootY - 100, 22);
      showToast('Look Misterioso completo revelado!');
    }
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

  const handleClearAcc = () => {
    audioRef.current.uiTick();
    const sim = simRef.current;
    for (const k of ACC_KEYS) sim.outfit.acc[k] = false;
    setOutfit(cloneOutfit(sim.outfit));
    showToast('Acessórios removidos');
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

  const handleUpdateAnimCfg = (patch: Partial<AnimConfig>) => {
    audioRef.current.uiTick();
    const next = { ...animCfg, ...patch };
    setAnimCfg(next);
    simRef.current.animCfg = next;
  };

  const handleApplyCollection = (col: EpisodeCollection) => {
    audioRef.current.sparkle();
    const sim = simRef.current;
    const accMap = Object.fromEntries(ACC_KEYS.map((k) => [k, col.acc.includes(k)])) as Record<AccKey, boolean>;
    const nextOutfit: Outfit = {
      hairShape: col.hairShape,
      hairColor: col.hairColor,
      top: col.top,
      bottom: col.bottom,
      shoes: col.shoes,
      skinTone: sim.outfit.skinTone,
      expression: col.expression,
      paperPattern: col.paperPattern,
      dollBase: col.dollBase ?? 'classic',
      pet: col.pet ?? 'none',
      acc: accMap,
    };
    sim.outfit = cloneOutfit(nextOutfit);
    sprRef.current = buildSpriteBank(nextOutfit.skinTone, nextOutfit.paperPattern);

    if (col.bgIdx !== sim.bg) {
      sim.bgFade = { from: sim.bg, to: col.bgIdx, t0: sim.amb, dur: 1.1 };
      sim.bg = col.bgIdx;
      setBgIdx(col.bgIdx);
    }

    const nextAnim: AnimConfig = {
      entryStyle: col.entryStyle,
      idleStyle: col.idleStyle,
      finaleStyle: col.finaleStyle,
      pieceReactions: animCfg.pieceReactions,
    };
    sim.animCfg = nextAnim;
    setAnimCfg(nextAnim);
    setOutfit(cloneOutfit(nextOutfit));
    setThumbCfg((prev) => ({
      ...prev,
      headline: col.thumbHeadline,
      subline: col.thumbSubline,
      badgeText: col.thumbBadge,
    }));
    showToast(`Coleção "${col.name}" aplicada!`);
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
    sim.outfit = randOutfit(mulberry(sim.seed), sim.outfit);
    sprRef.current = buildSpriteBank(sim.outfit.skinTone, sim.outfit.paperPattern);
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

  // Sequence Builder Actions
  const applySequenceItemToStage = (item: DollSequenceItem, idx: number | null, transition = true) => {
    const sim = simRef.current;
    sim.outfit = cloneOutfit(item.outfit);
    sim.animCfg = { ...item.animCfg };
    sprRef.current = buildSpriteBank(item.outfit.skinTone, item.outfit.paperPattern);
    if (transition && item.bgIdx !== sim.bg) {
      sim.bgFade = { from: sim.bg, to: item.bgIdx, t0: sim.amb, dur: 1.0 };
    }
    sim.bg = item.bgIdx;
    sim.speed = sim.seqPlay.active ? 60 / Math.max(5, item.durationSec) : 1;
    setOutfit(cloneOutfit(item.outfit));
    setBgIdx(item.bgIdx);
    setAnimCfg({ ...item.animCfg });
    if (idx !== null) {
      sim.seqPlay.index = idx;
      setActiveSeqIndex(idx);
    }
  };

  const handleAddCurrentToSequence = () => {
    if (sequences.length >= MAX_SEQUENCE_ITEMS) {
      showToast(`Limite máximo de ${MAX_SEQUENCE_ITEMS} sequências atingido.`);
      return;
    }
    audioRef.current.sparkle();
    const bgName = BG_NAMES[bgIdx]?.name ?? `Look ${sequences.length + 1}`;
    const nextItem: DollSequenceItem = {
      id: makeSeqId(),
      title: `Boneca ${sequences.length + 1} · ${bgName}`,
      outfit: cloneOutfit(outfit),
      bgIdx,
      animCfg: { ...animCfg },
      durationSec: 20,
    };
    setSequences((prev) => [...prev, nextItem]);
    setSelectedSeqId(nextItem.id);
    showToast(`Adicionada à sequência (${sequences.length + 1}/${MAX_SEQUENCE_ITEMS})`);
  };

  const handleUpdateSelectedFromStage = (id: string) => {
    audioRef.current.uiTick();
    setSequences((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              outfit: cloneOutfit(outfit),
              bgIdx,
              animCfg: { ...animCfg },
            }
          : item
      )
    );
    showToast('Boneca atualizada na sequência!');
  };

  const handleSelectSequenceItem = (item: DollSequenceItem) => {
    audioRef.current.uiTick();
    setSelectedSeqId(item.id);
    const idx = sequences.findIndex((s) => s.id === item.id);
    applySequenceItemToStage(item, simRef.current.seqPlay.active ? Math.max(0, idx) : null, true);
    if (simRef.current.seqPlay.active) {
      handleRestart();
    }
    setStagePreview('animation');
  };

  const handleUpdateSequenceItem = (id: string, patch: Partial<Pick<DollSequenceItem, 'title' | 'durationSec'>>) => {
    setSequences((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleMoveSequenceItem = (id: string, dir: -1 | 1) => {
    audioRef.current.uiTick();
    setSequences((prev) => {
      const i = prev.findIndex((x) => x.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(i, 1);
      copy.splice(j, 0, moved);
      return copy;
    });
  };

  const handleDuplicateSequenceItem = (id: string) => {
    if (sequences.length >= MAX_SEQUENCE_ITEMS) return;
    audioRef.current.uiTick();
    setSequences((prev) => {
      const i = prev.findIndex((x) => x.id === id);
      if (i < 0 || prev.length >= MAX_SEQUENCE_ITEMS) return prev;
      const src = prev[i];
      const dup: DollSequenceItem = {
        ...src,
        id: makeSeqId(),
        title: `${src.title} (cópia)`,
        outfit: cloneOutfit(src.outfit),
        animCfg: { ...src.animCfg },
      };
      const copy = [...prev];
      copy.splice(i + 1, 0, dup);
      return copy;
    });
  };

  const handleDeleteSequenceItem = (id: string) => {
    audioRef.current.uiTick();
    setSequences((prev) => prev.filter((x) => x.id !== id));
    if (selectedSeqId === id) setSelectedSeqId(null);
  };

  const handleFillCollections10 = () => {
    audioRef.current.sparkle();
    const existingCount = sequences.length;
    if (existingCount >= MAX_SEQUENCE_ITEMS) return;
    const needed = MAX_SEQUENCE_ITEMS - existingCount;
    const additions: DollSequenceItem[] = [];
    for (let i = 0; i < needed; i++) {
      const col = COLLECTIONS[(existingCount + i) % COLLECTIONS.length];
      additions.push(collectionToSequenceItem(col, 20, (existingCount + i) % SKIN_TONES.length));
    }
    setSequences((prev) => [...prev, ...additions]);
    showToast(`Sequência completada para ${MAX_SEQUENCE_ITEMS} bonecas!`);
  };

  const handleGenerateRandom10 = () => {
    audioRef.current.sparkle();
    const list: DollSequenceItem[] = [];
    const entryStyles: EntryAnimStyle[] = ['popup', 'scissor', 'slide', 'drop'];
    const idleStyles: IdleAnimStyle[] = ['breeze', 'twirl', 'heart', 'float'];
    const finaleStyles: FinaleAnimStyle[] = ['banner', 'runway', 'petals', 'polaroid'];
    for (let i = 0; i < MAX_SEQUENCE_ITEMS; i++) {
      const seed = ((Math.random() * 1e9) | 0) + i * 977;
      const rnd = mulberry(seed);
      const bg = Math.floor(rnd() * BG_NAMES.length);
      const o = randOutfit(rnd);
      o.skinTone = i % SKIN_TONES.length;
      list.push({
        id: makeSeqId(),
        title: `Boneca ${i + 1} · ${BG_NAMES[bg].name}`,
        outfit: o,
        bgIdx: bg,
        durationSec: 20,
        animCfg: {
          entryStyle: entryStyles[i % entryStyles.length],
          idleStyle: idleStyles[i % idleStyles.length],
          finaleStyle: finaleStyles[i % finaleStyles.length],
          pieceReactions: true,
        },
      });
    }
    setSequences(list);
    setSelectedSeqId(list[0].id);
    showToast('10 bonecas aleatórias criadas na sequência!');
  };

  const handleClearSequences = () => {
    audioRef.current.uiTick();
    handleStopSequencePlay();
    setSequences([]);
    setSelectedSeqId(null);
  };

  const handleStartSequencePlay = (startIdx = 0) => {
    if (sequences.length === 0) return;
    const safeIdx = clamp(startIdx, 0, sequences.length - 1);
    const sim = simRef.current;
    sim.seqPlay.items = sequences;
    sim.seqPlay.active = true;
    sim.seqPlay.index = safeIdx;
    setSequencePlayActive(true);
    setStagePreview('animation');
    applySequenceItemToStage(sequences[safeIdx], safeIdx, true);
    handleRestart();
    showToast(`Reproduzindo sequência (${safeIdx + 1}/${sequences.length})`);
  };

  const handleStopSequencePlay = () => {
    const sim = simRef.current;
    sim.seqPlay.active = false;
    sim.speed = 1;
    setSequencePlayActive(false);
    setActiveSeqIndex(null);
  };

  // Video export (single look OR up to 10-doll sequence compilation)
  const codecMime = useMemo(() => pickMime(), []);
  const startRecordingSession = (mode: 'single' | 'sequence') => {
    if (recRef.current.phase) return;
    if (mode === 'sequence' && sequences.length === 0) {
      showToast('Adicione pelo menos 1 boneca à sequência.');
      return;
    }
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
    const targetDur =
      mode === 'sequence' ? sequences.reduce((acc, s) => acc + s.durationSec, 0) : durSel;

    recRef.current.snapshot = {
      t: sim.t,
      cycle: sim.cycle,
      outfit: cloneOutfit(sim.outfit),
      bg: sim.bg,
      animCfg: { ...sim.animCfg },
      playing: sim.playing,
      auto: sim.auto,
      speed: sim.speed,
      seed: sim.seed,
      seqActive: sim.seqPlay.active,
      seqIndex: sim.seqPlay.index,
    };
    recRef.current.isSequence = mode === 'sequence';
    recRef.current.seqCount = mode === 'sequence' ? sequences.length : 0;
    recRef.current.dur = targetDur;
    recRef.current.fps = fpsSel;
    recRef.current.elapsed = 0;
    recRef.current.chunks = [];
    recRef.current.cancelled = false;
    recRef.current.mime = codecMime;

    if (mode === 'sequence') {
      sim.seqPlay.items = sequences;
      sim.seqPlay.active = true;
      sim.seqPlay.index = 0;
      setSequencePlayActive(true);
      applySequenceItemToStage(sequences[0], 0, false);
      sim.auto = false;
      setAutoMode(false);
    } else {
      sim.seqPlay.active = false;
      setSequencePlayActive(false);
      sim.speed = durSel < 60 ? 60 / durSel : 1;
      sim.auto = true;
      setAutoMode(true);
    }
    handleRestart();

    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl(null);

    const stream = cv.captureStream(fpsSel);
    if (includeAudio && audioRef.current.recDest) {
      for (const tr of audioRef.current.recDest.stream.getAudioTracks()) stream.addTrack(tr);
    }
    recRef.current.stream = stream;

    const bitrate = targetDur <= 60 ? (fpsSel === 60 ? 14000000 : 9000000) : targetDur <= 180 ? 8000000 : 6000000;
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
      const wasSeq = recRef.current.isSequence;
      const seqCount = recRef.current.seqCount;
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
        sim.animCfg = snap.animCfg;
        sim.auto = snap.auto;
        sim.speed = snap.speed;
        sim.seed = snap.seed;
        sim.playing = snap.playing;
        sim.seqPlay.active = snap.seqActive;
        sim.seqPlay.index = snap.seqIndex;
        sprRef.current = buildSpriteBank(snap.outfit.skinTone, snap.outfit.paperPattern);
        setOutfit(cloneOutfit(snap.outfit));
        setBgIdx(snap.bg);
        setAnimCfg(snap.animCfg);
        setAutoMode(snap.auto);
        setPlaying(snap.playing);
        setSequencePlayActive(snap.seqActive);
        setActiveSeqIndex(snap.seqActive ? snap.seqIndex : null);
      }
      recRef.current.snapshot = null;
      recRef.current.phase = null;
      recRef.current.isSequence = false;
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
      const dim = layoutMode === 'youtube16x9' ? '1920x1080' : '1080x1920';
      const name = wasSeq
        ? `kirigami-sequencia-${seqCount}-bonecas-${dim}.${ext}`
        : `kirigami-${dim}-${recRef.current.dur}s.${ext}`;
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
    setRecLabel(mode === 'sequence' ? `Gravando 1/${sequences.length}…` : 'Gravando animação…');
    setRecProgress(0);
    setRecElapsed(0);
    recorder.start(1000);
    showToast(
      mode === 'sequence'
        ? `Gravando sequência de ${sequences.length} bonecas (${fmtTime(targetDur)}) — mantenha a aba visível`
        : `Gravando ${fmtTime(targetDur)} em ${layoutMode === 'youtube16x9' ? '1920×1080' : '1080×1920'} — mantenha a aba visível`
    );
  };

  const startExport = () => startRecordingSession('single');
  const startSequenceExport = () => startRecordingSession('sequence');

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

  const activeAccCount = ACC_KEYS.filter((k) => outfit.acc[k]).length;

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
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'timeline'
                  ? 'border-[#D9484B] text-[#4A3826]'
                  : 'border-transparent hover:text-[#4A3826]'
              }`}
            >
              Cenas
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('wardrobe');
                setStagePreview('animation');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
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
                setActiveTab('sequences');
                setStagePreview('animation');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'sequences'
                  ? 'border-[#D9484B] text-[#4A3826]'
                  : 'border-transparent hover:text-[#4A3826]'
              }`}
            >
              Sequências (10x)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('thumbnail');
                setStagePreview('thumbnail');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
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
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'seo'
                  ? 'border-[#D9484B] text-[#4A3826]'
                  : 'border-transparent hover:text-[#4A3826]'
              }`}
            >
              SEO Kids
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
        className="max-w-[1460px] w-full mx-auto px-5 py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] gap-6 items-start"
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
            {activeDimLabel} <span aria-hidden="true">·</span> {BG_NAMES[bgIdx]?.emoji} {BG_NAMES[bgIdx]?.name}
          </p>

          {sequencePlayActive && sequences.length > 0 && activeSeqIndex !== null && (
            <div className="w-full max-w-[960px] flex flex-wrap items-center justify-between gap-2 bg-[#FFFBF2] border border-[#D9BE93] rounded-xl px-3.5 py-2 shadow-sm">
              <span className="text-xs font-extrabold text-[#4A3826] tabular-nums">
                Sequência {activeSeqIndex + 1}/{sequences.length} · {sequences[activeSeqIndex]?.title}
              </span>
              <div className="flex items-center gap-1 flex-wrap">
                {sequences.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!!recPhase}
                    onClick={() => handleStartSequencePlay(idx)}
                    className={`w-6 h-6 rounded-md text-[11px] font-extrabold tabular-nums cursor-pointer ${
                      idx === activeSeqIndex
                        ? 'bg-[#D9484B] text-[#FFF3E2]'
                        : 'bg-[#F3E4C8] text-[#4A3826] hover:bg-[#EBD5AE]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right: Studio Craft Panel */}
        <aside className="bg-gradient-to-b from-[#EBD5AE] to-[#DEC294] border border-[#B9945F] rounded-2xl p-4 shadow-[0_20px_48px_rgba(122,82,40,0.22)] lg:sticky lg:top-20 lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto">
          {/* Top Studio Tabs */}
          <div className="grid grid-cols-6 gap-1 p-1 bg-[#D6B785]/60 rounded-xl mb-3">
            {(
              [
                ['timeline', 'Cenas'],
                ['wardrobe', 'Roupas'],
                ['sequences', 'Série'],
                ['thumbnail', 'Capa'],
                ['seo', 'SEO'],
                ['export', 'Vídeo'],
              ] as [StudioTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  if (id === 'thumbnail') setStagePreview('thumbnail');
                  else if (id === 'timeline' || id === 'wardrobe' || id === 'sequences') setStagePreview('animation');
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

          {/* TAB 1: TIMELINE, 11 MODES, 35 SCENES & 16 POSES */}
          {activeTab === 'timeline' && (
            <div className="space-y-3">
              {/* Sub-tabs */}
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#FFFBF2]/70 border border-[#D9BE93] rounded-xl">
                {(
                  [
                    ['player', 'Tempo'],
                    ['modes', 'Modos (10+)'],
                    ['scenes', '35 Cenários'],
                    ['animations', '16 Poses'],
                  ] as [TimelineSubTab, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTimelineSub(id)}
                    className={`py-1.5 px-1 text-[10.5px] font-extrabold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      timelineSub === id
                        ? 'bg-[#33507E] text-[#FFF3E2]'
                        : 'text-[#5C4326] hover:bg-[#F3E4C8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {timelineSub === 'player' && (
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
              )}

              {timelineSub === 'modes' && (
                <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[#4A3826] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#D9484B]" /> 11 Modos de Jogo &amp; Show
                    </h2>
                    <span className="text-[11px] font-extrabold text-[#33507E]">
                      {GAME_MODES.find((gm) => gm.id === gameMode)?.emoji}{' '}
                      {GAME_MODES.find((gm) => gm.id === gameMode)?.name}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {GAME_MODES.map((gm) => (
                      <button
                        key={gm.id}
                        type="button"
                        onClick={() => handleActivateMode(gm.id)}
                        className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          gameMode === gm.id
                            ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                            : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826] hover:bg-[#F6EAD2]'
                        }`}
                      >
                        <div className="text-xs font-extrabold truncate">
                          {gm.emoji} {gm.name}
                        </div>
                        <div
                          className={`text-[10px] font-bold truncate mt-0.5 ${
                            gameMode === gm.id ? 'text-[#E3ECF9]' : 'text-[#7A6244]'
                          }`}
                        >
                          {gm.desc}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Interactive controls for the selected mode */}
                  {gameMode === 'battle' && (
                    <div className="p-2.5 rounded-xl bg-[#FBEAE6] border border-[#D9484B]/40 space-y-2">
                      <p className="text-xs font-extrabold text-[#4A3826]">Batalha 2 Bonecas no Palco</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            simRef.current.battleWinner = 'player';
                            setBattleWinner('player');
                            audioRef.current.tada();
                            showToast('Sua boneca venceu a batalha!');
                          }}
                          className={`py-1.5 px-2 rounded-lg text-xs font-extrabold border cursor-pointer ${
                            battleWinner === 'player'
                              ? 'bg-[#FFE066] border-[#9C6F1E] text-[#4A3826]'
                              : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                          }`}
                        >
                          👑 Votar Esquerda
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            simRef.current.battleWinner = 'rival';
                            setBattleWinner('rival');
                            audioRef.current.tada();
                            showToast('Rival venceu a batalha!');
                          }}
                          className={`py-1.5 px-2 rounded-lg text-xs font-extrabold border cursor-pointer ${
                            battleWinner === 'rival'
                              ? 'bg-[#FFE066] border-[#9C6F1E] text-[#4A3826]'
                              : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                          }`}
                        >
                          👑 Votar Direita
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleActivateMode('battle')}
                        className="w-full py-1.5 rounded-lg bg-[#FFFDF6] border border-[#C9A870] text-xs font-extrabold text-[#33507E] cursor-pointer"
                      >
                        Sortear Nova Rival
                      </button>
                    </div>
                  )}

                  {gameMode === 'mystery' && (
                    <div className="p-2.5 rounded-xl bg-[#F6EAD2] border border-[#C9A870] space-y-2">
                      <p className="text-xs font-extrabold text-[#4A3826]">
                        Caixinhas abertas: {mysteryRevealed} / 5
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          disabled={mysteryRevealed >= 5}
                          onClick={handleUnwrapMystery}
                          className="py-2 px-2 rounded-lg bg-[#D9484B] disabled:opacity-50 text-[#FFF3E2] text-xs font-extrabold cursor-pointer"
                        >
                          🎁 Abrir Próxima
                        </button>
                        <button
                          type="button"
                          onClick={() => handleActivateMode('mystery')}
                          className="py-2 px-2 rounded-lg bg-[#FFFDF6] border border-[#C9A870] text-xs font-extrabold text-[#4A3826] cursor-pointer"
                        >
                          Novo Mistério
                        </button>
                      </div>
                    </div>
                  )}

                  {gameMode === 'colorChallenge' && (
                    <div className="p-2.5 rounded-xl bg-[#EAF1F9] border border-[#33507E]/30 space-y-2">
                      <p className="text-xs font-extrabold text-[#24395C]">
                        Papel do desafio: {PAPER_PATTERNS.find((p) => p.id === challengePaper)?.name}
                      </p>
                      <p className="text-[11px] font-bold text-[#4A3826]">
                        {outfit.paperPattern === challengePaper
                          ? '✅ Desafio cumprido com sucesso!'
                          : 'Vá em Roupas → Papéis e aplique esse padrão.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleActivateMode('colorChallenge')}
                        className="w-full py-1.5 rounded-lg bg-[#FFFDF6] border border-[#C9A870] text-xs font-extrabold text-[#33507E] cursor-pointer"
                      >
                        Sortear Outro Papel
                      </button>
                    </div>
                  )}

                  {gameMode === 'speedrun' && (
                    <div className="p-2.5 rounded-xl bg-[#FBEAE6] border border-[#D9484B]/40 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#4A3826] tabular-nums">
                        ⏱️ Restam {speedrunLeft}s {speedrunRunning ? '· Montando!' : '· Finalizado'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleActivateMode('speedrun')}
                        className="px-3 py-1.5 rounded-lg bg-[#D9484B] text-[#FFF3E2] text-xs font-extrabold cursor-pointer"
                      >
                        Reiniciar 45s
                      </button>
                    </div>
                  )}

                  {gameMode === 'story' && (
                    <div className="p-2.5 rounded-xl bg-[#FFFDF6] border border-[#C9A870] space-y-2">
                      <p className="text-xs font-bold text-[#4A3826]">📖 {storyLine}</p>
                      <button
                        type="button"
                        onClick={() => handleActivateMode('story')}
                        className="w-full py-1.5 rounded-lg bg-[#33507E] text-[#FFF3E2] text-xs font-extrabold cursor-pointer"
                      >
                        Nova Missão de História
                      </button>
                    </div>
                  )}

                  {gameMode === 'runway' && (
                    <div className="p-2.5 rounded-xl bg-[#F6EAD2] border border-[#C08F2F] flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#4A3826]">⭐ Nota atual: {runwayScore ?? 10}/10</span>
                      <div className="flex gap-1">
                        {[8, 9, 10].map((score) => (
                          <button
                            key={score}
                            type="button"
                            onClick={() => {
                              simRef.current.runwayScore = score;
                              setRunwayScore(score);
                              audioRef.current.tada();
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#FFE066] border border-[#9C6F1E] text-xs font-extrabold cursor-pointer"
                          >
                            {score}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {gameMode === 'photoshoot' && (
                    <button
                      type="button"
                      onClick={() => {
                        simRef.current.photoFlash = 1;
                        audioRef.current.click();
                        audioRef.current.sparkle();
                        showToast('Clique Polaroid disparado!');
                      }}
                      className="w-full py-2 rounded-xl bg-[#D9484B] text-[#FFF3E2] text-xs font-extrabold cursor-pointer"
                    >
                      📸 Bater Foto Polaroid
                    </button>
                  )}

                  {(gameMode === 'roulette' || gameMode === 'chaos' || gameMode === 'origamiPure') && (
                    <button
                      type="button"
                      onClick={() => handleActivateMode(gameMode)}
                      className="w-full py-2 rounded-xl bg-[#F6DFA0] border border-[#C08F2F] text-xs font-extrabold text-[#4A3826] cursor-pointer"
                    >
                      🎲 Sortear Nova Combinação do Modo
                    </button>
                  )}
                </div>
              )}

              {timelineSub === 'scenes' && (
                <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870]">
                  <div className="flex items-center justify-between mb-2.5">
                    <h2 className="font-display text-base font-bold text-[#4A3826] flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-[#D9484B]" /> {BG_NAMES.length} Cenários Kirigami
                    </h2>
                    <span className="text-[11px] font-extrabold text-[#7A6244]">Com elementos vivos</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {BG_NAMES.map((bg, idx) => (
                      <button
                        key={bg.name}
                        type="button"
                        onClick={() => handleSetBg(idx)}
                        className={`p-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                          bgIdx === idx
                            ? 'border-[#33507E] ring-2 ring-[#33507E]/30 bg-[#EAF1F9]'
                            : 'border-[#C9A870] bg-[#FFFDF6] hover:border-[#C08F2F]'
                        }`}
                      >
                        {bgThumbs[idx] ? (
                          <img
                            src={bgThumbs[idx]}
                            alt={bg.name}
                            referrerPolicy="no-referrer"
                            className={`w-full rounded-lg object-cover border border-[#E0C68A] ${
                              layoutMode === 'youtube16x9' ? 'aspect-video' : 'aspect-[9/14]'
                            }`}
                          />
                        ) : (
                          <div
                            className={`w-full rounded-lg bg-[#F3E4C8] flex items-center justify-center text-lg ${
                              layoutMode === 'youtube16x9' ? 'aspect-video' : 'aspect-[9/14]'
                            }`}
                          >
                            {bg.emoji}
                          </div>
                        )}
                        <span className="block text-[10px] font-extrabold text-[#4A3826] mt-1 leading-tight truncate">
                          {bg.emoji} {bg.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {timelineSub === 'animations' && (
                <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-3">
                  <h2 className="font-display text-base font-bold text-[#4A3826] flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-[#D9484B]" /> Biblioteca de Animações &amp; 16 Poses
                  </h2>

                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Entrada das Peças</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          ['popup', 'Desdobrar Pop-up'],
                          ['scissor', 'Tesoura Recortando'],
                          ['slide', 'Voar Curvado'],
                          ['drop', 'Queda Fofa'],
                        ] as [EntryAnimStyle, string][]
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleUpdateAnimCfg({ entryStyle: id })}
                          className={`py-2 px-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                            animCfg.entryStyle === id
                              ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                              : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                      16 Poses &amp; Movimentos Idle
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {IDLE_POSES.map((pose) => (
                        <button
                          key={pose.id}
                          type="button"
                          onClick={() => handleUpdateAnimCfg({ idleStyle: pose.id })}
                          className={`py-2 px-2 rounded-xl border text-left text-[11px] font-extrabold cursor-pointer truncate ${
                            animCfg.idleStyle === pose.id
                              ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                              : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                          }`}
                        >
                          {pose.emoji} {pose.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Grande Final (52s–60s)</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          ['banner', 'Faixa Kirigami'],
                          ['runway', 'Desfile Real'],
                          ['petals', 'Chuva de Pétalas'],
                          ['polaroid', 'Foto Polaroid'],
                        ] as [FinaleAnimStyle, string][]
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleUpdateAnimCfg({ finaleStyle: id })}
                          className={`py-2 px-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                            animCfg.finaleStyle === id
                              ? 'bg-[#D9484B] border-[#A93A3E] text-[#FFF3E2]'
                              : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FFFDF6] border border-[#D9BE93] text-xs font-extrabold text-[#4A3826] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={animCfg.pieceReactions}
                      onChange={(e) => handleUpdateAnimCfg({ pieceReactions: e.target.checked })}
                      className="w-4 h-4 accent-[#D9484B]"
                    />
                    <span>Reações por peça (sacudir cabelo novo / girar saia)</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WARDROBE, 17 BASES, 12 PETS, 192 HAIRS, 32 TOPS, 28 BOTTOMS, 26 SHOES, 49 ACCESSORIES */}
          {activeTab === 'wardrobe' && uiThumbs && (
            <div className="space-y-3">
              {/* Wardrobe Sub-tabs */}
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#FFFBF2]/70 border border-[#D9BE93] rounded-xl">
                {(
                  [
                    ['collections', `Coleções (${COLLECTIONS.length})`],
                    ['clothes', 'Boneca & Look'],
                    ['hair', `Cabelos (${HAIR_SHAPES.length * HAIR_COLORS.length})`],
                    ['acc', `Extras (${activeAccCount})`],
                  ] as [WardrobeSubTab, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setWardrobeSub(id)}
                    className={`py-1.5 px-1 text-[10.5px] font-extrabold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      wardrobeSub === id
                        ? 'bg-[#33507E] text-[#FFF3E2]'
                        : 'text-[#5C4326] hover:bg-[#F3E4C8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* SUBTAB 1: EPISODE COLLECTIONS */}
              {wardrobeSub === 'collections' && (
                <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[#4A3826] flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#D9484B]" /> {COLLECTIONS.length} Coleções de Episódio
                    </h2>
                    <button
                      type="button"
                      onClick={handleRandomLook}
                      className="text-xs font-extrabold text-[#33507E] hover:underline cursor-pointer"
                    >
                      Sortear tudo
                    </button>
                  </div>
                  <p className="text-[11px] font-bold text-[#7A6244]">
                    Um clique monta boneca base, pet, roupa, cenário animado, papel e capa CTR do episódio.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {COLLECTIONS.map((col) => {
                      const active =
                        bgIdx === col.bgIdx &&
                        outfit.top === col.top &&
                        outfit.bottom === col.bottom &&
                        outfit.shoes === col.shoes;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => handleApplyCollection(col)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#D9484B] bg-[#FBEAE6] ring-2 ring-[#D9484B]/25'
                              : 'border-[#C9A870] bg-[#FFFDF6] hover:bg-[#F6EAD2]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xl leading-none">{col.emoji}</span>
                            <div className="min-w-0">
                              <span className="block text-xs font-extrabold text-[#4A3826] truncate">{col.name}</span>
                              <span className="block text-[10px] font-bold text-[#7A6244] truncate">
                                {BG_NAMES[col.bgIdx]?.name}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SUBTAB 2: 17 BASES, 12 PETS, SKIN, 16 EXPRESSIONS, 24 PAPER PATTERNS, 32 TOPS, 28 BOTTOMS, 26 SHOES */}
              {wardrobeSub === 'clothes' && (
                <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-4">
                  {/* 17 Doll Bases */}
                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                      Boneca Base ({DOLL_BASE_DEFS.length} personagens)
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {DOLL_BASE_DEFS.map((db) => (
                        <button
                          key={db.id}
                          type="button"
                          title={db.name}
                          onClick={() => handleUpdateAppearance({ dollBase: db.id as DollBaseId })}
                          className={`py-1.5 px-2 rounded-xl border text-[10.5px] font-extrabold cursor-pointer truncate ${
                            outfit.dollBase === db.id
                              ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                              : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                          }`}
                        >
                          {db.emoji} {db.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 12 Paper Pets */}
                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                      Pets de Papel ({PET_DEFS.length - 1} companheiros)
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {PET_DEFS.map((pt) => (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => handleUpdateAppearance({ pet: pt.id as PetId })}
                          className={`py-1.5 px-2 rounded-xl border text-[10.5px] font-extrabold cursor-pointer truncate ${
                            outfit.pet === pt.id
                              ? 'bg-[#E4F4EA] border-[#5FA383] text-[#2E5B44]'
                              : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                          }`}
                        >
                          {pt.emoji} {pt.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Skin & 16 Expressions */}
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Tom de Pele ({SKIN_TONES.length})</p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {SKIN_TONES.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            title={st.name}
                            onClick={() => handleUpdateAppearance({ skinTone: st.id })}
                            className={`h-8 rounded-xl border-2 transition-transform cursor-pointer ${
                              outfit.skinTone === st.id
                                ? 'border-[#33507E] scale-105 ring-2 ring-[#33507E]/30'
                                : 'border-white shadow-sm'
                            }`}
                            style={{ backgroundColor: st.base }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                        Expressão Facial ({EXPRESSIONS.length})
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {EXPRESSIONS.map((ex) => (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => handleUpdateAppearance({ expression: ex.id })}
                            className={`py-1.5 px-2 rounded-xl border text-[10.5px] font-extrabold cursor-pointer truncate ${
                              outfit.expression === ex.id
                                ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                                : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                            }`}
                          >
                            {ex.emoji} {ex.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="text-[11px] font-extrabold text-[#7A6244] flex items-center gap-1">
                          <Palette className="w-3.5 h-3.5 text-[#D9484B]" /> {PAPER_PATTERNS.length} Padrões de Papel
                        </p>
                        <button
                          type="button"
                          onClick={handleRandomPattern}
                          className="text-[11px] font-extrabold text-[#33507E] hover:underline cursor-pointer"
                        >
                          Sortear Padrão
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {PAPER_PATTERNS.map((pat) => (
                          <button
                            key={pat.id}
                            type="button"
                            onClick={() => handleUpdateAppearance({ paperPattern: pat.id })}
                            className={`flex items-center gap-1.5 py-1.5 px-2 rounded-xl border text-[10.5px] font-extrabold cursor-pointer ${
                              outfit.paperPattern === pat.id
                                ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                                : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-[#B9945F] shrink-0"
                              style={{ backgroundColor: pat.swatch }}
                            />
                            <span className="truncate">{pat.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 32 Tops */}
                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5 flex items-center gap-1">
                      <Shirt className="w-3.5 h-3.5 text-[#D9484B]" /> {TOP_NAMES.length} Blusas &amp; Vestidos
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {TOP_NAMES.map((n, i) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => handleSetSlot('top', i)}
                          className={`flex items-center gap-2 p-1.5 rounded-xl border text-left text-[11px] font-extrabold cursor-pointer ${
                            outfit.top === i
                              ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                              : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                          }`}
                        >
                          <img src={uiThumbs.top[i]} alt="" className="w-8 h-8 object-contain shrink-0" />
                          <span className="truncate">{n}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 28 Bottoms */}
                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                      {BOTTOM_NAMES.length} Saias &amp; Calças
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {BOTTOM_NAMES.map((n, i) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => handleSetSlot('bottom', i)}
                          className={`flex items-center gap-2 p-1.5 rounded-xl border text-left text-[11px] font-extrabold cursor-pointer ${
                            outfit.bottom === i
                              ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                              : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                          }`}
                        >
                          <img src={uiThumbs.bottom[i]} alt="" className="w-8 h-8 object-contain shrink-0" />
                          <span className="truncate">{n}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 26 Shoes */}
                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                      {SHOE_NAMES.length} Sapatos (encaixe nos pés)
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {SHOE_NAMES.map((n, i) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => handleSetSlot('shoes', i)}
                          className={`flex items-center gap-2 p-1.5 rounded-xl border text-left text-[11px] font-extrabold cursor-pointer ${
                            outfit.shoes === i
                              ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                              : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                          }`}
                        >
                          <img src={uiThumbs.shoes[i]} alt="" className="w-8 h-8 object-contain shrink-0" />
                          <span className="truncate">{n}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB 3: 16 SHAPES × 12 COLORS = 192 HAIRS + 40 PRESETS */}
              {wardrobeSub === 'hair' && (
                <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[#4A3826]">
                      Cabelos: {HAIR_SHAPES.length} Formas × {HAIR_COLORS.length} Cores ({HAIR_SHAPES.length * HAIR_COLORS.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        handleSetHair(
                          Math.floor(Math.random() * HAIR_SHAPES.length),
                          Math.floor(Math.random() * HAIR_COLORS.length)
                        )
                      }
                      className="text-xs font-extrabold text-[#33507E] hover:underline cursor-pointer"
                    >
                      Sortear Cabelo
                    </button>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                      1. Cor do Cabelo ({HAIR_COLORS.length})
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {HAIR_COLORS.map((hc) => (
                        <button
                          key={hc.id}
                          type="button"
                          onClick={() => handleSetHair(outfit.hairShape, hc.id)}
                          className={`flex items-center gap-1.5 py-1.5 px-2 rounded-xl border text-[10.5px] font-extrabold cursor-pointer ${
                            outfit.hairColor === hc.id
                              ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                              : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white shadow-sm shrink-0"
                            style={{
                              background: hc.rainbow
                                ? 'linear-gradient(135deg,#FF5A7A,#FFD166,#5CE1B5,#58B4F2)'
                                : hc.gradient
                                  ? `linear-gradient(135deg,${hc.gradient.join(',')})`
                                  : hc.main,
                            }}
                          />
                          <span className="truncate">{hc.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                      2. Desenho / Forma ({HAIR_SHAPES.length})
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {HAIR_SHAPES.map((shapeName, idx) => (
                        <button
                          key={shapeName}
                          type="button"
                          onClick={() => handleSetHair(idx, outfit.hairColor)}
                          className={`py-2 px-2.5 rounded-xl border text-left text-[11px] font-extrabold cursor-pointer ${
                            outfit.hairShape === idx
                              ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                              : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826]'
                          }`}
                        >
                          {shapeName}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">
                      {HAIR_PRESETS.length} Estilos Prontos
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {HAIR_PRESETS.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSetHair(p.shape, p.color)}
                          className={`flex items-center gap-2 p-1.5 rounded-xl border text-left text-[11px] font-extrabold cursor-pointer ${
                            outfit.hairShape === p.shape && outfit.hairColor === p.color
                              ? 'border-[#33507E] bg-[#EAF1F9] text-[#24395C]'
                              : 'border-[#C9A870] bg-[#FFFDF6] text-[#4A3826]'
                          }`}
                        >
                          <img src={uiThumbs.hairPresets[idx]} alt="" className="w-8 h-8 object-contain shrink-0" />
                          <span className="truncate">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB 4: 49 ACCESSORIES */}
              {wardrobeSub === 'acc' && (
                <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[#4A3826]">
                      {ACC_KEYS.length} Acessórios de Papel
                    </h2>
                    <button
                      type="button"
                      onClick={handleClearAcc}
                      className="text-xs font-extrabold text-[#D9484B] hover:underline cursor-pointer"
                    >
                      Limpar tudo
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {ACC_KEYS.map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleToggleAcc(k)}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border text-[10.5px] font-extrabold cursor-pointer ${
                          outfit.acc[k]
                            ? 'bg-[#E4F4EA] border-[#5FA383] text-[#2E5B44]'
                            : 'bg-[#FFFDF6] border-[#C9A870] text-[#7A6244]'
                        }`}
                      >
                        <img src={uiThumbs.acc[k]} alt="" className="w-8 h-8 object-contain" />
                        <span className="truncate w-full text-center">{ACC_META[k].label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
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

          {/* TAB: SEQUENCE BUILDER (UP TO 10 DOLLS) */}
          {activeTab === 'sequences' && (
            <SequenceBuilderPanel
              sequences={sequences}
              selectedSeqId={selectedSeqId}
              activePlayIndex={activeSeqIndex}
              sequencePlayActive={sequencePlayActive}
              showSeqBanner={showSeqBanner}
              layoutMode={layoutMode}
              fpsSel={fpsSel}
              includeAudio={includeAudio}
              codecMime={codecMime}
              recPhase={recPhase}
              recLabel={recLabel}
              recProgress={recProgress}
              downloadUrl={downloadUrl}
              downloadName={downloadName}
              onToggleBanner={setShowSeqBanner}
              onSetFps={setFpsSel}
              onSetIncludeAudio={setIncludeAudio}
              onAddCurrent={handleAddCurrentToSequence}
              onUpdateSelectedFromStage={handleUpdateSelectedFromStage}
              onSelectItem={handleSelectSequenceItem}
              onUpdateItem={handleUpdateSequenceItem}
              onMoveItem={handleMoveSequenceItem}
              onDuplicateItem={handleDuplicateSequenceItem}
              onDeleteItem={handleDeleteSequenceItem}
              onFillCollections10={handleFillCollections10}
              onGenerateRandom10={handleGenerateRandom10}
              onClearAll={handleClearSequences}
              onStartSequencePlay={handleStartSequencePlay}
              onStopSequencePlay={handleStopSequencePlay}
              onExportSequenceVideo={startSequenceExport}
              onCancelExport={cancelExport}
              onToast={showToast}
            />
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
