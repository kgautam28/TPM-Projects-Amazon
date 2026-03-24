
import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ReliabilityScore } from '../types';
import { formatMinutes, riskColor } from '../utils/format';

interface Props { scores: ReliabilityScore[]; }

export const MTTRHeatmap: React.FC<Props> = ({ scores }) => {
  const data = scores.map(s => ({
    x: s.avg_mttd_minutes, y: s.avg_mttr_minutes,
    service: s.service, tier: s.risk_tier, freq: s.incident_frequency,
  }));
  return (
    <div style={{ background:'#1e293b', borderRadius:12, padding:24 }}>
      <h3 style={{ margin:'0 0 8px', color:'#f1f5f9' }}>MTTD vs MTTR Scatter</h3>
      <p style={{ margin:'0 0 20px', color:'#64748b', fontSize:13 }}>
        Top-right = highest risk. Size correlates with incident frequency.
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <ScatterChart margin={{ top:10, right:20, bottom:20, left:20 }}>
          <XAxis dataKey="x" name="MTTD (min)" type="number"
            label={{ value:'MTTD (min)', position:'insideBottom', offset:-10, fill:'#64748b', fontSize:11 }}
            tick={{ fill:'#64748b', fontSize:11 }} />
          <YAxis dataKey="y" name="MTTR (min)" type="number"
            label={{ value:'MTTR (min)', angle:-90, position:'insideLeft', fill:'#64748b', fontSize:11 }}
            tick={{ fill:'#64748b', fontSize:11 }} />
          <Tooltip
            contentStyle={{ background:'#0f172a', border:'1px solid #334155', borderRadius:8, fontSize:12 }}
            formatter={(val: number, name: string) => [formatMinutes(val), name]}
            labelFormatter={() => ''}
            content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div style={{ background:'#0f172a', border:'1px solid #334155', borderRadius:8, padding:10, fontSize:12 }}>
                  <div style={{ color:'#f1f5f9', fontWeight:600 }}>{d.service}</div>
                  <div style={{ color:'#94a3b8' }}>MTTD: {formatMinutes(d.x)}</div>
                  <div style={{ color:'#94a3b8' }}>MTTR: {formatMinutes(d.y)}</div>
                  <div style={{ color: riskColor(d.tier), fontWeight:700 }}>{d.tier}</div>
                </div>
              );
            }}
          />
          <Scatter data={data} name="Services">
            {data.map((d, i) => <Cell key={i} fill={riskColor(d.tier)} fillOpacity={0.85} />)}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};
