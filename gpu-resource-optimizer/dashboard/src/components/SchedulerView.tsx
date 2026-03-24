
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';

interface Props { state: any; }

export const SchedulerView: React.FC<Props> = ({ state }) => {
  if (!state) return null;
  const teams = Object.entries(state.team_allocations || {}).map(([team, allocated]) => ({
    team, allocated: allocated as number,
    quota: state.quotas?.[team]?.soft_limit ?? 0,
    share_pct: state.quotas?.[team]?.share_pct ?? 0,
  }));

  return (
    <div style={{display:'grid', gap:24}}>
      <div style={{display:'flex', gap:16, flexWrap:'wrap'}}>
        {[
          {l:'Total GPUs', v:state.total_gpus, c:'#3b82f6'},
          {l:'Allocated', v:state.allocated_gpus, c:'#22c55e'},
          {l:'Available', v:state.available_gpus, c:'#64748b'},
          {l:'Queue Depth', v:state.queue_depth, c: state.queue_depth > 10 ? '#dc2626' : '#f59e0b'},
        ].map(s => (
          <div key={s.l} style={{background:'#1e293b', borderRadius:10, padding:'16px 24px',
            borderLeft:`4px solid ${s.c}`, flex:1, minWidth:120}}>
            <div style={{fontSize:28, fontWeight:700, color:s.c}}>{s.v}</div>
            <div style={{fontSize:12, color:'#94a3b8', marginTop:4}}>{s.l}</div>
          </div>
        ))}
      </div>

      <div style={{background:'#1e293b', borderRadius:12, padding:24}}>
        <h3 style={{margin:'0 0 8px', color:'#f1f5f9'}}>Team Allocations vs Fairshare Quota</h3>
        <p style={{margin:'0 0 20px', color:'#64748b', fontSize:13}}>
          Teams above soft limit are borrowing idle capacity via burst allowance.
        </p>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={teams} margin={{top:5, right:20, bottom:40, left:10}}>
            <XAxis dataKey="team" tick={{fill:'#64748b', fontSize:10}} angle={-35} textAnchor="end" />
            <YAxis tick={{fill:'#64748b', fontSize:11}} />
            <Tooltip contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:8, fontSize:12}} />
            <Bar dataKey="quota" name="Soft Quota" fill="#334155" radius={[4,4,0,0]} />
            <Bar dataKey="allocated" name="Allocated" radius={[4,4,0,0]}>
              {teams.map((t,i) => (
                <Cell key={i} fill={t.allocated > t.quota ? '#f59e0b' : '#22c55e'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
