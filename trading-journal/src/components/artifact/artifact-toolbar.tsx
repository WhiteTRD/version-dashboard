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
    <div className="sticky top-[93px] z-20 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
      <div className="flex flex-wrap items-center gap-2">
        {quickAddBlocks.map((option) => (
          <button
            key={option.type}
            type="button"
            onClick={() => onAddBlock(option.type)}
            className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            + {option.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => uploadRef.current?.click()}
          className="rounded-full bg-slate-950 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
        >
          Upload image
        </button>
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
    </div>
  );
}
