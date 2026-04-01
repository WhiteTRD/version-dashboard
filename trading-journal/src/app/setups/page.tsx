import { AppShell } from '@/components/app-shell';
import { saveSetup } from '@/app/actions/save-setup';
import { SetupGallery } from '@/components/setups/setup-gallery';
import { parseArtifactRoute } from '@/lib/artifact-route';
import { listSetupSummaries } from '@/lib/repositories/setups-repository';

export const dynamic = 'force-dynamic';

type SetupsRoutePageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function SetupsRoutePage({ searchParams = {} }: SetupsRoutePageProps = {}) {
  const artifactRoute = parseArtifactRoute(searchParams);
  const setupSummaries = await listSetupSummaries();

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Setups</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-50">Setups registry</h1>
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 shadow-sm">
              Live journal-linked summaries
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            Registry editor for playbook definitions with live performance context from the trade ledger.
          </p>
        </div>

        <SetupGallery setups={setupSummaries} onSubmit={saveSetup} artifactRoute={artifactRoute} />
      </section>
    </AppShell>
  );
}
