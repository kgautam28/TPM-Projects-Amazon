
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ReliabilityScore } from '../types';
import { riskColor, formatMinutes } from '../utils/format';

interface Props { scores: ReliabilityScore[]; }

export const ReliabilityScorecard: React.FC<Props> = ({ scores }) => {
  const sorted = [...scores].sort((a, b) => a.score - b.score).slice(0, 16);
  return (
    <div style={{ background:'#1e293b', borderRadius:12, padding:24 }}>
      <h3 style={{ margin:'0 0 8px', color:'#f1f5f9' }}>Service Reliability Scores</h3>
      <p style={{ margin:'0 0 20px', color:'#64748b', fontSize:13 }}>
        Composite score (0–100): SLO compliance × MTTR × incident frequency
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={sorted} layout="vertical" margin={{ left:140, right:20 }}>
          <XAxis type="number" domain={[0,100]} tick={{ fill:'#64748b', fontSize:11 }} />
          <YAxis type="category" dataKey="service" tick={{ fill:'#94a3b8', fontSize:11 }} width={140} />
          <Tooltip
            contentStyle={{ background:'#0f172a', border:'1px solid #334155', borderRadius:8 }}
            formatter={(val: number, _: string, props: any) => [
              `${val.toFixed(1)} (${props.payload.risk_tier})`,
              'Score'
            ]}
          />
          <Bar dataKey="score" radius={[0,4,4,0]}>
            {sorted.map((s, i) => <Cell key={i} fill={riskColor(s.risk_tier)} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div style={{ display:'flex', gap:12, marginTop:16, flexWrap:'wrap' }}>
        {scores.filter(s => s.risk_tier === 'CRITICAL' || s.risk_tier === 'HIGH').map(s => (
          <div key={s.service} style={{
            background:'#0f172a', borderRadius:8, padding:'10px 14px',
            borderLeft:`3px solid ${riskColor(s.risk_tier)}`, minWidth:180
          }}>
            <div style={{ color:'#f1f5f9', fontWeight:600, fontSize:13 }}>{s.service}</div>
            <div style={{ color:'#64748b', fontSize:11, marginTop:4 }}>
              MTTR: {formatMinutes(s.avg_mttr_minutes)} · {s.incident_frequency} incidents
            </div>
            <div style={{ color: riskColor(s.risk_tier), fontSize:11, fontWeight:700 }}>{s.risk_tier}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
