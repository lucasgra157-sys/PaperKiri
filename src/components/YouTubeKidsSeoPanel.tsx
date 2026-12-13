import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Plus, RefreshCw, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { LayoutMode, Outfit } from '../engine/types';
import {
  SEO_PRESETS,
  SeoPresetId,
  buildYouTubeKidsSeo,
  tagsLength,
} from '../engine/youtubeKidsSeo';

interface YouTubeKidsSeoPanelProps {
  outfit: Outfit;
  bgIdx: number;
  layoutMode: LayoutMode;
  durationSec: number;
  onSyncThumbnail: (patch: { headline: string; subline: string; badgeText: string }) => void;
  onToast: (msg: string) => void;
}

const COPPA_ITEMS = [
  { id: 'madeForKids', label: 'Marcar "Sim, é conteúdo para crianças" no YouTube Studio' },
  { id: 'safeTitle', label: 'Título claro com palavra-chave no início (40–70 caracteres)' },
  { id: 'chapters', label: 'Capítulos (00:00) e 3 hashtags na descrição' },
  { id: 'thumbSafe', label: 'Thumbnail sem texto no canto inferior direito (tempo)' },
] as const;

export const YouTubeKidsSeoPanel: React.FC<YouTubeKidsSeoPanelProps> = ({
  outfit,
  bgIdx,
  layoutMode,
  durationSec,
  onSyncThumbnail,
  onToast,
}) => {
  const [presetId, setPresetId] = useState<SeoPresetId>(() =>
    layoutMode === 'shorts9x16' ? 'shorts' : 'transform'
  );
  const [channelName, setChannelName] = useState<string>(() => {
    try {
      return localStorage.getItem('kirigami_seo_channel') || 'Ateliê Kirigami Kids';
    } catch {
      return 'Ateliê Kirigami Kids';
    }
  });
  const [dollName, setDollName] = useState<string>(() => {
    try {
      return localStorage.getItem('kirigami_seo_doll') || 'Luna';
    } catch {
      return 'Luna';
    }
  });

  const [titleIdx, setTitleIdx] = useState(0);
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [coppaChecks, setCoppaChecks] = useState<Record<string, boolean>>({
    madeForKids: true,
    safeTitle: true,
    chapters: true,
    thumbSafe: true,
  });

  const built = useMemo(
    () =>
      buildYouTubeKidsSeo({
        presetId,
        outfit,
        bgIdx,
        layoutMode,
        durationSec,
        channelName,
        dollName,
      }),
    [presetId, outfit, bgIdx, layoutMode, durationSec, channelName, dollName]
  );

  // Persist channel & doll preferences locally
  useEffect(() => {
    try {
      localStorage.setItem('kirigami_seo_channel', channelName);
    } catch {
      // ignore storage errors
    }
  }, [channelName]);

  useEffect(() => {
    try {
      localStorage.setItem('kirigami_seo_doll', dollName);
    } catch {
      // ignore storage errors
    }
  }, [dollName]);

  // Sync preset when user switches between 16:9 and 9:16
  useEffect(() => {
    if (layoutMode === 'shorts9x16') {
      setPresetId('shorts');
    } else if (presetId === 'shorts') {
      setPresetId('transform');
    }
  }, [layoutMode]);

  // Apply generated package whenever preset/outfit/layout changes
  useEffect(() => {
    const safeIdx = titleIdx < built.titles.length ? titleIdx : 0;
    setCustomTitle(built.titles[safeIdx]);
    setCustomDesc(built.description);
    setTags(built.tags);
  }, [built, titleIdx]);

  const tagChars = tagsLength(tags);
  const titleChars = customTitle.trim().length;

  const seoScore = useMemo(() => {
    let score = 0;
    if (titleChars >= 30 && titleChars <= 75) score += 25;
    else if (titleChars > 10) score += 15;

    if (customDesc.length >= 160) score += 25;
    else if (customDesc.length >= 60) score += 15;

    if (tags.length >= 8 && tagChars <= 500) score += 25;
    else if (tags.length >= 4 && tagChars <= 500) score += 15;

    const checkedCount = Object.values(coppaChecks).filter(Boolean).length;
    score += Math.round((checkedCount / COPPA_ITEMS.length) * 25);
    return Math.min(100, score);
  }, [titleChars, customDesc, tags.length, tagChars, coppaChecks]);

  const copyText = async (label: string, key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      window.setTimeout(() => setCopiedField((prev) => (prev === key ? null : prev)), 1800);
      onToast(`${label} copiado para a área de transferência!`);
    } catch {
      onToast('Não foi possível copiar automaticamente — selecione o texto.');
    }
  };

  const handleAddTag = () => {
    const clean = newTagInput.trim().toLowerCase();
    if (!clean) return;
    if (tags.includes(clean)) {
      setNewTagInput('');
      return;
    }
    const next = [...tags, clean];
    if (tagsLength(next) > 500) {
      onToast('Limite de 500 caracteres das tags do YouTube atingido.');
      return;
    }
    setTags(next);
    setNewTagInput('');
  };

  const handleCopyAll = () => {
    const fullPack = [
      '=== TÍTULO YOUTUBE KIDS ===',
      customTitle.trim(),
      '',
      '=== DESCRIÇÃO ===',
      customDesc.trim(),
      '',
      '=== TAGS (COPIAR E COLAR NO STUDIO) ===',
      tags.join(', '),
    ].join('\n');
    copyText('Pacote SEO completo', 'all', fullPack);
  };

  return (
    <div className="space-y-3">
      {/* Preset Kits + Channel Info */}
      <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#4A3826] flex items-center gap-2">
            <Search className="w-4 h-4 text-[#D9484B]" /> SEO YouTube Kids
          </h2>
          <span
            className={`text-xs font-extrabold px-2 py-0.5 rounded-lg tabular-nums ${
              seoScore >= 85
                ? 'bg-[#E4F4EA] text-[#2E5B44]'
                : seoScore >= 60
                  ? 'bg-[#FFF3CC] text-[#7A5912]'
                  : 'bg-[#FBEAE6] text-[#A93A3E]'
            }`}
          >
            Nota SEO: {seoScore}%
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-extrabold text-[#7A6244] block mb-1">Nome do Canal</label>
            <input
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder="Ex: Ateliê Kirigami Kids"
              className="w-full px-2.5 py-1.5 rounded-xl border border-[#B9945F] bg-[#FFFDF6] text-xs font-bold text-[#4A3826]"
            />
          </div>
          <div>
            <label className="text-[11px] font-extrabold text-[#7A6244] block mb-1">Nome da Boneca</label>
            <input
              type="text"
              value={dollName}
              onChange={(e) => setDollName(e.target.value)}
              placeholder="Ex: Luna"
              className="w-full px-2.5 py-1.5 rounded-xl border border-[#B9945F] bg-[#FFFDF6] text-xs font-bold text-[#4A3826]"
            />
          </div>
        </div>

        <div>
          <p className="text-[11px] font-extrabold text-[#7A6244] mb-1.5">Kit SEO Pré-montado</p>
          <div className="grid grid-cols-2 gap-1.5">
            {SEO_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPresetId(p.id);
                  setTitleIdx(0);
                }}
                className={`py-2 px-2 rounded-xl border text-xs font-extrabold text-left transition-colors cursor-pointer ${
                  presetId === p.id
                    ? 'bg-[#33507E] border-[#24395C] text-[#FFF3E2]'
                    : 'bg-[#FFFDF6] border-[#C9A870] text-[#4A3826] hover:bg-[#F6EAD2]'
                }`}
              >
                {p.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Titles */}
      <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold text-[#4A3826]">Título Otimizado (3 opções prontas)</p>
          <span
            className={`text-[11px] font-extrabold tabular-nums ${
              titleChars <= 70 ? 'text-[#2E5B44]' : titleChars <= 100 ? 'text-[#9B6B16]' : 'text-[#A93A3E]'
            }`}
          >
            {titleChars}/100
          </span>
        </div>

        <div className="flex gap-1">
          {built.titles.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setTitleIdx(idx);
                setCustomTitle(built.titles[idx]);
              }}
              className={`flex-1 py-1.5 rounded-lg border text-[11px] font-extrabold cursor-pointer ${
                titleIdx === idx
                  ? 'bg-[#EAF1F9] border-[#33507E] text-[#24395C]'
                  : 'bg-[#FFFDF6] border-[#C9A870] text-[#7A6244]'
              }`}
            >
              Opção {idx + 1}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={customTitle}
          maxLength={100}
          onChange={(e) => setCustomTitle(e.target.value)}
          className="w-full px-2.5 py-2 rounded-xl border border-[#B9945F] bg-[#FFFDF6] text-xs font-extrabold text-[#4A3826]"
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => copyText('Título', 'title', customTitle)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[#F4E7CF] border border-[#B9945F] text-xs font-extrabold text-[#4A3826] cursor-pointer hover:brightness-105"
          >
            {copiedField === 'title' ? <Check className="w-3.5 h-3.5 text-[#2E5B44]" /> : <Copy className="w-3.5 h-3.5" />}
            Copiar Título
          </button>
          <button
            type="button"
            onClick={() =>
              onSyncThumbnail({
                headline: built.thumbHeadline,
                subline: built.thumbSubline,
                badgeText: built.thumbBadge,
              })
            }
            className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[#F6DFA0] border border-[#C08F2F] text-xs font-extrabold text-[#4A3826] cursor-pointer hover:brightness-105"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D9484B]" />
            Usar na Capa
          </button>
        </div>
      </div>

      {/* Description + Chapters */}
      <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold text-[#4A3826]">Descrição &amp; Capítulos (00:00)</p>
          <button
            type="button"
            onClick={() => {
              setCustomDesc(built.description);
              onToast('Descrição atualizada com o look do palco!');
            }}
            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#33507E] hover:underline cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Sincronizar look
          </button>
        </div>

        <textarea
          rows={7}
          value={customDesc}
          onChange={(e) => setCustomDesc(e.target.value)}
          className="w-full px-2.5 py-2 rounded-xl border border-[#B9945F] bg-[#FFFDF6] text-[11.5px] leading-relaxed font-semibold text-[#4A3826] resize-y"
        />

        <button
          type="button"
          onClick={() => copyText('Descrição', 'desc', customDesc)}
          className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-[#F4E7CF] border border-[#B9945F] text-xs font-extrabold text-[#4A3826] cursor-pointer hover:brightness-105"
        >
          {copiedField === 'desc' ? <Check className="w-3.5 h-3.5 text-[#2E5B44]" /> : <Copy className="w-3.5 h-3.5" />}
          Copiar Descrição + Capítulos
        </button>
      </div>

      {/* Tags (500-char limit) */}
      <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold text-[#4A3826]">Tags do YouTube</p>
          <span
            className={`text-[11px] font-extrabold tabular-nums ${
              tagChars <= 500 ? 'text-[#2E5B44]' : 'text-[#A93A3E]'
            }`}
          >
            {tagChars}/500 caracteres
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-xl bg-[#FFFDF6] border border-[#E0C68A]">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EAF1F9] border border-[#B7CCE4] text-[11px] font-bold text-[#24395C]"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                aria-label={`Remover tag ${tag}`}
                className="text-[#5B759E] hover:text-[#D9484B] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex gap-1.5">
          <input
            type="text"
            value={newTagInput}
            onChange={(e) => setNewTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="Adicionar palavra-chave…"
            className="flex-1 px-2.5 py-1.5 rounded-xl border border-[#B9945F] bg-[#FFFDF6] text-xs font-bold text-[#4A3826]"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-2.5 py-1.5 rounded-xl bg-[#F4E7CF] border border-[#B9945F] text-xs font-extrabold text-[#4A3826] cursor-pointer"
            title="Adicionar tag"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => copyText('Tags', 'tags', tags.join(', '))}
          className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-[#F4E7CF] border border-[#B9945F] text-xs font-extrabold text-[#4A3826] cursor-pointer hover:brightness-105"
        >
          {copiedField === 'tags' ? <Check className="w-3.5 h-3.5 text-[#2E5B44]" /> : <Copy className="w-3.5 h-3.5" />}
          Copiar Todas as Tags ({tags.length})
        </button>
      </div>

      {/* COPPA / Made for Kids Checklist + Master Copy */}
      <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2.5">
        <p className="text-xs font-extrabold text-[#4A3826] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#2E5B44]" /> Checklist YouTube Kids (COPPA)
        </p>

        <div className="space-y-1.5">
          {COPPA_ITEMS.map((item) => (
            <label key={item.id} className="flex items-start gap-2 text-[11px] font-bold text-[#5C4326] cursor-pointer">
              <input
                type="checkbox"
                checked={!!coppaChecks[item.id]}
                onChange={(e) =>
                  setCoppaChecks((prev) => ({
                    ...prev,
                    [item.id]: e.target.checked,
                  }))
                }
                className="mt-0.5 w-3.5 h-3.5 accent-[#5FA383] shrink-0"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#D9484B] hover:bg-[#C94347] text-[#FFF3E2] font-display font-bold text-sm border border-[#A93A3E] shadow-[0_3px_0_#A93A3E] cursor-pointer"
        >
          {copiedField === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          Copiar Pacote SEO Completo
        </button>
      </div>
    </div>
  );
};
