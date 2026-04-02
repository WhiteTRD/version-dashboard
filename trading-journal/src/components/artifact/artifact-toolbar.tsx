'use client';

import { useRef } from 'react';

import { Button } from '@/components/ui/button';

export type ArtifactQuickBlockType = 'timeframe' | 'text' | 'checklist' | 'callout' | 'divider' | 'gallery';

type ArtifactToolbarProps = {
  onAddBlock: (type: ArtifactQuickBlockType) => void;
  onUploadFiles?: (files: File[]) => Promise<void> | void;
  blockTypes?: ArtifactQuickBlockType[];
  title?: string;
  description?: string;
  uploadLabel?: string;
  showUpload?: boolean;
  ariaLabel?: string;
};

const quickAddBlocks: { type: ArtifactQuickBlockType; label: string }[] = [
  { type: 'timeframe', label: 'Timeframe chip' },
  { type: 'text', label: 'Notes' },
  { type: 'checklist', label: 'Checklist' },
  { type: 'callout', label: 'Callout' },
  { type: 'divider', label: 'Divider' },
  { type: 'gallery', label: 'Gallery' },
];

export function ArtifactToolbar({
  onAddBlock,
  onUploadFiles,
  blockTypes = quickAddBlocks.map((option) => option.type),
  title = 'Artifact tools',
  description = 'Shape the artifact with evidence, notes, and structure.',
  uploadLabel = 'Upload image',
  showUpload = true,
  ariaLabel = 'Artifact tools',
}: ArtifactToolbarProps) {
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const visibleBlocks = quickAddBlocks.filter((option) => blockTypes.includes(option.type));

  return (
    <section
      aria-label={ariaLabel}
      className="rounded-3xl border border-border/70 bg-muted/30 p-4 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-muted-foreground">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {showUpload && onUploadFiles ? (
          <Button type="button" variant="outline" onClick={() => uploadRef.current?.click()}>
            {uploadLabel}
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {visibleBlocks.map((option) => (
          <Button key={option.type} type="button" variant="secondary" size="sm" onClick={() => onAddBlock(option.type)}>
            + {option.label}
          </Button>
        ))}
        {showUpload && onUploadFiles ? (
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
        ) : null}
      </div>
    </section>
  );
}
