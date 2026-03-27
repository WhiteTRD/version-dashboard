type SetupStatsRow = {
  id: string;
  name: string;
  tradeCount?: number;
  winRate?: number;
  avgRR?: number;
  netProfitPercent?: number;
  followPlanRate?: number;
};

type SetupStatsTableProps = {
  setups: SetupStatsRow[];
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function SetupStatsTable({ setups }: SetupStatsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[900px] w-full divide-y divide-slate-200" aria-label="Setup stats table">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              <th className="px-4 py-3">Setup</th>
              <th className="px-4 py-3">Trades</th>
              <th className="px-4 py-3">Win rate</th>
              <th className="px-4 py-3">Avg RR</th>
              <th className="px-4 py-3">Net profit %</th>
              <th className="px-4 py-3">Follow-plan %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {setups.map((setup) => {
              const tradeCount = setup.tradeCount ?? 0;
              const winRate = setup.winRate ?? 0;
              const avgRR = setup.avgRR ?? 0;
              const netProfitPercent = setup.netProfitPercent ?? 0;
              const followPlanRate = setup.followPlanRate ?? 0;

              return (
                <tr key={setup.id} className="text-sm text-slate-700">
                  <td className="px-4 py-3 font-medium text-slate-900">{setup.name}</td>
                  <td className="px-4 py-3">{tradeCount}</td>
                  <td className="px-4 py-3">{formatPercent(winRate)}</td>
                  <td className="px-4 py-3">{avgRR.toFixed(2)}R</td>
                  <td className="px-4 py-3">
                    {netProfitPercent >= 0 ? '+' : ''}
                    {formatPercent(netProfitPercent)}
                  </td>
                  <td className="px-4 py-3">{formatPercent(followPlanRate)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
