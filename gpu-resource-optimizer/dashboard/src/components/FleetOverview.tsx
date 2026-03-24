
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props { fleet: any; gpus: any[]; }

const COLORS: Record<string,string> = {
  'mig':'#3b82f6', 'mps':'#22c55e', 'time-slicing':'#a855f7',
  'vgpu':'#f59e0b', 'dedicated':'#ec4899'
};

export const FleetOverview: React.FC<Props> = ({ fleet, gpus }) => {
  const strategyData = Object.entries(fleet.by_strategy || {}).map(([k,v]) => ({name:k, value:v as number}));

  return (
    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:24}}>
      <div style={{background:'#1e293b', borderRadius:12, padding:24}}>
        <h3 style={{margin:'0 0 20px', color:'#f1f5f9'}}>Strategy Distribution</h3>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={strategyData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({name,value})=>`${name}: ${value}`}>
              {strategyData.map((e,i) => <Cell key={i} fill={COLORS[e.name] ?? '#6b7280'} />)}
            </Pie>
            <Tooltip contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:8}} />
          </PieChart>
        </ResponsiveContainer>
        <div style={{display:'flex', flexWrap:'wrap', gap:8, marginTop:12}}>
          {strategyData.map(s => (
            <span key={s.name} style={{background:(COLORS[s.name]??'#6b7280')+'22',
              color:COLORS[s.name]??'#94a3b8', borderRadius:6, padding:'3px 10px', fontSize:12}}>
              {s.name} ({s.value})
            </span>
          ))}
        </div>
      </div>

      <div style={{background:'#1e293b', borderRadius:12, padding:24}}>
        <h3 style={{margin:'0 0 20px', color:'#f1f5f9'}}>GPU Utilization Heatmap</h3>
        <div style={{display:'grid', gridTemplateColumns:'repeat(10,1fr)', gap:3}}>
          {gpus.map((g: any) => {
            const u = g.allocated_pct;
            const color = u < 0.1 ? '#1e293b' : u < 0.5 ? '#1d4ed8' : u < 0.8 ? '#16a34a' : '#dc2626';
            return (
              <div key={g.gpu_id} title={`${g.gpu_id}\n${g.model}\n${(u*100).toFixed(0)}% allocated\n${g.strategy}`}
                style={{width:'100%', aspectRatio:'1', borderRadius:2, background:color, cursor:'pointer'}} />
            );
          })}
        </div>
        <div style={{display:'flex', gap:16, marginTop:16, fontSize:11, color:'#64748b'}}>
          {[['#1e293b','Idle'],['#1d4ed8','<50%'],['#16a34a','50–80%'],['#dc2626','>80%']].map(([c,l]) => (
            <span key={l} style={{display:'flex', alignItems:'center', gap:4}}>
              <span style={{width:10,height:10,borderRadius:2,background:c,display:'inline-block'}} />{l}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
