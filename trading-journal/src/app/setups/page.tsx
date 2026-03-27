import { AppShell } from '@/components/app-shell';
import { SetupGallery } from '@/components/setups/setup-gallery';
import { listSetupSummaries } from '@/lib/repositories/setups-repository';

export const dynamic = 'force-dynamic';

export default async function SetupsRoutePage() {
  const setupSummaries = await listSetupSummaries();

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Setups</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Workspace</h1>
            </div>
            <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
              Derived from live journal ledger
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            Review setup previews and compare performance metrics before refining your playbook.
          </p>
        </div>

        <SetupGallery setups={setupSummaries} />
      </section>
    </AppShell>
  );
}
