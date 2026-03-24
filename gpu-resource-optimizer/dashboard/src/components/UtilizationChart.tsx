
import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

interface Props { history: any[]; }

export const UtilizationChart: React.FC<Props> = ({ history }) => (
  <div style={{background:'#1e293b', borderRadius:12, padding:24}}>
    <h3 style={{margin:'0 0 8px', color:'#f1f5f9'}}>GPU Utilization: Before vs After Sharing Program</h3>
    <p style={{margin:'0 0 24px', color:'#64748b', fontSize:13}}>
      30-day rolling average. Program achieved ~3× utilization improvement (25% → 75%+).
    </p>
    <ResponsiveContainer width="100%" height={340}>
      <LineChart data={history} margin={{top:10, right:20, bottom:10, left:0}}>
        <XAxis dataKey="date" tick={{fill:'#64748b', fontSize:11}} interval={4} />
        <YAxis domain={[0,100]} tick={{fill:'#64748b', fontSize:11}} tickFormatter={v => `${v}%`} />
        <Tooltip contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:8, fontSize:12}}
          formatter={(v: number, name: string) => [`${v.toFixed(1)}%`, name]} />
        <Legend wrapperStyle={{fontSize:13, color:'#94a3b8'}} />
        <ReferenceLine y={75} stroke="#22c55e" strokeDasharray="4 4" label={{value:'Target 75%', fill:'#22c55e', fontSize:11}} />
        <Line type="monotone" dataKey="before_program" name="Before Program" stroke="#dc2626" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="after_program" name="After Program" stroke="#22c55e" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>
);
