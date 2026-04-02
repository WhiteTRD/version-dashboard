import { savePair } from '@/app/actions/save-pair';
import { AppShell } from '@/components/app-shell';
import { PairsWorkspace } from '@/components/pairs/pairs-workspace';
import { parseArtifactRoute } from '@/lib/artifact-route';
import { listPairs } from '@/lib/repositories/catalogs-repository';

export const dynamic = 'force-dynamic';

type PairsRoutePageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function PairsRoutePage({ searchParams }: PairsRoutePageProps) {
  const artifactRoute = parseArtifactRoute(searchParams ?? {});
  const pairs = await listPairs();

  return (
    <AppShell>
      <header className="page-header">
        <div className="text-meta" style={{ marginBottom: '12px' }}>Pairs / Registry</div>
        <h1 className="font-display">Pairs</h1>
        <p>Terminal registry for FX and crypto pairs used by the journal entry flow.</p>
      </header>

      <PairsWorkspace pairs={pairs} onSubmit={savePair} artifactRoute={artifactRoute} />
    </AppShell>
  );
}
