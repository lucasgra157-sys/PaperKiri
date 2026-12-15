export type LayoutMode = 'youtube16x9' | 'shorts9x16';

export type AccKey =
  | 'hat'
  | 'necklace'
  | 'boa'
  | 'gloves'
  | 'fan'
  | 'glasses'
  | 'parasol'
  | 'crown'
  | 'wings'
  | 'wand'
  | 'backpack'
  | 'kitty'
  | 'earHeadband'
  | 'giantBow'
  | 'scarf'
  | 'heartBag'
  | 'starGlasses'
  | 'mic'
  | 'bouquet'
  | 'umbrella'
  | 'carnivalMask'
  | 'heroCape'
  | 'flowerCrown'
  | 'mermaidStar'
  | 'balloon'
  | 'angelWings'
  | 'batWings'
  | 'lightstick'
  | 'micGlow'
  | 'mermaidTail'
  | 'knightSword'
  | 'knightShield'
  | 'spaceHelmet'
  | 'sakuraFan'
  | 'paperLantern'
  | 'beadsCollar'
  | 'strawHat'
  | 'galaxyCrown'
  | 'neonGlasses'
  | 'angelHalo'
  | 'kpopEars'
  | 'pandeiro'
  | 'jetpack'
  | 'catTail'
  | 'dragonTail'
  | 'wizardBook'
  | 'origamiCrane'
  | 'newspaperBow'
  | 'capyOrange';

export type SlotKey = 'hair' | 'top' | 'bottom' | 'shoeL' | 'shoeR' | AccKey;

export type ExpressionId =
  | 'happy'
  | 'wink'
  | 'kiss'
  | 'surprised'
  | 'starry'
  | 'sleepy'
  | 'heartEyes'
  | 'tongue'
  | 'puffy'
  | 'vampire'
  | 'robotLed'
  | 'shy'
  | 'cool'
  | 'singing'
  | 'magical'
  | 'dizzy';

export type PaperPatternId =
  | 'plain'
  | 'lace'
  | 'kraft'
  | 'metallic'
  | 'glitter'
  | 'polka'
  | 'stripes'
  | 'gingham'
  | 'stars'
  | 'flowers'
  | 'hearts'
  | 'rainbow'
  | 'holographic'
  | 'sheetMusic'
  | 'origami'
  | 'newspaper'
  | 'watercolor'
  | 'galaxy'
  | 'tartan'
  | 'goldLeaf'
  | 'cardboard'
  | 'pixel'
  | 'confetti'
  | 'clouds';

export type DollBaseId =
  | 'classic'
  | 'kitty'
  | 'robot'
  | 'capybara'
  | 'vampire'
  | 'elf'
  | 'mermaid'
  | 'alien'
  | 'bear'
  | 'bunny'
  | 'angel'
  | 'devil'
  | 'fox'
  | 'panda'
  | 'porcelain'
  | 'starChild'
  | 'origamiDoll';

export type PetId =
  | 'none'
  | 'capybara'
  | 'dragon'
  | 'unicorn'
  | 'kitty'
  | 'puppy'
  | 'bunny'
  | 'fox'
  | 'owl'
  | 'axolotl'
  | 'redPanda'
  | 'penguin'
  | 'butterfly';

export type GameModeId =
  | 'free'
  | 'roulette'
  | 'battle'
  | 'runway'
  | 'mystery'
  | 'colorChallenge'
  | 'speedrun'
  | 'story'
  | 'photoshoot'
  | 'chaos'
  | 'origamiPure';

export type EntryAnimStyle = 'slide' | 'popup' | 'scissor' | 'drop';
export type IdleAnimStyle =
  | 'breeze'
  | 'twirl'
  | 'heart'
  | 'float'
  | 'victory'
  | 'hero'
  | 'ballet'
  | 'rockstar'
  | 'curtsy'
  | 'kpop'
  | 'jump'
  | 'wave'
  | 'meditate'
  | 'runwayPose'
  | 'hug'
  | 'cheer';
export type FinaleAnimStyle = 'banner' | 'runway' | 'petals' | 'polaroid';

export interface AnimConfig {
  entryStyle: EntryAnimStyle;
  idleStyle: IdleAnimStyle;
  finaleStyle: FinaleAnimStyle;
  pieceReactions: boolean;
}

export interface Outfit {
  dollBase: DollBaseId;
  pet: PetId;
  hairShape: number; // 0..15 (16 shapes)
  hairColor: number; // 0..11 (12 colors => 192 combinations)
  top: number; // 0..31 (32 tops/dresses)
  bottom: number; // 0..27 (28 bottoms/skirts)
  shoes: number; // 0..25 (26 shoes)
  skinTone: number; // 0..5 (6 skin tones)
  expression: ExpressionId;
  paperPattern: PaperPatternId;
  acc: Record<AccKey, boolean>;
}

export interface Sprite {
  c: HTMLCanvasElement;
  pad: number;
  ax: number;
  ay: number;
  w: number;
  h: number;
}

export interface StageDef {
  t: number;
  n: string;
  s: string;
}

export type ThumbTemplate = 'transform' | 'mystery' | 'tutorial' | 'surprise';
export type ThumbPalette = 'sunny' | 'berry' | 'sky' | 'pastel';
export type ThumbPose = 'star' | 'wave' | 'closeup';

export interface ThumbnailConfig {
  format: LayoutMode;
  template: ThumbTemplate;
  palette: ThumbPalette;
  pose: ThumbPose;
  headline: string;
  subline: string;
  badgeText: string;
  stickerOutline: boolean;
  showBeforeDoll: boolean;
  showScissors: boolean;
}

export interface EpisodeCollection {
  id: string;
  name: string;
  emoji: string;
  bgIdx: number;
  dollBase?: DollBaseId;
  pet?: PetId;
  hairShape: number;
  hairColor: number;
  top: number;
  bottom: number;
  shoes: number;
  paperPattern: PaperPatternId;
  expression: ExpressionId;
  acc: AccKey[];
  entryStyle: EntryAnimStyle;
  idleStyle: IdleAnimStyle;
  finaleStyle: FinaleAnimStyle;
  thumbHeadline: string;
  thumbSubline: string;
  thumbBadge: string;
}

export const MAX_SEQUENCE_ITEMS = 10;

export interface DollSequenceItem {
  id: string;
  title: string;
  outfit: Outfit;
  bgIdx: number;
  animCfg: AnimConfig;
  durationSec: number;
}
