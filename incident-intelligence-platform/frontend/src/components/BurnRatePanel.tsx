import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, Cell } from "recharts";

interface BurnRate {
  service: string;
  tier: string;
  burn_rate_1h: number;
  burn_rate_6h: number;
  burn_rate_24h: number;
  alert_status: string;
  error_budget_consumed_pct: number;
  days_until_budget_exhausted: number | null;
}

const statusColor = (status: string) =>
  status === "PAGE" ? "#ef4444" : status === "WARN" ? "#f59e0b" : "#22c55e";

export function BurnRatePanel({ burnRates }: { burnRates: BurnRate[] }) {
  const sorted = [...burnRates].sort((a, b) => b.burn_rate_1h - a.burn_rate_1h);
  const chartData = sorted.slice(0, 10).map((r) => ({
    name: r.service.replace(" Svc", "").replace(" Api", "").slice(0, 18),
    "1h": r.burn_rate_1h,
    "6h": r.burn_rate_6h,
    "24h": r.burn_rate_24h,
    status: r.alert_status,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">SLO Burn Rate Monitor</h2>
        <div className="flex gap-3 text-xs">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block"/>PAGE (&gt;14x)</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500 inline-block"/>WARN (&gt;2x)</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block"/>OK</span>
        </div>
      </div>

      {/* Bar chart */}
      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
        <p className="text-xs text-gray-500 mb-3">1-hour burn rate by service (top 10 highest risk)</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
            <XAxis type="number" stroke="#6b7280" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="name" stroke="#6b7280" tick={{ fontSize: 10 }} width={120} />
            <Tooltip
              contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 8 }}
              labelStyle={{ color: "#e5e7eb" }}
            />
            <ReferenceLine x={14} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "PAGE", fill: "#ef4444", fontSize: 10 }} />
            <ReferenceLine x={2} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "WARN", fill: "#f59e0b", fontSize: 10 }} />
            <Bar dataKey="1h" name="Burn Rate (1h)" radius={[0, 3, 3, 0]}>
              {chartData.map((entry, idx) => (
                <Cell key={idx} fill={statusColor(entry.status)} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800 text-gray-400 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3 text-left">Service</th>
              <th className="px-4 py-3 text-left">Tier</th>
              <th className="px-4 py-3 text-right">1h Rate</th>
              <th className="px-4 py-3 text-right">6h Rate</th>
              <th className="px-4 py-3 text-right">Budget Used</th>
              <th className="px-4 py-3 text-right">Days Left</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {sorted.map((r) => (
              <tr key={r.service} className="hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-gray-300">{r.service}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    r.tier === "TIER1" ? "bg-purple-900 text-purple-300" :
                    r.tier === "TIER2" ? "bg-blue-900 text-blue-300" : "bg-gray-800 text-gray-400"
                  }`}>{r.tier}</span>
                </td>
                <td className={`px-4 py-3 text-right font-mono ${r.burn_rate_1h > 14 ? "text-red-400" : r.burn_rate_1h > 2 ? "text-yellow-400" : "text-green-400"}`}>
                  {r.burn_rate_1h.toFixed(1)}x
                </td>
                <td className="px-4 py-3 text-right font-mono text-gray-400">{r.burn_rate_6h.toFixed(1)}x</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-16 bg-gray-700 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${r.error_budget_consumed_pct > 80 ? "bg-red-500" : r.error_budget_consumed_pct > 50 ? "bg-yellow-500" : "bg-green-500"}`}
                        style={{ width: `${Math.min(100, r.error_budget_consumed_pct)}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400">{r.error_budget_consumed_pct.toFixed(0)}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-xs text-gray-400">
                  {r.days_until_budget_exhausted !== null ? `${r.days_until_budget_exhausted}d` : "—"}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    r.alert_status === "PAGE" ? "bg-red-900/50 text-red-400 border border-red-800" :
                    r.alert_status === "WARN" ? "bg-yellow-900/50 text-yellow-400 border border-yellow-800" :
                    "bg-green-900/50 text-green-400 border border-green-800"
                  }`}>{r.alert_status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
