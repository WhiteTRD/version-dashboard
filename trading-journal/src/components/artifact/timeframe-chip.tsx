type TimeframeChipProps = {
  label: string;
};

const toneByLabel: Record<string, string> = {
  HTF: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  MTF: 'border-sky-200 bg-sky-50 text-sky-700',
  LTF: 'border-amber-200 bg-amber-50 text-amber-700',
};

export function TimeframeChip({ label }: TimeframeChipProps) {
  const normalized = label.trim().toUpperCase();
  const tone = toneByLabel[normalized] ?? 'border-slate-200 bg-slate-50 text-slate-700';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${tone}`}
    >
      {label}
    </span>
  );
}
