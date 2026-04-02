type TimeframeChipProps = {
  label: string;
};

const toneByLabel: Record<string, string> = {
  HTF: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  MTF: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  LTF: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
};

export function TimeframeChip({ label }: TimeframeChipProps) {
  const normalized = label.trim().toUpperCase();
  const tone = toneByLabel[normalized] ?? 'border-border/70 bg-muted/40 text-foreground';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${tone}`}
    >
      {label}
    </span>
  );
}
