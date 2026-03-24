
import React from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Program } from '../types';
import { statusColor, healthColor, riskColor } from '../utils/format';

interface Props { programs: Program[]; onSelect: (p: Program) => void; selected?: Program; }

export const PortfolioOverview: React.FC<Props> = ({ programs, onSelect, selected }) => {
  const radarData = [
    { axis: 'Health', value: Math.round(programs.reduce((s,p) => s+p.health_score,0)/programs.length) },
    { axis: 'On Track', value: Math.round(programs.filter(p=>p.status==='ON_TRACK').length/programs.length*100) },
    { axis: 'Low Risk', value: Math.round(programs.filter(p=>p.risk_tier==='LOW'||p.risk_tier==='MEDIUM').length/programs.length*100) },
    { axis: 'Budget OK', value: Math.round(programs.filter(p=>p.budget_consumed_pct<80).length/programs.length*100) },
    { axis: 'Milestones', value: Math.round(programs.flatMap(p=>p.milestones).filter(m=>m.status==='COMPLETE').length/programs.flatMap(p=>p.milestones).length*100) },
  ];

  return (
    <div style={{display:'grid', gridTemplateColumns:'1fr 2fr', gap:24}}>
      <div style={{background:'#1e293b', borderRadius:12, padding:24}}>
        <h3 style={{margin:'0 0 8px', color:'#f1f5f9'}}>Portfolio Health</h3>
        <p style={{margin:'0 0 16px', color:'#64748b', fontSize:13}}>{programs.length} active programs</p>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="axis" tick={{fill:'#94a3b8', fontSize:11}} />
            <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
            <Tooltip contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:8, fontSize:12}} />
          </RadarChart>
        </ResponsiveContainer>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:8}}>
          {['ON_TRACK','AT_RISK','BLOCKED','COMPLETE'].map(s => {
            const count = programs.filter(p => p.status === s).length;
            return (
              <div key={s} style={{background:'#0f172a', borderRadius:8, padding:'8px 12px',
                borderLeft:`3px solid ${statusColor(s)}`}}>
                <div style={{color: statusColor(s), fontWeight:700, fontSize:16}}>{count}</div>
                <div style={{color:'#64748b', fontSize:10}}>{s.replace('_',' ')}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{display:'flex', flexDirection:'column', gap:12}}>
        {programs.map(p => (
          <div key={p.id} onClick={() => onSelect(p)}
            style={{background:'#1e293b', borderRadius:10, padding:'16px 20px', cursor:'pointer',
              border:`1px solid ${selected?.id === p.id ? '#3b82f6' : '#1e293b'}`,
              boxShadow: selected?.id === p.id ? '0 0 0 2px #3b82f644' : 'none',
              transition:'border 0.15s'}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
              <div style={{flex:1}}>
                <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:6}}>
                  <span style={{color:'#f1f5f9', fontWeight:700, fontSize:15}}>{p.name}</span>
                  <span style={{background:statusColor(p.status)+'22', color:statusColor(p.status),
                    borderRadius:6, padding:'2px 8px', fontSize:11, fontWeight:700}}>{p.status.replace('_',' ')}</span>
                </div>
                <div style={{color:'#64748b', fontSize:12, marginBottom:8}}>{p.description}</div>
                <div style={{display:'flex', gap:16, fontSize:11, color:'#64748b'}}>
                  <span>👥 {p.team_size} people</span>
                  <span>🏢 {p.orgs_involved} orgs</span>
                  <span>⚙️ {p.services_impacted.toLocaleString()} services</span>
                  <span>💰 Budget: {p.budget_consumed_pct}%</span>
                </div>
              </div>
              <div style={{textAlign:'center', marginLeft:20}}>
                <div style={{fontSize:32, fontWeight:800, color:healthColor(p.health_score), lineHeight:1}}>{p.health_score}</div>
                <div style={{fontSize:10, color:'#64748b', marginTop:4}}>HEALTH</div>
                <div style={{background:'#0f172a', borderRadius:4, height:4, width:60, marginTop:8}}>
                  <div style={{background:healthColor(p.health_score), borderRadius:4, height:4,
                    width:`${p.health_score}%`}} />
                </div>
              </div>
            </div>
            <div style={{marginTop:12, display:'flex', gap:4}}>
              {p.milestones.slice(0,8).map(m => (
                <div key={m.id} title={`${m.name}: ${m.status}`}
                  style={{flex:1, height:4, borderRadius:2,
                    background: m.status==='COMPLETE'?'#16a34a':m.status==='AT_RISK'?'#ca8a04':m.status==='BLOCKED'?'#dc2626':'#334155'}} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
