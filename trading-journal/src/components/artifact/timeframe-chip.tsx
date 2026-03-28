type TimeframeChipProps = {
  label: string;
};

const toneByLabel: Record<string, string> = {
  HTF: 'border-emerald-500/40 bg-emerald-500/12 text-emerald-200',
  MTF: 'border-sky-500/40 bg-sky-500/12 text-sky-200',
  LTF: 'border-amber-500/40 bg-amber-500/12 text-amber-200',
};

export function TimeframeChip({ label }: TimeframeChipProps) {
  const normalized = label.trim().toUpperCase();
  const tone = toneByLabel[normalized] ?? 'border-slate-700 bg-slate-900/80 text-slate-200';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${tone}`}
    >
      {label}
    </span>
  );
}
