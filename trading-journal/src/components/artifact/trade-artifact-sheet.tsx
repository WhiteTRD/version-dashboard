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
  info: 'border-sky-500/35 bg-sky-500/10 text-sky-100',
  success: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100',
  warning: 'border-amber-500/35 bg-amber-500/10 text-amber-100',
  danger: 'border-rose-500/35 bg-rose-500/10 text-rose-100',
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

const formatProfitPercent = (value: number) => `${value > 0 ? '+' : ''}${value}%`;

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

  const timeframeBlocks = draftBlocks.filter((block): block is Extract<TradeArtifactBlock, { type: 'timeframe' }> => block.type === 'timeframe');
  const visualBlocks = draftBlocks.filter((block) => block.type === 'image' || block.type === 'gallery').length;
  const checklistItems = draftBlocks
    .filter((block): block is Extract<TradeArtifactBlock, { type: 'checklist' }> => block.type === 'checklist')
    .flatMap((block) => block.payload.items);
  const completedChecklistItems = checklistItems.filter((item) => item.checked).length;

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
      className="fixed inset-0 z-50 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_28%),linear-gradient(180deg,_rgba(2,6,23,0.94),_rgba(2,6,23,0.98))] p-3 text-slate-100 backdrop-blur-sm sm:p-6"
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
        className="flex h-full w-full flex-col overflow-hidden rounded-[32px] border border-slate-800 bg-slate-950/90 shadow-[0_30px_120px_rgba(2,6,23,0.65)]"
      >
        <header className="border-b border-slate-800 bg-slate-950/95 px-5 py-4 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-cyan-300/75">Trade review canvas</p>
              <h2 id="trade-artifact-sheet-title" className="text-3xl font-semibold tracking-tight text-white">
                {trade.pair}
              </h2>
              <p className="text-sm text-slate-400">
                {formatTradeDateTime(trade.dateTime)} · {formatProfitPercent(trade.profitPercent)}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => onOpenChange?.(false)}
                aria-label="Close review"
                className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              >
                Close review
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !onSave}
                className="rounded-full border border-cyan-400/50 bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:border-slate-700 disabled:bg-slate-800 disabled:text-slate-500"
              >
                {isSaving ? 'Saving…' : 'Save artifact'}
              </button>
            </div>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 gap-0 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside
            aria-label="Trade review metadata"
            className="overflow-y-auto border-b border-slate-800 bg-slate-950/75 px-5 py-5 lg:border-b-0 lg:border-r lg:px-6 lg:py-6"
          >
            <div className="space-y-5">
              <section className="rounded-[28px] border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-slate-500">Review header</p>
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Instrument</p>
                    <h3 className="mt-1 text-xl font-semibold text-white">{trade.pair}</h3>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">P&amp;L</p>
                    <p className={`mt-1 text-2xl font-semibold ${trade.profitPercent >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {formatProfitPercent(trade.profitPercent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Trade timestamp</p>
                    <p className="mt-1 text-sm text-slate-300">{formatTradeDateTime(trade.dateTime)}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Trade ID</p>
                    <p className="mt-1 text-sm text-slate-300">{trade.id}</p>
                  </div>
                </div>
              </section>

              <section className="rounded-[28px] border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-slate-500">Timeframes</p>
                  <span className="text-xs text-slate-500">{timeframeBlocks.length} tagged</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {timeframeBlocks.length > 0 ? (
                    timeframeBlocks.map((block) => <TimeframeChip key={block.id} label={block.payload.label} />)
                  ) : (
                    <p className="text-sm text-slate-500">No timeframe tags yet.</p>
                  )}
                </div>
              </section>

              <section className="rounded-[28px] border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-slate-500">Review stats</p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-400">Blocks</dt>
                    <dd className="font-medium text-slate-100">{draftBlocks.length}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-400">Checklist</dt>
                    <dd className="font-medium text-slate-100">
                      {completedChecklistItems}/{checklistItems.length}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-400">Visuals</dt>
                    <dd className="font-medium text-slate-100">{visualBlocks}</dd>
                  </div>
                </dl>
              </section>
            </div>
          </aside>

          <main aria-label="Trade review workspace" className="min-h-0 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
            <div className="mx-auto max-w-5xl space-y-5 pb-8">
              <section className="rounded-[32px] border border-slate-800 bg-slate-900/65 p-5 shadow-[0_30px_90px_rgba(15,23,42,0.25)]">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-cyan-300/75">Editorial workspace</p>
                    <h3 className="mt-2 text-2xl font-semibold text-white">
                      Build the review with timeframe context, screenshots, and execution evidence.
                    </h3>
                    <p className="mt-2 max-w-3xl text-sm text-slate-400">
                      Keep the artifact structured like a desk review: metadata on the rail, evidence blocks in the main canvas, and a single save action when the story is coherent.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving || !onSave}
                    aria-label="Save artifact from workspace"
                    className="rounded-full border border-cyan-400/50 bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:border-slate-700 disabled:bg-slate-800 disabled:text-slate-500"
                  >
                    {isSaving ? 'Saving…' : 'Save artifact'}
                  </button>
                </div>
              </section>

              <ArtifactToolbar onAddBlock={addBlock} onUploadFiles={handleUploadFiles} />

              <div className="space-y-4">
                {draftBlocks.length === 0 ? (
                  <div className="rounded-[28px] border border-dashed border-slate-700 bg-slate-900/60 px-5 py-8 text-sm text-slate-400">
                    Add a block to capture your HTF/MTF/LTF context, screenshots, and execution checklist.
                  </div>
                ) : null}

                {draftBlocks.map((block) => (
                  <section key={block.id} className="rounded-[28px] border border-slate-800 bg-slate-900/70 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.2)]">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-slate-500">{block.type}</p>
                      <button
                        type="button"
                        onClick={() => removeBlock(block.id)}
                        className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-900"
                      >
                        Remove
                      </button>
                    </div>

                    {block.type === 'timeframe' ? (
                      <div className="space-y-3">
                        <TimeframeChip label={block.payload.label} />
                        <input
                          type="text"
                          value={block.payload.label}
                          onChange={(event) =>
                            updateBlock(block.id, (current) =>
                              current.type === 'timeframe' ? { ...current, payload: { label: event.target.value } } : current,
                            )
                          }
                          className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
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
                      <div className="space-y-3">
                        {block.payload.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2">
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
                              className="h-4 w-4 rounded border-slate-500 bg-slate-950"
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
                              className="flex-1 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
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
                          className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
                        >
                          + Checklist item
                        </button>
                      </div>
                    ) : null}

                    {block.type === 'callout' ? (
                      <div className={`space-y-3 rounded-[24px] border p-4 ${calloutToneClasses[block.payload.tone]}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Callout</span>
                          <select
                            aria-label="Callout tone"
                            value={block.payload.tone}
                            onChange={(event) =>
                              updateBlock(block.id, (current) =>
                                current.type === 'callout'
                                  ? {
                                      ...current,
                                      payload: { ...current.payload, tone: event.target.value as 'info' | 'success' | 'warning' | 'danger' },
                                    }
                                  : current,
                              )
                            }
                            className="rounded-xl border border-white/20 bg-slate-950/65 px-2 py-1 text-xs font-medium text-slate-100 outline-none"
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
                              current.type === 'callout' ? { ...current, payload: { ...current.payload, content: next } } : current,
                            )
                          }
                        />
                      </div>
                    ) : null}

                    {block.type === 'divider' ? (
                      <div className="space-y-3">
                        <div className="relative">
                          <hr className="border-slate-700" />
                          {block.payload.label ? (
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 bg-slate-900 px-1 text-xs text-slate-400">
                              {block.payload.label}
                            </span>
                          ) : null}
                        </div>
                        <input
                          type="text"
                          value={block.payload.label ?? ''}
                          onChange={(event) =>
                            updateBlock(block.id, (current) =>
                              current.type === 'divider' ? { ...current, payload: { label: event.target.value } } : current,
                            )
                          }
                          placeholder="Optional divider label"
                          className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
                        />
                      </div>
                    ) : null}

                    {block.type === 'image' ? (
                      <div className="space-y-3">
                        <img src={block.payload.src} alt={block.payload.alt || 'Artifact image'} className="max-h-80 w-full rounded-[24px] object-cover" />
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
                          className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
                        />
                      </div>
                    ) : null}

                    {block.type === 'gallery' ? (
                      <div className="space-y-3">
                        <div className={`grid gap-2 ${block.payload.columns === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                          {block.payload.images.map((image) => (
                            <figure key={image.id} className="space-y-2">
                              <img src={image.src} alt={image.alt || 'Gallery image'} className="h-32 w-full rounded-[20px] object-cover" />
                              {image.caption ? <figcaption className="text-xs text-slate-400">{image.caption}</figcaption> : null}
                            </figure>
                          ))}
                        </div>
                        <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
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
                            className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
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
          </main>
        </div>

        {errorMessage ? (
          <div className="border-t border-rose-500/30 bg-rose-500/12 px-6 py-3 text-sm text-rose-200">{errorMessage}</div>
        ) : null}
      </aside>
    </div>
  );
}
