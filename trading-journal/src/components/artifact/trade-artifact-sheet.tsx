'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { ArtifactToolbar, type ArtifactQuickBlockType } from '@/components/artifact/artifact-toolbar';
import { TimeframeChip } from '@/components/artifact/timeframe-chip';
import { TradeArtifactEditor } from '@/components/artifact/trade-artifact-editor';
import {
  ARTIFACT_SAVE_ERROR_MESSAGE,
  ARTIFACT_UPLOAD_ERROR_MESSAGE,
  normalizeArtifactBlocks,
  type ArtifactBlock,
} from '@/lib/validation/artifact-schema';

export type TradeArtifactTrade = {
  id: number | string;
  pair: string;
  profitPercent: number;
  dateTime: string;
};

export type TradeArtifactBlock = ArtifactBlock;

type TradeArtifactSheetProps = {
  open: boolean;
  trade: TradeArtifactTrade;
  blocks: TradeArtifactBlock[];
  onSave?: (blocks: TradeArtifactBlock[]) => Promise<unknown> | unknown;
  onOpenChange?: (open: boolean) => void;
  onBlocksChange?: (blocks: TradeArtifactBlock[]) => void;
};

const MAX_UPLOAD_BYTES_PER_FILE = 3 * 1024 * 1024;
const MAX_UPLOAD_TOTAL_BYTES = 8 * 1024 * 1024;
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const createId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
};

const calloutToneClasses: Record<'info' | 'success' | 'warning' | 'danger', string> = {
  info: 'border-sky-200 bg-sky-50 text-sky-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  danger: 'border-rose-200 bg-rose-50 text-rose-800',
};

const quickBlockFactories: Record<ArtifactQuickBlockType, () => TradeArtifactBlock> = {
  timeframe: () => ({
    id: createId(),
    type: 'timeframe',
    payload: { label: 'HTF' },
  }),
  text: () => ({
    id: createId(),
    type: 'text',
    payload: { content: '<p>Note...</p>' },
  }),
  checklist: () => ({
    id: createId(),
    type: 'checklist',
    payload: {
      items: [{ id: createId(), text: 'Checklist item', checked: false }],
    },
  }),
  callout: () => ({
    id: createId(),
    type: 'callout',
    payload: { tone: 'info', content: '<p>Observation</p>' },
  }),
  divider: () => ({
    id: createId(),
    type: 'divider',
    payload: { label: '' },
  }),
  gallery: () => ({
    id: createId(),
    type: 'gallery',
    payload: { columns: 3, images: [] },
  }),
};

const formatTradeDateTime = (value: string) =>
  new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(value));

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }

      reject(new Error('reader-result-error'));
    };
    reader.onerror = () => reject(new Error('reader-error'));
    reader.readAsDataURL(file);
  });

export function TradeArtifactSheet({ open, trade, blocks, onSave, onOpenChange, onBlocksChange }: TradeArtifactSheetProps) {
  const [draftBlocks, setDraftBlocks] = useState<TradeArtifactBlock[]>(blocks);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      setDraftBlocks(blocks);
      setErrorMessage(null);
    }
  }, [blocks, open]);

  useEffect(() => {
    onBlocksChange?.(draftBlocks);
  }, [draftBlocks, onBlocksChange]);

  useLayoutEffect(() => {
    if (!open) {
      return;
    }

    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onOpenChange?.(false);
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const dialog = dialogRef.current;

      if (!dialog) {
        return;
      }

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));

      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);

      if (restoreFocusRef.current && document.contains(restoreFocusRef.current)) {
        restoreFocusRef.current.focus();
      }
    };
  }, [onOpenChange, open]);

  if (!open) {
    return null;
  }

  const updateBlock = (id: string, updater: (block: TradeArtifactBlock) => TradeArtifactBlock) => {
    setDraftBlocks((current) => current.map((block) => (block.id === id ? updater(block) : block)));
  };

  const addBlock = (type: ArtifactQuickBlockType) => {
    setDraftBlocks((current) => [...current, quickBlockFactories[type]()]);
  };

  const removeBlock = (id: string) => {
    setDraftBlocks((current) => current.filter((block) => block.id !== id));
  };

  const handleUploadFiles = async (files: File[]) => {
    setErrorMessage(null);

    const oversizeFile = files.find((file) => file.size > MAX_UPLOAD_BYTES_PER_FILE);
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);

    if (oversizeFile || totalSize > MAX_UPLOAD_TOTAL_BYTES) {
      setErrorMessage(ARTIFACT_UPLOAD_ERROR_MESSAGE);
      return;
    }

    try {
      const images = await Promise.all(
        files.map(async (file) => ({
          id: createId(),
          src: await readFileAsDataUrl(file),
          alt: file.name,
          caption: '',
        })),
      );

      setDraftBlocks((current) => {
        if (images.length === 1) {
          const [image] = images;
          return [...current, { id: createId(), type: 'image', payload: image }];
        }

        return [...current, { id: createId(), type: 'gallery', payload: { columns: 3, images } }];
      });
    } catch {
      setErrorMessage(ARTIFACT_UPLOAD_ERROR_MESSAGE);
    }
  };

  const handleSave = async () => {
    if (!onSave) {
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    try {
      await onSave(normalizeArtifactBlocks(draftBlocks));
    } catch {
      setErrorMessage(ARTIFACT_SAVE_ERROR_MESSAGE);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 p-6 backdrop-blur-[1px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onOpenChange?.(false);
        }
      }}
    >
      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="trade-artifact-sheet-title"
        className="flex h-full w-full max-w-[920px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-2xl"
      >
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Trade Artifact</p>
              <h2 id="trade-artifact-sheet-title" className="text-2xl font-semibold tracking-tight text-slate-950">
                {trade.pair}
              </h2>
              <p className="text-sm text-slate-600">
                {formatTradeDateTime(trade.dateTime)} · {trade.profitPercent > 0 ? '+' : ''}
                {trade.profitPercent}%
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => onOpenChange?.(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !onSave}
                className="rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSaving ? 'Saving…' : 'Save artifact'}
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <ArtifactToolbar onAddBlock={addBlock} onUploadFiles={handleUploadFiles} />

          <div className="mt-4 space-y-3 pb-6">
            {draftBlocks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-500">
                Add a block to capture your HTF/MTF/LTF context, screenshots, and execution checklist.
              </div>
            ) : null}

            {draftBlocks.map((block) => (
              <section key={block.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{block.type}</p>
                  <button
                    type="button"
                    onClick={() => removeBlock(block.id)}
                    className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100"
                  >
                    Remove
                  </button>
                </div>

                {block.type === 'timeframe' ? (
                  <div className="space-y-2">
                    <TimeframeChip label={block.payload.label} />
                    <input
                      type="text"
                      value={block.payload.label}
                      onChange={(event) =>
                        updateBlock(block.id, (current) =>
                          current.type === 'timeframe'
                            ? { ...current, payload: { label: event.target.value } }
                            : current,
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-slate-300"
                      placeholder="HTF"
                    />
                  </div>
                ) : null}

                {block.type === 'text' ? (
                  <TradeArtifactEditor
                    value={block.payload.content}
                    onChange={(next) =>
                      updateBlock(block.id, (current) => (current.type === 'text' ? { ...current, payload: { content: next } } : current))
                    }
                  />
                ) : null}

                {block.type === 'checklist' ? (
                  <div className="space-y-2">
                    {block.payload.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={(event) =>
                            updateBlock(block.id, (current) =>
                              current.type === 'checklist'
                                ? {
                                    ...current,
                                    payload: {
                                      items: current.payload.items.map((candidate) =>
                                        candidate.id === item.id ? { ...candidate, checked: event.target.checked } : candidate,
                                      ),
                                    },
                                  }
                                : current,
                            )
                          }
                          className="h-4 w-4 rounded border-slate-300"
                        />
                        <input
                          type="text"
                          value={item.text}
                          onChange={(event) =>
                            updateBlock(block.id, (current) =>
                              current.type === 'checklist'
                                ? {
                                    ...current,
                                    payload: {
                                      items: current.payload.items.map((candidate) =>
                                        candidate.id === item.id ? { ...candidate, text: event.target.value } : candidate,
                                      ),
                                    },
                                  }
                                : current,
                            )
                          }
                          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-slate-300"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(block.id, (current) =>
                          current.type === 'checklist'
                            ? {
                                ...current,
                                payload: {
                                  items: [...current.payload.items, { id: createId(), text: 'New item', checked: false }],
                                },
                              }
                            : current,
                        )
                      }
                      className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                    >
                      + Checklist item
                    </button>
                  </div>
                ) : null}

                {block.type === 'callout' ? (
                  <div className={`space-y-2 rounded-xl border p-3 ${calloutToneClasses[block.payload.tone]}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.15em]">Callout</span>
                      <select
                        aria-label="Callout tone"
                        value={block.payload.tone}
                        onChange={(event) =>
                          updateBlock(block.id, (current) =>
                            current.type === 'callout'
                              ? { ...current, payload: { ...current.payload, tone: event.target.value as 'info' | 'success' | 'warning' | 'danger' } }
                              : current,
                          )
                        }
                        className="rounded-lg border border-white/70 bg-white/80 px-2 py-1 text-xs font-medium text-slate-700 outline-none"
                      >
                        <option value="info">Info</option>
                        <option value="success">Success</option>
                        <option value="warning">Warning</option>
                        <option value="danger">Danger</option>
                      </select>
                    </div>
                    <TradeArtifactEditor
                      value={block.payload.content}
                      onChange={(next) =>
                        updateBlock(block.id, (current) =>
                          current.type === 'callout'
                            ? { ...current, payload: { ...current.payload, content: next } }
                            : current,
                        )
                      }
                    />
                  </div>
                ) : null}

                {block.type === 'divider' ? (
                  <div className="space-y-2">
                    <div className="relative">
                      <hr className="border-slate-200" />
                      {block.payload.label ? (
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 bg-white px-1 text-xs text-slate-500">
                          {block.payload.label}
                        </span>
                      ) : null}
                    </div>
                    <input
                      type="text"
                      value={block.payload.label ?? ''}
                      onChange={(event) =>
                        updateBlock(block.id, (current) =>
                          current.type === 'divider'
                            ? { ...current, payload: { label: event.target.value } }
                            : current,
                        )
                      }
                      placeholder="Optional divider label"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-slate-300"
                    />
                  </div>
                ) : null}

                {block.type === 'image' ? (
                  <div className="space-y-2">
                    <img src={block.payload.src} alt={block.payload.alt || 'Artifact image'} className="max-h-80 w-full rounded-xl object-cover" />
                    <input
                      type="text"
                      value={block.payload.caption ?? ''}
                      onChange={(event) =>
                        updateBlock(block.id, (current) =>
                          current.type === 'image'
                            ? { ...current, payload: { ...current.payload, caption: event.target.value } }
                            : current,
                        )
                      }
                      placeholder="Caption"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-slate-300"
                    />
                  </div>
                ) : null}

                {block.type === 'gallery' ? (
                  <div className="space-y-3">
                    <div className={`grid gap-2 ${block.payload.columns === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                      {block.payload.images.map((image) => (
                        <figure key={image.id} className="space-y-1">
                          <img src={image.src} alt={image.alt || 'Gallery image'} className="h-32 w-full rounded-lg object-cover" />
                          {image.caption ? <figcaption className="text-xs text-slate-500">{image.caption}</figcaption> : null}
                        </figure>
                      ))}
                    </div>
                    <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-slate-500">
                      Columns
                      <select
                        value={block.payload.columns ?? 3}
                        onChange={(event) =>
                          updateBlock(block.id, (current) =>
                            current.type === 'gallery'
                              ? { ...current, payload: { ...current.payload, columns: Number(event.target.value) as 2 | 3 } }
                              : current,
                          )
                        }
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700"
                      >
                        <option value={2}>2</option>
                        <option value={3}>3</option>
                      </select>
                    </label>
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        </div>

        {errorMessage ? (
          <div className="border-t border-rose-200 bg-rose-50 px-6 py-3 text-sm text-rose-700">{errorMessage}</div>
        ) : null}
      </aside>
    </div>
  );
}
