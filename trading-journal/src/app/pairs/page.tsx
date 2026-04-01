import { savePair } from '@/app/actions/save-pair';
import { AppShell } from '@/components/app-shell';
import { PairsWorkspace } from '@/components/pairs/pairs-workspace';
import { parseArtifactRoute } from '@/lib/artifact-route';
import { listPairs } from '@/lib/repositories/catalogs-repository';

export const dynamic = 'force-dynamic';

type PairsRoutePageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function PairsRoutePage({ searchParams = {} }: PairsRoutePageProps = {}) {
  const artifactRoute = parseArtifactRoute(searchParams);
  const pairs = await listPairs();

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Pairs</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-50">Pairs registry</h1>
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 shadow-sm">
              Blotter execution universe
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            Terminal registry for FX and crypto pairs used by the journal entry flow.
          </p>
        </div>

        <PairsWorkspace pairs={pairs} onSubmit={savePair} artifactRoute={artifactRoute} />
      </section>
    </AppShell>
  );
}
