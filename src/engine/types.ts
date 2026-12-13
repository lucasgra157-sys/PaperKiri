export type LayoutMode = 'youtube16x9' | 'shorts9x16';

export type AccKey =
  | 'hat'
  | 'necklace'
  | 'boa'
  | 'gloves'
  | 'fan'
  | 'glasses'
  | 'parasol';

export type SlotKey =
  | 'hair'
  | 'top'
  | 'bottom'
  | 'shoeL'
  | 'shoeR'
  | AccKey;

export interface Outfit {
  hair: number;
  top: number;
  bottom: number;
  shoes: number;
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
