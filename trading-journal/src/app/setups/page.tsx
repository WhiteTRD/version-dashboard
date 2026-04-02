import { AppShell } from '@/components/app-shell';
import { saveSetup } from '@/app/actions/save-setup';
import { SetupGallery } from '@/components/setups/setup-gallery';
import { parseArtifactRoute } from '@/lib/artifact-route';
import { listSetupSummaries } from '@/lib/repositories/setups-repository';

export const dynamic = 'force-dynamic';

type SetupsRoutePageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function SetupsRoutePage({ searchParams }: SetupsRoutePageProps) {
  const artifactRoute = parseArtifactRoute(searchParams ?? {});
  const setupSummaries = await listSetupSummaries();

  return (
    <AppShell>
      <header className="page-header">
        <div className="text-meta" style={{ marginBottom: '12px' }}>Setups / Registry</div>
        <h1 className="font-display">Setups</h1>
        <p>Registry editor for playbook definitions with live performance context from the trade ledger.</p>
      </header>

      <SetupGallery setups={setupSummaries} onSubmit={saveSetup} artifactRoute={artifactRoute} />
    </AppShell>
  );
}
