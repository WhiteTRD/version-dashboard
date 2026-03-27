import { AppShell } from '@/components/app-shell';
import { JournalPage } from '@/components/journal/journal-page';

const sampleTrades = [
  {
    id: '115',
    dateTimeIso: '2025-01-09T09:30:00Z',
    pair: 'BTCUSDT',
    setup: 'Setup#3',
    position: 'LONG' as const,
    riskPercent: 1.0,
    rrRatio: -1,
    followPlan: false,
    isWin: false,
    profitPercent: -1,
    mistakes: ['Lost of context'],
  },
  {
    id: '114',
    dateTimeIso: '2025-01-06T14:15:00Z',
    pair: 'BTCUSDT',
    setup: 'Setup#3',
    position: 'LONG' as const,
    riskPercent: 1.0,
    rrRatio: 2.2,
    followPlan: true,
    isWin: true,
    profitPercent: 1.8,
    mistakes: [],
  },
];

const sampleStats = {
  trades: 2,
  winRate: 50,
  avgRR: 0.6,
  netProfit: 0.8,
  followPlan: 50,
};

export default function JournalRoutePage() {
  return (
    <AppShell>
      <JournalPage trades={sampleTrades} stats={sampleStats} />
    </AppShell>
  );
}
