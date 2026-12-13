import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Film,
  ListVideo,
  Play,
  Plus,
  RefreshCw,
  Shuffle,
  Square,
  Trash2,
} from 'lucide-react';
import { BG_NAMES, BOTTOM_NAMES, TOP_NAMES } from '../engine/collections';
import { fmtTime } from '../engine/exporter';
import { MAX_SEQUENCE_ITEMS, type DollSequenceItem, type LayoutMode } from '../engine/types';

interface SequenceBuilderPanelProps {
  sequences: DollSequenceItem[];
  selectedSeqId: string | null;
  activePlayIndex: number | null;
  sequencePlayActive: boolean;
  showSeqBanner: boolean;
  layoutMode: LayoutMode;
  fpsSel: number;
  includeAudio: boolean;
  codecMime: string;
  recPhase: 'rec' | 'stopping' | 'conv' | null;
  recLabel: string;
  recProgress: number;
  downloadUrl: string | null;
  downloadName: string;
  onToggleBanner: (show: boolean) => void;
  onSetFps: (fps: number) => void;
  onSetIncludeAudio: (v: boolean) => void;
  onAddCurrent: () => void;
  onUpdateSelectedFromStage: (id: string) => void;
  onSelectItem: (item: DollSequenceItem) => void;
  onUpdateItem: (id: string, patch: Partial<Pick<DollSequenceItem, 'title' | 'durationSec'>>) => void;
  onMoveItem: (id: string, dir: -1 | 1) => void;
  onDuplicateItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onFillCollections10: () => void;
  onGenerateRandom10: () => void;
  onClearAll: () => void;
  onStartSequencePlay: (startIdx?: number) => void;
  onStopSequencePlay: () => void;
  onExportSequenceVideo: () => void;
  onCancelExport: () => void;
  onToast: (msg: string) => void;
}

const DURATION_OPTIONS = [15, 20, 30, 45, 60];

export const SequenceBuilderPanel: React.FC<SequenceBuilderPanelProps> = ({
  sequences,
  selectedSeqId,
  activePlayIndex,
  sequencePlayActive,
  showSeqBanner,
  layoutMode,
  fpsSel,
  includeAudio,
  codecMime,
  recPhase,
  recLabel,
  recProgress,
  downloadUrl,
  downloadName,
  onToggleBanner,
  onSetFps,
  onSetIncludeAudio,
  onAddCurrent,
  onUpdateSelectedFromStage,
  onSelectItem,
  onUpdateItem,
  onMoveItem,
  onDuplicateItem,
  onDeleteItem,
  onFillCollections10,
  onGenerateRandom10,
  onClearAll,
  onStartSequencePlay,
  onStopSequencePlay,
  onExportSequenceVideo,
  onCancelExport,
  onToast,
}) => {
  const [copiedChapters, setCopiedChapters] = useState(false);

  const totalSec = sequences.reduce((acc, s) => acc + s.durationSec, 0);
  const canAdd = sequences.length < MAX_SEQUENCE_ITEMS;

  const handleCopyChapters = async () => {
    if (sequences.length === 0) return;
    let cursor = 0;
    const lines = sequences.map((seq, idx) => {
      const stamp = fmtTime(cursor);
      cursor += seq.durationSec;
      return `${stamp} - ${idx + 1}. ${seq.title || `Boneca ${idx + 1}`}`;
    });
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedChapters(true);
      window.setTimeout(() => setCopiedChapters(false), 1800);
      onToast('Capítulos da sequência copiados para o YouTube!');
    } catch {
      onToast('Não foi possível copiar automaticamente.');
    }
  };

  return (
    <div className="space-y-3">
      {/* Header & Quick Creation */}
      <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#4A3826] flex items-center gap-2">
            <ListVideo className="w-4 h-4 text-[#D9484B]" /> Sequência de Bonecas
          </h2>
          <span className="text-xs font-extrabold text-[#7A6244] tabular-nums">
            {sequences.length}/{MAX_SEQUENCE_ITEMS} · {fmtTime(totalSec)}
          </span>
        </div>

        <p className="text-[11px] font-bold text-[#7A6244] leading-snug">
          Monte até 10 trocas de bonecas em sequência para gerar um vídeo contínuo de compilação.
        </p>

        <div className="grid grid-cols-1 gap-1.5">
          <button
            type="button"
            disabled={!canAdd || !!recPhase}
            onClick={onAddCurrent}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#33507E] hover:bg-[#2A436B] disabled:opacity-45 text-[#FFF3E2] text-xs font-extrabold border border-[#24395C] shadow-[0_2px_0_#24395C] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            {canAdd ? 'Capturar Boneca Atual do Palco' : 'Limite de 10 sequências atingido'}
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={!canAdd || !!recPhase}
              onClick={onFillCollections10}
              className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[#F6DFA0] border border-[#C08F2F] disabled:opacity-45 text-[11px] font-extrabold text-[#4A3826] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3 h-3" /> Completar 10 Temas
            </button>
            <button
              type="button"
              disabled={!!recPhase}
              onClick={onGenerateRandom10}
              className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[#F4E7CF] border border-[#B9945F] disabled:opacity-45 text-[11px] font-extrabold text-[#4A3826] cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3 h-3" /> 10 Aleatórias
            </button>
          </div>
        </div>
      </div>

      {/* Sequence Storyboard List */}
      <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#4A3826]">Roteiro da Compilação</span>
          {sequences.length > 0 && (
            <button
              type="button"
              disabled={!!recPhase}
              onClick={onClearAll}
              className="text-[11px] font-extrabold text-[#D9484B] hover:underline disabled:opacity-40 cursor-pointer"
            >
              Limpar lista
            </button>
          )}
        </div>

        {sequences.length === 0 ? (
          <div className="py-6 px-4 text-center rounded-xl border border-dashed border-[#C9A870] bg-[#FFFDF6]">
            <p className="text-xs font-extrabold text-[#4A3826]">Nenhuma boneca na sequência ainda</p>
            <p className="text-[11px] font-bold text-[#7A6244] mt-1">
              Capture a boneca atual ou clique em &quot;Completar 10 Temas&quot; para montar rápido.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {sequences.map((item, idx) => {
              const isSelected = item.id === selectedSeqId;
              const isPlayingNow = sequencePlayActive && activePlayIndex === idx;
              const bg = BG_NAMES[item.bgIdx] ?? BG_NAMES[0];
              const topName = TOP_NAMES[item.outfit.top] ?? '';
              const botName = BOTTOM_NAMES[item.outfit.bottom] ?? '';

              return (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isPlayingNow
                      ? 'bg-[#E4F4EA] border-[#5FA383]'
                      : isSelected
                        ? 'bg-[#EAF1F9] border-[#33507E]'
                        : 'bg-[#FFFDF6] border-[#C9A870]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      title="Carregar esta boneca no palco"
                      className={`w-7 h-7 rounded-lg font-display text-xs font-extrabold shrink-0 cursor-pointer ${
                        isPlayingNow
                          ? 'bg-[#2E5B44] text-white'
                          : isSelected
                            ? 'bg-[#33507E] text-[#FFF3E2]'
                            : 'bg-[#F3E4C8] text-[#4A3826] hover:bg-[#EBD5AE]'
                      }`}
                    >
                      {idx + 1}
                    </button>

                    <input
                      type="text"
                      value={item.title}
                      disabled={!!recPhase}
                      onChange={(e) => onUpdateItem(item.id, { title: e.target.value })}
                      className="flex-1 min-w-0 px-2 py-1 rounded-lg border border-[#D9BE93] bg-white text-xs font-extrabold text-[#4A3826]"
                      aria-label={`Nome da sequência ${idx + 1}`}
                    />

                    <select
                      value={item.durationSec}
                      disabled={!!recPhase}
                      onChange={(e) => onUpdateItem(item.id, { durationSec: parseInt(e.target.value, 10) })}
                      className="px-1.5 py-1 rounded-lg border border-[#B9945F] bg-[#F4E7CF] text-[11px] font-extrabold text-[#4A3826] tabular-nums shrink-0"
                      aria-label={`Duração da sequência ${idx + 1}`}
                    >
                      {DURATION_OPTIONS.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}s
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-2 pl-9">
                    <span className="text-[10.5px] font-bold text-[#7A6244] truncate">
                      {bg.emoji} {bg.name} · {topName} / {botName}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      {isSelected && !recPhase && (
                        <button
                          type="button"
                          onClick={() => onUpdateSelectedFromStage(item.id)}
                          title="Salvar edição atual do palco nesta sequência"
                          className="p-1 rounded-lg bg-[#F6DFA0] border border-[#C08F2F] text-[#4A3826] hover:brightness-105 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={idx === 0 || !!recPhase}
                        onClick={() => onMoveItem(item.id, -1)}
                        title="Subir na sequência"
                        className="p-1 rounded-lg bg-[#F4E7CF] border border-[#C9A870] text-[#4A3826] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sequences.length - 1 || !!recPhase}
                        onClick={() => onMoveItem(item.id, 1)}
                        title="Descer na sequência"
                        className="p-1 rounded-lg bg-[#F4E7CF] border border-[#C9A870] text-[#4A3826] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={!canAdd || !!recPhase}
                        onClick={() => onDuplicateItem(item.id)}
                        title="Duplicar boneca"
                        className="p-1 rounded-lg bg-[#F4E7CF] border border-[#C9A870] text-[#4A3826] disabled:opacity-35 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={!!recPhase}
                        onClick={() => onDeleteItem(item.id)}
                        title="Remover da sequência"
                        className="p-1 rounded-lg bg-[#FBEAE6] border border-[#E0A5A7] text-[#A93A3E] disabled:opacity-35 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sequence Playback & Full Video Export */}
      <div className="bg-[#FFFBF2] border border-[#D9BE93] rounded-xl p-3.5 shadow-[0_2px_0_#C9A870] space-y-2.5">
        <label className="flex items-center gap-2 text-xs font-extrabold text-[#4A3826] cursor-pointer">
          <input
            type="checkbox"
            checked={showSeqBanner}
            onChange={(e) => onToggleBanner(e.target.checked)}
            className="w-4 h-4 accent-[#D9484B]"
          />
          <span>Exibir etiqueta kirigami (1/10, 2/10…) no início de cada boneca</span>
        </label>

        <div className="grid grid-cols-2 gap-2">
          {sequencePlayActive ? (
            <button
              type="button"
              disabled={!!recPhase}
              onClick={onStopSequencePlay}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#FBEAE6] border border-[#A93A3E] text-xs font-extrabold text-[#A93A3E] cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5" /> Parar Sequência
            </button>
          ) : (
            <button
              type="button"
              disabled={sequences.length === 0 || !!recPhase}
              onClick={() => onStartSequencePlay(0)}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#33507E] disabled:opacity-45 text-[#FFF3E2] text-xs font-extrabold border border-[#24395C] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" /> Assistir Tudo ({sequences.length})
            </button>
          )}

          <button
            type="button"
            disabled={sequences.length === 0}
            onClick={handleCopyChapters}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#F4E7CF] border border-[#B9945F] disabled:opacity-45 text-xs font-extrabold text-[#4A3826] cursor-pointer whitespace-nowrap"
          >
            {copiedChapters ? <Check className="w-3.5 h-3.5 text-[#2E5B44]" /> : <Copy className="w-3.5 h-3.5" />}
            Capítulos YT
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#E8D5AE]">
          <div>
            <label className="text-[10.5px] font-extrabold text-[#7A6244] block mb-1">Quadros (FPS)</label>
            <select
              value={fpsSel}
              disabled={!!recPhase}
              onChange={(e) => onSetFps(parseInt(e.target.value, 10))}
              className="w-full px-2.5 py-1.5 rounded-xl border border-[#B9945F] bg-[#F4E7CF] text-xs font-extrabold text-[#4A3826]"
            >
              <option value={30}>30 fps</option>
              <option value={60}>60 fps</option>
            </select>
          </div>
          <div className="flex items-end pb-1">
            <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#7A6244] cursor-pointer">
              <input
                type="checkbox"
                checked={includeAudio}
                disabled={!!recPhase}
                onChange={(e) => onSetIncludeAudio(e.target.checked)}
                className="w-4 h-4 accent-[#D9484B]"
              />
              Incluir som
            </label>
          </div>
        </div>

        <button
          type="button"
          disabled={sequences.length === 0 || !!recPhase || !codecMime}
          onClick={onExportSequenceVideo}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D9484B] hover:bg-[#C94347] disabled:opacity-45 text-[#FFF3E2] font-display font-bold text-sm border border-[#A93A3E] shadow-[0_3px_0_#A93A3E] cursor-pointer"
        >
          <Film className="w-4 h-4" />
          Gravar Vídeo da Sequência ({fmtTime(totalSec)} · {layoutMode === 'youtube16x9' ? '1920×1080' : '1080×1920'})
        </button>

        {recPhase && (
          <div className="p-3 rounded-xl bg-[#FBEAE6] border border-[#A93A3E]">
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
              onClick={onCancelExport}
              className="mt-2 text-xs font-extrabold text-[#A93A3E] underline cursor-pointer"
            >
              Cancelar gravação
            </button>
          </div>
        )}

        {downloadUrl && !recPhase && (
          <div className="p-3 rounded-xl bg-[#E4F4EA] border border-[#5FA383]">
            <p className="text-xs font-extrabold text-[#2E5B44] mb-2">Vídeo pronto para download!</p>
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
  );
};
