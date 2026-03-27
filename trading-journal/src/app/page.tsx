import { AppShell } from '@/components/app-shell';

export default function HomePage() {
  return (
    <AppShell>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Trading journal ready</h1>
        <p className="mt-2 text-sm text-slate-600">Start adding trades here.</p>
      </section>
    </AppShell>
  );
}
