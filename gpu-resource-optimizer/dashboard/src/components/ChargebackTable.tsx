
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props { reports: any[]; total: any; }

export const ChargebackTable: React.FC<Props> = ({ reports, total }) => (
  <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:24}}>
    <div style={{background:'#1e293b', borderRadius:12, padding:24, gridColumn:'1/-1'}}>
      {total && (
        <div style={{display:'flex', gap:16, marginBottom:24, flexWrap:'wrap'}}>
          {[
            {l:'Total GPU-Hours', v:total.total_gpu_hours.toLocaleString()+'h'},
            {l:'Total Cost (30d)', v:`$${total.total_cost.toLocaleString()}`},
            {l:'Idle Penalty', v:`$${total.total_idle_penalty.toLocaleString()}`},
            {l:'Avg Utilization', v:`${total.avg_utilization_pct}%`},
            {l:'Savings vs Dedicated', v:`$${(total.savings_vs_dedicated/1000).toFixed(0)}K`},
          ].map(s => (
            <div key={s.l} style={{background:'#0f172a', borderRadius:8, padding:'12px 20px', flex:1}}>
              <div style={{fontSize:22, fontWeight:700, color:'#22c55e'}}>{s.v}</div>
              <div style={{fontSize:11, color:'#64748b', marginTop:4}}>{s.l}</div>
            </div>
          ))}
        </div>
      )}
      <h3 style={{margin:'0 0 16px', color:'#f1f5f9'}}>Team Cost Attribution</h3>
      <div style={{overflowX:'auto'}}>
        <table style={{width:'100%', borderCollapse:'collapse', fontSize:13}}>
          <thead>
            <tr style={{borderBottom:'1px solid #334155'}}>
              {['Team','GPU-Hours Alloc','Utilized','Idle %','Net Cost','Idle Penalty'].map(h => (
                <th key={h} style={{textAlign:'left', padding:'8px 10px', color:'#64748b', fontWeight:600}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reports.map((r: any) => {
              const idlePct = 100 - r.utilization_pct;
              return (
                <tr key={r.team} style={{borderBottom:'1px solid #1e293b'}}>
                  <td style={{padding:'8px 10px', color:'#94a3b8', fontWeight:600}}>{r.team}</td>
                  <td style={{padding:'8px 10px', color:'#cbd5e1'}}>{r.gpu_hours_allocated.toLocaleString()}h</td>
                  <td style={{padding:'8px 10px'}}>
                    <div style={{display:'flex', alignItems:'center', gap:8}}>
                      <div style={{background:'#1e293b', borderRadius:4, height:6, width:60, flex:'none'}}>
                        <div style={{background: r.utilization_pct>75?'#16a34a':r.utilization_pct>55?'#ca8a04':'#dc2626',
                          borderRadius:4, height:6, width:`${r.utilization_pct}%`}} />
                      </div>
                      <span style={{color:'#94a3b8'}}>{r.utilization_pct}%</span>
                    </div>
                  </td>
                  <td style={{padding:'8px 10px', color: idlePct > 30 ? '#dc2626' : '#64748b'}}>{idlePct.toFixed(1)}%</td>
                  <td style={{padding:'8px 10px', color:'#f1f5f9', fontWeight:600}}>${r.net_cost.toLocaleString()}</td>
                  <td style={{padding:'8px 10px', color:'#ea580c'}}>${r.idle_penalty.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>

    <div style={{background:'#1e293b', borderRadius:12, padding:24, gridColumn:'1/-1'}}>
      <h3 style={{margin:'0 0 20px', color:'#f1f5f9'}}>Cost by Team</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={reports} margin={{top:5, right:20, bottom:40, left:20}}>
          <XAxis dataKey="team" tick={{fill:'#64748b', fontSize:10}} angle={-35} textAnchor="end" />
          <YAxis tick={{fill:'#64748b', fontSize:11}} tickFormatter={v => `$${v.toLocaleString()}`} />
          <Tooltip contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:8, fontSize:12}}
            formatter={(v: number) => [`$${v.toLocaleString()}`, 'Net Cost']} />
          <Bar dataKey="net_cost" fill="#22c55e" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);
