import {
  ACC_KEYS,
  ACC_META,
  BG_NAMES,
  BOTTOM_NAMES,
  DOLL_BASE_DEFS,
  HAIR_COLORS,
  HAIR_SHAPES,
  PAPER_PATTERNS,
  PET_DEFS,
  SHOE_NAMES,
  TOP_NAMES,
} from './collections';
import { STAGES } from './renderer';
import { fmtTime } from './exporter';
import type { LayoutMode, Outfit } from './types';

export type SeoPresetId = 'transform' | 'diy' | 'story' | 'challenge' | 'shorts';

export interface SeoPresetMeta {
  id: SeoPresetId;
  label: string;
  shortLabel: string;
  defaultBadge: string;
  descriptionFocus: string;
}

export const SEO_PRESETS: SeoPresetMeta[] = [
  {
    id: 'transform',
    label: 'Transformação Antes & Depois',
    shortLabel: 'Transformação',
    defaultBadge: 'ANTES vs DEPOIS',
    descriptionFocus: 'transformação mágica completa passo a passo',
  },
  {
    id: 'diy',
    label: 'Tutorial DIY Kirigami',
    shortLabel: 'Tutorial DIY',
    defaultBadge: 'DIY KIDS',
    descriptionFocus: 'artesanato fácil de recortar e vestir em casa',
  },
  {
    id: 'story',
    label: 'História & Desfile Mágico',
    shortLabel: 'História',
    defaultBadge: 'NOVO EPISÓDIO',
    descriptionFocus: 'historinha criativa e desfile com roupas de papel',
  },
  {
    id: 'challenge',
    label: 'Desafio Qual Look Você Prefere?',
    shortLabel: 'Desafio',
    defaultBadge: 'DESAFIO KIDS',
    descriptionFocus: 'escolha divertida de visuais criativos para crianças',
  },
  {
    id: 'shorts',
    label: 'YouTube Shorts Viral (9:16)',
    shortLabel: 'Shorts 9:16',
    defaultBadge: 'SHORTS KIDS',
    descriptionFocus: 'troca rápida de roupas de papel em formato vertical',
  },
];

export interface BuiltSeoPackage {
  titles: string[];
  thumbHeadline: string;
  thumbSubline: string;
  thumbBadge: string;
  description: string;
  tags: string[];
  hashtags: string[];
}

export function buildYouTubeKidsSeo(params: {
  presetId: SeoPresetId;
  outfit: Outfit;
  bgIdx: number;
  layoutMode: LayoutMode;
  durationSec: number;
  channelName: string;
  dollName: string;
}): BuiltSeoPackage {
  const { presetId, outfit, bgIdx, layoutMode, durationSec, channelName, dollName } = params;
  const doll = dollName.trim() || 'Boneca Kirigami';
  const channel = channelName.trim() || 'Ateliê Kirigami Kids';

  const hairShape = HAIR_SHAPES[outfit.hairShape] ?? HAIR_SHAPES[0];
  const hairColor = HAIR_COLORS[outfit.hairColor]?.name ?? HAIR_COLORS[0].name;
  const hair = `${hairShape} (${hairColor})`;
  const top = TOP_NAMES[outfit.top] ?? TOP_NAMES[0];
  const bottom = BOTTOM_NAMES[outfit.bottom] ?? BOTTOM_NAMES[0];
  const shoes = SHOE_NAMES[outfit.shoes] ?? SHOE_NAMES[0];
  const scenario = BG_NAMES[bgIdx]?.name ?? BG_NAMES[0].name;
  const patternName = PAPER_PATTERNS.find((p) => p.id === outfit.paperPattern)?.name ?? 'Liso Craft';
  const baseName = DOLL_BASE_DEFS.find((b) => b.id === outfit.dollBase)?.name ?? 'Clássica';
  const petName = PET_DEFS.find((p) => p.id === outfit.pet)?.name ?? 'Sem Pet';
  const activeAcc = ACC_KEYS.filter((k) => outfit.acc[k]).map((k) => ACC_META[k].label.toLowerCase());

  const accSummary = activeAcc.length > 0 ? activeAcc.join(', ') : 'acessórios secretos';
  const isShorts = layoutMode === 'shorts9x16' || presetId === 'shorts';

  let titles: string[] = [];
  let thumbHeadline = 'TRANSFORMAÇÃO!';
  let thumbSubline = 'DO PAPEL PARA O LOOK REAL!';
  let thumbBadge = 'DIY KIDS';
  let hook = '';

  switch (presetId) {
    case 'transform':
      titles = [
        `Boneca de Papel Mágica: Transformação Completa da ${doll}!`,
        `Vestindo ${doll} Passo a Passo | Antes e Depois com Roupas de Papel`,
        `Look Surpresa na ${doll} de Papel! ${top} + ${bottom}`,
      ];
      thumbHeadline = 'TRANSFORMAÇÃO!';
      thumbSubline = `NOVO LOOK DA ${doll.toUpperCase()}`;
      thumbBadge = 'ANTES vs DEPOIS';
      hook = `Veja a transformação mágica da ${doll} do papel em branco até o look completo no cenário ${scenario}!`;
      break;

    case 'diy':
      titles = [
        `Como Fazer e Vestir Boneca de Papel Fácil (Kirigami DIY Kids)`,
        `Artesanato Infantil: Montando Look da ${doll} com Papel Recortado`,
        `Passo a Passo Boneca de Papel! ${hair} e ${top}`,
      ];
      thumbHeadline = 'FAÇA EM CASA!';
      thumbSubline = 'BONECA DE PAPEL PASSO A PASSO';
      thumbBadge = 'DIY KIDS';
      hook = `Aprenda e se divirta montando uma boneca de papel estilo kirigami com peças que encaixam de verdade!`;
      break;

    case 'story':
      titles = [
        `O Grande Desfile da ${doll} no ${scenario} | Historieta de Papel`,
        `Vestindo a ${doll} para uma Festa Mágica! Brinquedo de Papel Kids`,
        `Dia de Aventuras da ${doll} de Papel com ${top} e ${shoes}`,
      ];
      thumbHeadline = 'GRANDE DESFILE!';
      thumbSubline = `AVENTURA NO ${scenario.toUpperCase()}`;
      thumbBadge = 'HISTÓRIA KIDS';
      hook = `Acompanhe a historinha da ${doll} escolhendo seu visual especial para brilhar no grande desfile do ateliê!`;
      break;

    case 'challenge':
      titles = [
        `Qual Look Você Prefere na ${doll} de Papel? Desafio de Roupas Kids!`,
        `Montando o Look Perfeito para a ${doll} | Brincadeira de Boneca de Papel`,
        `${doll} de Papel: ${top} ou Look Surpresa? Diversão para Crianças`,
      ];
      thumbHeadline = 'QUAL LOOK?';
      thumbSubline = 'ESCOLHA SEU FAVORITO!';
      thumbBadge = 'DESAFIO KIDS';
      hook = `Será que a ${doll} fica mais linda com ${top}, ${bottom} e ${shoes}? Brincadeira criativa para toda a família!`;
      break;

    case 'shorts':
      titles = [
        `Transformação Rápida da ${doll} de Papel! #Shorts #BonecaDePapel`,
        `Olha Esse Look Mágico de Papel na ${doll}! #DIYKids #Shorts`,
        `Vestindo ${doll} em Segundos! Kirigami Divertido #Shorts`,
      ];
      thumbHeadline = 'LOOK MÁGICO!';
      thumbSubline = 'BONECA DE PAPEL EM 1 MINUTO';
      thumbBadge = '#SHORTS KIDS';
      hook = `Troca mágica de roupas de papel na ${doll} em segundos! Salve e assista de novo com a família.`;
      break;
  }

  const timeScale = durationSec < 60 ? durationSec / 60 : 1;
  const chaptersText =
    !isShorts
      ? [
          '',
          'Capítulos do vídeo:',
          ...STAGES.map((st) => `${fmtTime(Math.round(st.t * timeScale))} - ${st.n}`),
        ].join('\n')
      : '';

  const hashtags = isShorts
    ? ['#Shorts', '#BonecaDePapel', '#DIYKids']
    : ['#BonecaDePapel', '#ArtesanatoInfantil', '#DIYKids'];

  const descriptionLines = [
    hook,
    '',
    `Neste vídeo do canal ${channel}, preparamos um visual super criativo para a ${doll} (${baseName}):`,
    `- Cabelo: ${hair}`,
    `- Roupa: ${top} e ${bottom}`,
    `- Calçado: ${shoes}`,
    `- Acessórios: ${accSummary}`,
    ...(outfit.pet && outfit.pet !== 'none' ? [`- Pet de Papel: ${petName}`] : []),
    `- Papel & Textura: ${patternName}`,
    `- Cenário: ${scenario}`,
    chaptersText,
    '',
    'Conteúdo seguro e criativo feito especialmente para crianças e famílias que amam recorte, colagem, origami e kirigami.',
    `Se você gostou da brincadeira, peça para o papai ou a mamãe deixar o like e se inscrever no canal ${channel}!`,
    '',
    hashtags.join(' '),
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  const candidateTags = [
    'boneca de papel',
    'boneca de papel para vestir',
    'paper doll',
    'paper doll dress up',
    'artesanato infantil',
    'diy kids',
    'brinquedo de papel',
    'kirigami infantil',
    'troca de roupa boneca de papel',
    'vídeo infantil criativo',
    'youtube kids brasil',
    'recorte e colagem infantil',
    isShorts ? 'shorts infantil' : 'historinha boneca de papel',
    isShorts ? 'shorts boneca de papel' : 'passo a passo boneca de papel',
    scenario.toLowerCase(),
    top.toLowerCase(),
    shoes.toLowerCase(),
    channel.toLowerCase(),
  ];

  // Fit tags cleanly within YouTube's 500-character limit
  const tags: string[] = [];
  let charBudget = 0;
  for (const raw of candidateTags) {
    const clean = raw.trim();
    if (!clean || tags.includes(clean)) continue;
    const addedLen = tags.length === 0 ? clean.length : clean.length + 2; // ", "
    if (charBudget + addedLen <= 485) {
      tags.push(clean);
      charBudget += addedLen;
    }
  }

  return {
    titles,
    thumbHeadline,
    thumbSubline,
    thumbBadge,
    description: descriptionLines.join('\n'),
    tags,
    hashtags,
  };
}

export function tagsLength(tags: string[]): number {
  if (tags.length === 0) return 0;
  return tags.join(', ').length;
}
