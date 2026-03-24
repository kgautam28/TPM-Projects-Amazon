
import React, { useState } from 'react';
import { Program } from '../types';
import { statusColor, riskColor, healthColor, formatDate, daysUntil } from '../utils/format';

interface Props { program: Program; }

export const ProgramDetail: React.FC<Props> = ({ program: p }) => {
  const [detailTab, setDetailTab] = useState<'milestones'|'risks'|'update'>('milestones');

  return (
    <div style={{background:'#1e293b', borderRadius:12, padding:24}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20}}>
        <div>
          <h2 style={{margin:'0 0 6px', color:'#f1f5f9'}}>{p.name}</h2>
          <div style={{color:'#64748b', fontSize:13}}>{p.description}</div>
          <div style={{display:'flex', gap:12, marginTop:10, fontSize:12, color:'#94a3b8'}}>
            <span>Owner: <strong style={{color:'#cbd5e1'}}>{p.owner}</strong></span>
            <span>Org: <strong style={{color:'#cbd5e1'}}>{p.org}</strong></span>
            <span>{formatDate(p.start_date)} → {formatDate(p.end_date)}</span>
          </div>
        </div>
        <div style={{display:'flex', gap:12, alignItems:'center'}}>
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:44, fontWeight:800, color:healthColor(p.health_score), lineHeight:1}}>{p.health_score}</div>
            <div style={{fontSize:11, color:'#64748b'}}>HEALTH SCORE</div>
          </div>
          <div>
            <div style={{background:statusColor(p.status)+'22', color:statusColor(p.status),
              borderRadius:8, padding:'6px 14px', fontWeight:700, marginBottom:8}}>
              {p.status.replace('_',' ')}
            </div>
            <div style={{background:riskColor(p.risk_tier)+'22', color:riskColor(p.risk_tier),
              borderRadius:8, padding:'6px 14px', fontWeight:700, textAlign:'center', fontSize:12}}>
              {p.risk_tier} RISK
            </div>
          </div>
        </div>
      </div>

      <div style={{display:'flex', gap:8, marginBottom:20}}>
        {(['milestones','risks','update'] as const).map(t => (
          <button key={t} onClick={() => setDetailTab(t)}
            style={{background: detailTab===t?'#3b82f6':'#0f172a', color: detailTab===t?'white':'#94a3b8',
              border:'none', borderRadius:8, padding:'7px 16px', cursor:'pointer', fontWeight: detailTab===t?600:400, fontSize:13}}>
            {t === 'milestones' ? `Milestones (${p.milestones.length})` :
             t === 'risks' ? `Risks (${p.risks.length})` : 'Weekly Update'}
          </button>
        ))}
      </div>

      {detailTab === 'milestones' && (
        <div style={{display:'flex', flexDirection:'column', gap:10}}>
          {p.milestones.sort((a,b) => new Date(a.due_date).getTime()-new Date(b.due_date).getTime()).map(m => {
            const days = daysUntil(m.due_date);
            const overdue = days < 0 && m.status !== 'COMPLETE';
            return (
              <div key={m.id} style={{background:'#0f172a', borderRadius:8, padding:'12px 16px',
                border:`1px solid ${overdue?'#dc2626':'#1e293b'}`}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                  <div style={{flex:1}}>
                    <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:4}}>
                      <span style={{color:'#f1f5f9', fontWeight:600}}>{m.name}</span>
                      <span style={{background:statusColor(m.status)+'22', color:statusColor(m.status),
                        borderRadius:5, padding:'1px 8px', fontSize:11, fontWeight:700}}>{m.status.replace('_',' ')}</span>
                      {overdue && <span style={{color:'#dc2626', fontSize:11, fontWeight:700}}>OVERDUE {Math.abs(days)}d</span>}
                    </div>
                    <div style={{fontSize:11, color:'#64748b'}}>
                      Due: {formatDate(m.due_date)} · Owner: {m.owner}
                      {days >= 0 && m.status !== 'COMPLETE' && ` · ${days}d remaining`}
                    </div>
                  </div>
                  <div style={{textAlign:'right', marginLeft:20}}>
                    <div style={{fontSize:18, fontWeight:700, color:healthColor(m.completion_pct)}}>{m.completion_pct}%</div>
                    <div style={{background:'#1e293b', borderRadius:4, height:4, width:80, marginTop:4}}>
                      <div style={{background:statusColor(m.status), borderRadius:4, height:4,
                        width:`${m.completion_pct}%`, transition:'width 0.5s'}} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {detailTab === 'risks' && (
        <div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:20}}>
            {['LOW','MEDIUM','HIGH','CRITICAL'].map(tier => {
              const count = p.risks.filter(r => r.likelihood === tier || r.impact === tier).length;
              return (
                <div key={tier} style={{background:'#0f172a', borderRadius:8, padding:'12px 16px',
                  borderLeft:`3px solid ${riskColor(tier)}`}}>
                  <div style={{fontSize:22, fontWeight:700, color:riskColor(tier)}}>{count}</div>
                  <div style={{fontSize:11, color:'#64748b'}}>{tier}</div>
                </div>
              );
            })}
          </div>
          <div style={{display:'flex', flexDirection:'column', gap:10}}>
            {p.risks.map(r => (
              <div key={r.id} style={{background:'#0f172a', borderRadius:8, padding:'14px 16px'}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6}}>
                  <span style={{color:'#f1f5f9', fontWeight:600}}>{r.title}</span>
                  <div style={{display:'flex', gap:8}}>
                    <span style={{background:riskColor(r.likelihood)+'22', color:riskColor(r.likelihood),
                      borderRadius:5, padding:'2px 8px', fontSize:11}}>L:{r.likelihood}</span>
                    <span style={{background:riskColor(r.impact)+'22', color:riskColor(r.impact),
                      borderRadius:5, padding:'2px 8px', fontSize:11}}>I:{r.impact}</span>
                    <span style={{background:'#1e293b', color:'#94a3b8',
                      borderRadius:5, padding:'2px 8px', fontSize:11}}>{r.category}</span>
                  </div>
                </div>
                <div style={{fontSize:12, color:'#64748b'}}>
                  <strong style={{color:'#94a3b8'}}>Mitigation:</strong> {r.mitigation}
                </div>
                <div style={{fontSize:11, color:'#475569', marginTop:4}}>Owner: {r.owner}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {detailTab === 'update' && (
        <div style={{background:'#0f172a', borderRadius:10, padding:20}}>
          <h4 style={{margin:'0 0 12px', color:'#f1f5f9'}}>Weekly Status Update</h4>
          <div style={{color:'#94a3b8', lineHeight:1.7, fontSize:14}}>{p.weekly_update}</div>
          <div style={{marginTop:20, borderTop:'1px solid #1e293b', paddingTop:16}}>
            <h5 style={{margin:'0 0 10px', color:'#64748b', fontSize:12, textTransform:'uppercase', letterSpacing:1}}>Metrics Snapshot</h5>
            <div style={{display:'flex', gap:20, flexWrap:'wrap'}}>
              {[
                {l:'Services Impacted', v:p.services_impacted.toLocaleString()},
                {l:'Teams Involved', v:p.orgs_involved},
                {l:'Team Size', v:p.team_size},
                {l:'Budget Consumed', v:`${p.budget_consumed_pct}%`},
                {l:'Milestones Complete', v:`${p.milestones.filter(m=>m.status==='COMPLETE').length}/${p.milestones.length}`},
              ].map(s => (
                <div key={s.l} style={{flex:1, minWidth:100}}>
                  <div style={{color:'#f1f5f9', fontWeight:700, fontSize:18}}>{s.v}</div>
                  <div style={{color:'#64748b', fontSize:11}}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
