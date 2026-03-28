'use client';

import { useRef } from 'react';

export type ArtifactQuickBlockType = 'timeframe' | 'text' | 'checklist' | 'callout' | 'divider' | 'gallery';

type ArtifactToolbarProps = {
  onAddBlock: (type: ArtifactQuickBlockType) => void;
  onUploadFiles: (files: File[]) => Promise<void>;
};

const quickAddBlocks: { type: ArtifactQuickBlockType; label: string }[] = [
  { type: 'timeframe', label: 'Timeframe chip' },
  { type: 'text', label: 'Notes' },
  { type: 'checklist', label: 'Checklist' },
  { type: 'callout', label: 'Callout' },
  { type: 'divider', label: 'Divider' },
  { type: 'gallery', label: 'Gallery' },
];

export function ArtifactToolbar({ onAddBlock, onUploadFiles }: ArtifactToolbarProps) {
  const uploadRef = useRef<HTMLInputElement | null>(null);

  return (
    <section
      aria-label="Review tools"
      className="sticky top-0 z-20 rounded-[28px] border border-slate-800 bg-slate-950/95 p-4 shadow-[0_24px_80px_rgba(15,23,42,0.35)] backdrop-blur"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-cyan-300/75">Review tools</p>
          <p className="text-sm text-slate-400">Shape the narrative with notes, structure, and screenshots.</p>
        </div>
        <button
          type="button"
          onClick={() => uploadRef.current?.click()}
          className="rounded-full border border-cyan-500/40 bg-cyan-500/12 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100 transition hover:border-cyan-400/60 hover:bg-cyan-500/18"
        >
          Upload image
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {quickAddBlocks.map((option) => (
          <button
            key={option.type}
            type="button"
            onClick={() => onAddBlock(option.type)}
            className="rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900 hover:text-white"
          >
            + {option.label}
          </button>
        ))}
        <input
          ref={uploadRef}
          type="file"
          multiple
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length > 0) {
              void onUploadFiles(files);
            }
            event.currentTarget.value = '';
          }}
        />
      </div>
    </section>
  );
}
