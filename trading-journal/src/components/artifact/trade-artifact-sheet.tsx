'use client';

import { useEffect, useState, type FormEvent } from 'react';

import { ArtifactToolbar, type ArtifactQuickBlockType } from '@/components/artifact/artifact-toolbar';
import { EntityArtifactDialog } from '@/components/artifact/entity-artifact-dialog';
import { TimeframeChip } from '@/components/artifact/timeframe-chip';
import { TradeArtifactEditor } from '@/components/artifact/trade-artifact-editor';
import {
  formatDateTimeInput,
  normalizeTradeFormInput,
  type TradeRecord,
  type TradeSubmission,
} from '@/lib/validation/trade-schema';
import {
  ARTIFACT_SAVE_ERROR_MESSAGE,
  ARTIFACT_UPLOAD_ERROR_MESSAGE,
  normalizeArtifactBlocks,
  type ArtifactBlock,
} from '@/lib/validation/artifact-schema';

export type TradeArtifactMode = 'create' | 'edit';

export type TradeArtifactTrade = {
  id: number | string;
  pair: string;
  profitPercent: number;
  dateTime: string;
  setup?: string;
};

export type TradeArtifactBlock = ArtifactBlock;

type TradeArtifactSheetProps = {
  open: boolean;
  trade: TradeArtifactTrade;
  blocks: TradeArtifactBlock[];
  mode?: TradeArtifactMode;
  onSave?: (blocks: TradeArtifactBlock[]) => Promise<unknown> | unknown;
  onTradeSubmit?: (values: TradeSubmission) => Promise<unknown> | unknown;
  initialTradeValues?: Partial<TradeRecord>;
  onOpenChange?: (open: boolean) => void;
  onBlocksChange?: (blocks: TradeArtifactBlock[]) => void;
};

type TradeFormState = {
  id: string;
  dateTime: string;
  pair: string;
  setup: string;
  position: 'LONG' | 'SHORT';
  riskPercent: string;
  rrRatio: string;
  followPlan: boolean;
  isWin: boolean;
  profitPercent: string;
  mistakes: string;
};

const MAX_UPLOAD_BYTES_PER_FILE = 3 * 1024 * 1024;
const MAX_UPLOAD_TOTAL_BYTES = 8 * 1024 * 1024;

const quickBlockFactories: Record<ArtifactQuickBlockType, () => TradeArtifactBlock> = {
  timeframe: () => ({ id: createId(), type: 'timeframe', payload: { label: 'HTF' } }),
  text: () => ({ id: createId(), type: 'text', payload: { content: '<p>Note...</p>' } }),
  checklist: () => ({
    id: createId(),
    type: 'checklist',
    payload: { items: [{ id: createId(), text: 'Checklist item', checked: false }] },
  }),
  callout: () => ({ id: createId(), type: 'callout', payload: { tone: 'info', content: '<p>Observation</p>' } }),
  divider: () => ({ id: createId(), type: 'divider', payload: { label: '' } }),
  gallery: () => ({ id: createId(), type: 'gallery', payload: { columns: 3, images: [] } }),
};

const calloutToneClasses: Record<'info' | 'success' | 'warning' | 'danger', string> = {
  info: 'border-sky-500/35 bg-sky-500/10 text-sky-100',
  success: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100',
  warning: 'border-amber-500/35 bg-amber-500/10 text-amber-100',
  danger: 'border-rose-500/35 bg-rose-500/10 text-rose-100',
};

const createId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;

const createBlankTradeFormState = (): TradeFormState => ({
  id: '',
  dateTime: '',
  pair: '',
  setup: '',
  position: 'LONG',
  riskPercent: '',
  rrRatio: '',
  followPlan: false,
  isWin: false,
  profitPercent: '',
  mistakes: '',
});

const toInputValue = (value?: number) => (value === undefined ? '' : String(value));

const buildTradeFormState = (initialValues?: Partial<TradeRecord>): TradeFormState => {
  const blank = createBlankTradeFormState();

  if (!initialValues) {
    return blank;
  }

  return {
    ...blank,
    id: toInputValue(initialValues.id),
    dateTime: initialValues.dateTimeIso ? formatDateTimeInput(initialValues.dateTimeIso) : blank.dateTime,
    pair: initialValues.pair ?? '',
    setup: initialValues.setup ?? '',
    position: initialValues.position ?? 'LONG',
    riskPercent: toInputValue(initialValues.riskPercent),
    rrRatio: toInputValue(initialValues.rrRatio),
    followPlan: initialValues.followPlan ?? false,
    isWin: initialValues.isWin ?? false,
    profitPercent: toInputValue(initialValues.profitPercent),
    mistakes: initialValues.mistakes?.join('\n') ?? '',
  };
};

const formatTradeDateTime = (value: string) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

const formatProfitPercent = (value: number) => `${value > 0 ? '+' : ''}${value}%`;

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('reader-result-error')));
    reader.onerror = () => reject(new Error('reader-error'));
    reader.readAsDataURL(file);
  });

const stripHtml = (value: string) => value.replace(/<[^>]+>/g, '').trim();

export function TradeArtifactSheet({
  open,
  trade,
  blocks,
  mode = 'edit',
  onSave,
  onTradeSubmit,
  initialTradeValues,
  onOpenChange,
  onBlocksChange,
}: TradeArtifactSheetProps) {
  const [draftBlocks, setDraftBlocks] = useState<TradeArtifactBlock[]>(blocks);
  const [tradeForm, setTradeForm] = useState<TradeFormState>(() => buildTradeFormState(initialTradeValues));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraftBlocks(blocks);
      setTradeForm(buildTradeFormState(initialTradeValues));
      setErrorMessage(null);
      setIsSaving(false);
    }
  }, [blocks, initialTradeValues, open]);

  useEffect(() => {
    onBlocksChange?.(draftBlocks);
  }, [draftBlocks, onBlocksChange]);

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
    const oversize = files.find((file) => file.size > MAX_UPLOAD_BYTES_PER_FILE);
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);

    if (oversize || totalSize > MAX_UPLOAD_TOTAL_BYTES) {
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
          return [...current, { id: createId(), type: 'image', payload: images[0] }];
        }
        return [...current, { id: createId(), type: 'gallery', payload: { columns: 3, images } }];
      });
    } catch {
      setErrorMessage(ARTIFACT_UPLOAD_ERROR_MESSAGE);
    }
  };

  const handleSave = async () => {
    if (!onSave) return;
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

  const updateTradeField = <K extends keyof TradeFormState>(field: K, value: TradeFormState[K]) => {
    setTradeForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const submitTrade = async () => {
    if (!onTradeSubmit) {
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    let payload: TradeSubmission;

    try {
      payload = normalizeTradeFormInput({
        id: tradeForm.id,
        dateTime: tradeForm.dateTime,
        pair: tradeForm.pair,
        setup: tradeForm.setup,
        position: tradeForm.position,
        riskPercent: tradeForm.riskPercent,
        rrRatio: tradeForm.rrRatio,
        followPlan: tradeForm.followPlan,
        isWin: tradeForm.isWin,
        profitPercent: tradeForm.profitPercent,
        mistakes: tradeForm.mistakes,
      });
    } catch {
      setErrorMessage('Please check the entered values.');
      setIsSaving(false);
      return;
    }

    try {
      await onTradeSubmit(payload);
      onOpenChange?.(false);
    } catch {
      setErrorMessage('Unable to save the trade.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTradeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitTrade();
  };

  const timeframeBlocks = draftBlocks.filter((block): block is Extract<TradeArtifactBlock, { type: 'timeframe' }> => block.type === 'timeframe');
  const textBlocks = draftBlocks.filter((block): block is Extract<TradeArtifactBlock, { type: 'text' }> => block.type === 'text');
  const calloutBlocks = draftBlocks.filter((block): block is Extract<TradeArtifactBlock, { type: 'callout' }> => block.type === 'callout');
  const checklistBlocks = draftBlocks.filter((block): block is Extract<TradeArtifactBlock, { type: 'checklist' }> => block.type === 'checklist');
  const imageBlocks = draftBlocks.filter((block): block is Extract<TradeArtifactBlock, { type: 'image' }> => block.type === 'image');
  const galleryBlocks = draftBlocks.filter((block): block is Extract<TradeArtifactBlock, { type: 'gallery' }> => block.type === 'gallery');
  const reviewBlocks = draftBlocks.filter(
    (
      block,
    ): block is Extract<
      TradeArtifactBlock,
      { type: 'timeframe' | 'text' | 'callout' | 'checklist' | 'divider' }
    > => ['timeframe', 'text', 'callout', 'checklist', 'divider'].includes(block.type),
  );
  const evidenceBlocks = draftBlocks.filter(
    (block): block is Extract<TradeArtifactBlock, { type: 'image' | 'gallery' }> => block.type === 'image' || block.type === 'gallery',
  );
  const checklistItems = checklistBlocks.flatMap((block) => block.payload.items);
  const summaryText = stripHtml(textBlocks[0]?.payload.content ?? '');
  const relatedSetupName = mode === 'create' ? tradeForm.setup.trim() : trade.setup?.trim();
  const relatedPairName = mode === 'create' ? tradeForm.pair.trim() : trade.pair;

  const renderBlockPreview = (block: TradeArtifactBlock) => {
    if (block.type === 'timeframe') {
      return (
        <section key={block.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Timeframe</p>
            <button type="button" onClick={() => removeBlock(block.id)} className="rounded-full border border-border/70 px-3 py-1 text-xs">
              Remove
            </button>
          </div>
          <div className="space-y-3">
            <TimeframeChip label={block.payload.label} />
            <input
              type="text"
              value={block.payload.label}
              onChange={(event) => updateBlock(block.id, (current) => (current.type === 'timeframe' ? { ...current, payload: { label: event.target.value } } : current))}
              className="w-full rounded-2xl border border-border/70 bg-background px-4 py-3 text-sm text-foreground outline-none"
            />
          </div>
        </section>
      );
    }

    if (block.type === 'text') {
      return (
        <section key={block.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Notes</p>
            <button type="button" onClick={() => removeBlock(block.id)} className="rounded-full border border-border/70 px-3 py-1 text-xs">
              Remove
            </button>
          </div>
          <TradeArtifactEditor
            value={block.payload.content}
            onChange={(next) => updateBlock(block.id, (current) => (current.type === 'text' ? { ...current, payload: { content: next } } : current))}
          />
        </section>
      );
    }

    if (block.type === 'callout') {
      return (
        <section key={block.id} className={`rounded-2xl border p-4 ${calloutToneClasses[block.payload.tone]}`}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em]">Callout</p>
            <button type="button" onClick={() => removeBlock(block.id)} className="rounded-full border border-current/20 px-3 py-1 text-xs">
              Remove
            </button>
          </div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Tone</span>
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
              className="rounded-xl border border-current/20 bg-background/20 px-2 py-1 text-xs"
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
              updateBlock(block.id, (current) => (current.type === 'callout' ? { ...current, payload: { ...current.payload, content: next } } : current))
            }
          />
        </section>
      );
    }

    if (block.type === 'checklist') {
      return (
        <section key={block.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Checklist</p>
            <button type="button" onClick={() => removeBlock(block.id)} className="rounded-full border border-border/70 px-3 py-1 text-xs">
              Remove
            </button>
          </div>
          <div className="space-y-3">
            {block.payload.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background px-3 py-2">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(event) =>
                    updateBlock(block.id, (current) =>
                      current.type === 'checklist'
                        ? { ...current, payload: { items: current.payload.items.map((candidate) => (candidate.id === item.id ? { ...candidate, checked: event.target.checked } : candidate)) } }
                        : current,
                    )
                  }
                  className="h-4 w-4 rounded border-border"
                />
                <input
                  type="text"
                  value={item.text}
                  onChange={(event) =>
                    updateBlock(block.id, (current) =>
                      current.type === 'checklist'
                        ? { ...current, payload: { items: current.payload.items.map((candidate) => (candidate.id === item.id ? { ...candidate, text: event.target.value } : candidate)) } }
                        : current,
                    )
                  }
                  className="flex-1 rounded-2xl border border-border/70 bg-background px-4 py-3 text-sm text-foreground outline-none"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateBlock(block.id, (current) =>
                  current.type === 'checklist'
                    ? { ...current, payload: { items: [...current.payload.items, { id: createId(), text: 'New item', checked: false }] } }
                    : current,
                )
              }
              className="rounded-full border border-border/70 px-3 py-1.5 text-xs"
            >
              + Checklist item
            </button>
          </div>
        </section>
      );
    }

    if (block.type === 'divider') {
      return (
        <section key={block.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Divider</p>
            <button type="button" onClick={() => removeBlock(block.id)} className="rounded-full border border-border/70 px-3 py-1 text-xs">
              Remove
            </button>
          </div>
          <hr className="border-border/70" />
          <input
            type="text"
            value={block.payload.label ?? ''}
            onChange={(event) => updateBlock(block.id, (current) => (current.type === 'divider' ? { ...current, payload: { label: event.target.value } } : current))}
            className="mt-3 w-full rounded-2xl border border-border/70 bg-background px-4 py-3 text-sm text-foreground outline-none"
            placeholder="Optional divider label"
          />
        </section>
      );
    }

    return null;
  };

  const renderEvidenceBlock = (block: Extract<TradeArtifactBlock, { type: 'image' | 'gallery' }>) => {
    if (block.type === 'image') {
      return (
        <section key={block.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Image</p>
            <button type="button" onClick={() => removeBlock(block.id)} className="rounded-full border border-border/70 px-3 py-1 text-xs">
              Remove
            </button>
          </div>
          <img src={block.payload.src} alt={block.payload.alt || 'Artifact image'} className="max-h-96 w-full rounded-2xl object-cover" />
          <input
            type="text"
            value={block.payload.caption ?? ''}
            onChange={(event) => updateBlock(block.id, (current) => (current.type === 'image' ? { ...current, payload: { ...current.payload, caption: event.target.value } } : current))}
            className="mt-3 w-full rounded-2xl border border-border/70 bg-background px-4 py-3 text-sm text-foreground outline-none"
            placeholder="Caption"
          />
        </section>
      );
    }

    return (
      <section key={block.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Gallery</p>
          <button type="button" onClick={() => removeBlock(block.id)} className="rounded-full border border-border/70 px-3 py-1 text-xs">
            Remove
          </button>
        </div>
        <div className={`grid gap-3 ${block.payload.columns === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {block.payload.images.map((image) => (
            <figure key={image.id} className="space-y-2">
              <img src={image.src} alt={image.alt || 'Gallery image'} className="h-32 w-full rounded-2xl object-cover" />
              {image.caption ? <figcaption className="text-xs text-muted-foreground">{image.caption}</figcaption> : null}
            </figure>
          ))}
        </div>
        <label className="mt-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground">
          Columns
          <select
            value={block.payload.columns ?? 3}
            onChange={(event) => updateBlock(block.id, (current) => (current.type === 'gallery' ? { ...current, payload: { ...current.payload, columns: Number(event.target.value) as 2 | 3 } } : current))}
            className="rounded-xl border border-border/70 bg-background px-2 py-1 text-xs text-foreground"
          >
            <option value={2}>2</option>
            <option value={3}>3</option>
          </select>
        </label>
      </section>
    );
  };

  const overviewContent =
    mode === 'create' ? (
      <form onSubmit={handleTradeSubmit} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-foreground">Date &amp; Time</span>
            <input
              type="text"
              value={tradeForm.dateTime}
              onChange={(event) => updateTradeField('dateTime', event.target.value)}
              className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
              placeholder="2026-03-27 09:30"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-foreground">Pair</span>
            <input
              type="text"
              value={tradeForm.pair}
              onChange={(event) => updateTradeField('pair', event.target.value)}
              className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
              placeholder="BTCUSDT"
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-foreground">Setup</span>
            <input
              type="text"
              value={tradeForm.setup}
              onChange={(event) => updateTradeField('setup', event.target.value)}
              className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
              placeholder="Setup#3"
            />
          </label>

          <fieldset className="space-y-2 md:col-span-2">
            <legend className="text-sm font-medium text-foreground">Position</legend>
            <div className="flex flex-wrap gap-3">
              {(['LONG', 'SHORT'] as const).map((position) => {
                const id = `trade-position-${position.toLowerCase()}`;

                return (
                  <label
                    key={position}
                    htmlFor={id}
                    className={`flex min-w-28 cursor-pointer items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      tradeForm.position === position
                        ? 'border-primary/40 bg-primary/10 text-foreground'
                        : 'border-border/70 bg-background/80 text-muted-foreground hover:border-border hover:bg-muted/60'
                    }`}
                  >
                    <input
                      id={id}
                      type="radio"
                      name="position"
                      value={position}
                      checked={tradeForm.position === position}
                      onChange={() => updateTradeField('position', position)}
                      className="sr-only"
                    />
                    <span>{position === 'LONG' ? 'Long' : 'Short'}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="space-y-2">
            <span className="text-sm font-medium text-foreground">Risk, %</span>
            <input
              type="number"
              step="0.1"
              value={tradeForm.riskPercent}
              onChange={(event) => updateTradeField('riskPercent', event.target.value)}
              className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
              placeholder="1"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-foreground">RR ratio</span>
            <input
              type="number"
              step="0.1"
              value={tradeForm.rrRatio}
              onChange={(event) => updateTradeField('rrRatio', event.target.value)}
              className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
              placeholder="2.2"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-foreground">Profit, %</span>
            <input
              type="number"
              step="0.1"
              value={tradeForm.profitPercent}
              onChange={(event) => updateTradeField('profitPercent', event.target.value)}
              className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
              placeholder="0"
            />
          </label>

          <div className="space-y-2">
            <span className="text-sm font-medium text-foreground">Flags</span>
            <div className="flex flex-wrap gap-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm font-medium text-foreground transition hover:border-border hover:bg-muted/60">
                <input
                  type="checkbox"
                  checked={tradeForm.followPlan}
                  onChange={(event) => updateTradeField('followPlan', event.target.checked)}
                  className="h-4 w-4 rounded border-border"
                />
                Follow plan
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm font-medium text-foreground transition hover:border-border hover:bg-muted/60">
                <input
                  type="checkbox"
                  checked={tradeForm.isWin}
                  onChange={(event) => updateTradeField('isWin', event.target.checked)}
                  className="h-4 w-4 rounded border-border"
                />
                Win
              </label>
            </div>
          </div>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-foreground">Mistakes</span>
            <textarea
              value={tradeForm.mistakes}
              onChange={(event) => updateTradeField('mistakes', event.target.value)}
              className="min-h-28 w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
              placeholder="Loss of context, late entry"
            />
          </label>
        </div>

        {errorMessage ? (
          <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{errorMessage}</p>
        ) : null}
      </form>
    ) : (
      <div className="space-y-4">
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Trade</p>
            <p className="mt-2 font-semibold text-foreground">{trade.pair}</p>
            <p className="mt-1 text-sm text-muted-foreground">{formatTradeDateTime(trade.dateTime)}</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">P&amp;L</p>
            <p className={`mt-2 font-semibold ${trade.profitPercent >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatProfitPercent(trade.profitPercent)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{trade.profitPercent >= 0 ? 'Winning trade' : 'Losing trade'}</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Evidence</p>
            <p className="mt-2 font-semibold text-foreground">{evidenceBlocks.length} blocks</p>
            <p className="mt-1 text-sm text-muted-foreground">{imageBlocks.length} images, {galleryBlocks.length} galleries</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Review</p>
            <p className="mt-2 font-semibold text-foreground">{reviewBlocks.length} blocks</p>
            <p className="mt-1 text-sm text-muted-foreground">{checklistItems.filter((item) => item.checked).length}/{checklistItems.length} checklist items done</p>
          </div>
        </section>
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="rounded-2xl border border-border/70 bg-background/70 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Summary</p>
            <p className="mt-3 text-sm text-foreground/90">{summaryText || 'No summary notes yet. Add text blocks in the Review tab.'}</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-background/70 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Linked context</p>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Linked setup</dt>
                <dd className="font-medium text-foreground">{relatedSetupName || 'Unlinked setup'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Linked pair</dt>
                <dd className="font-medium text-foreground">{relatedPairName || 'Unlinked pair'}</dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    );

  const evidenceContent =
    mode === 'create' ? (
      <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
        No screenshots yet. Create mode can stay empty until the first capture lands.
      </div>
    ) : evidenceBlocks.length ? (
      <div className="space-y-4">{evidenceBlocks.map((block) => renderEvidenceBlock(block))}</div>
    ) : (
      <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
        No screenshots attached to this trade yet.
      </div>
    );

  const reviewContent =
    mode === 'create' ? (
      <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
        Review tabs open after the trade is saved. Use Overview to capture the initial entry.
      </div>
    ) : (
      <div className="space-y-4">
        <ArtifactToolbar onAddBlock={addBlock} onUploadFiles={handleUploadFiles} />
        {reviewBlocks.length ? (
          <div className="space-y-4">{reviewBlocks.map((block) => renderBlockPreview(block))}</div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
            Add notes, callouts, checklists, or timeframe tags to build the review narrative.
          </div>
        )}
      </div>
    );

  const tabs = [
    {
      value: 'overview',
      label: 'Overview',
      content: overviewContent,
    },
    {
      value: 'evidence',
      label: 'Evidence',
      content: evidenceContent,
    },
    {
      value: 'review',
      label: 'Review',
      content: reviewContent,
    },
    {
      value: 'related',
      label: 'Related',
      content: (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-border/70 bg-background/70 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Linked setup</p>
            <h3 className="mt-3 text-lg font-semibold text-foreground">{relatedSetupName || 'Unlinked setup'}</h3>
            <p className="mt-2 text-sm text-muted-foreground">Keep the setup summary aligned with the trade artifact.</p>
          </section>
          <section className="rounded-2xl border border-border/70 bg-background/70 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Linked pair</p>
            <h3 className="mt-3 text-lg font-semibold text-foreground">{relatedPairName || 'Unlinked pair'}</h3>
            <p className="mt-2 text-sm text-muted-foreground">Pair context stays attached to the artifact shell.</p>
          </section>
        </div>
      ),
    },
  ];

  const title = mode === 'create' ? 'New trade artifact' : trade.pair;
  const subtitle =
    mode === 'create'
      ? 'Capture a new journal entry inside the shared artifact shell.'
      : `${formatTradeDateTime(trade.dateTime)} · ${formatProfitPercent(trade.profitPercent)}`;
  const meta = (
    <>
      <span className="inline-flex rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {mode === 'create' ? 'Create mode' : 'Edit mode'}
      </span>
      <span className="inline-flex rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Trade #{mode === 'create' ? tradeForm.id || 'auto' : trade.id}
      </span>
    </>
  );
  const rail = (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border/70 bg-background/70 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Artifact state</p>
        <dl className="mt-3 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Mode</dt>
            <dd className="font-medium text-foreground">{mode === 'create' ? 'Create mode' : 'Edit mode'}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Trade ID</dt>
            <dd className="font-medium text-foreground">{mode === 'create' ? tradeForm.id || 'Auto' : trade.id}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Pair</dt>
            <dd className="font-medium text-foreground">{relatedPairName || 'Pending'}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Direction</dt>
            <dd className="font-medium text-foreground">{mode === 'create' ? tradeForm.position : 'Artifact review'}</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-2xl border border-border/70 bg-background/70 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{mode === 'create' ? 'Capture hints' : 'Trade snapshot'}</p>
        {mode === 'create' ? (
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Use local date and time in `YYYY-MM-DD HH:mm` format.</li>
            <li>Pair is normalized on submit, so raw input is okay.</li>
            <li>Mistakes can be separated by commas or new lines.</li>
          </ul>
        ) : (
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Date</dt>
              <dd className="font-medium text-foreground">{formatTradeDateTime(trade.dateTime)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">P&amp;L</dt>
              <dd className={trade.profitPercent >= 0 ? 'font-medium text-emerald-600' : 'font-medium text-rose-600'}>{formatProfitPercent(trade.profitPercent)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Evidence</dt>
              <dd className="font-medium text-foreground">{evidenceBlocks.length}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Review</dt>
              <dd className="font-medium text-foreground">{reviewBlocks.length}</dd>
            </div>
          </dl>
        )}
      </section>
      {errorMessage ? (
        <section className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">{errorMessage}</section>
      ) : null}
    </div>
  );
  const actions =
    mode === 'create' ? (
      <button
        type="button"
        onClick={submitTrade}
        disabled={isSaving || !onTradeSubmit}
        className="rounded-full border border-primary/40 bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:border-border/70 disabled:bg-muted disabled:text-muted-foreground"
      >
        {isSaving ? 'Saving…' : 'Save trade'}
      </button>
    ) : (
      <button
        type="button"
        onClick={handleSave}
        disabled={isSaving || !onSave}
        className="rounded-full border border-primary/40 bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:border-border/70 disabled:bg-muted disabled:text-muted-foreground"
      >
        {isSaving ? 'Saving…' : 'Save artifact'}
      </button>
    );

  return (
    <EntityArtifactDialog
      open={open}
      title={title}
      subtitle={subtitle}
      meta={meta}
      tabs={tabs}
      rail={rail}
      actions={actions}
      onOpenChange={onOpenChange ?? (() => undefined)}
    />
  );
}
