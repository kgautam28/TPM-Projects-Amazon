
import React from 'react';
import { Program, Risk } from '../types';
import { riskColor } from '../utils/format';

interface Props { programs: Program[]; }

const LEVELS = ['LOW','MEDIUM','HIGH','CRITICAL'] as const;

export const RiskMatrix: React.FC<Props> = ({ programs }) => {
  const allRisks: (Risk & {program: string})[] = programs.flatMap(p =>
    p.risks.map(r => ({...r, program: p.name}))
  );

  const cell = (likelihood: string, impact: string) =>
    allRisks.filter(r => r.likelihood === likelihood && r.impact === impact);

  const cellBg = (l: string, i: string) => {
    const score = (LEVELS.indexOf(l as any)+1) * (LEVELS.indexOf(i as any)+1);
    return score >= 12 ? '#dc262622' : score >= 6 ? '#ea580c22' : score >= 3 ? '#ca8a0422' : '#16a34a22';
  };

  return (
    <div style={{background:'#1e293b', borderRadius:12, padding:24}}>
      <h3 style={{margin:'0 0 8px', color:'#f1f5f9'}}>Risk Matrix — All Programs</h3>
      <p style={{margin:'0 0 20px', color:'#64748b', fontSize:13}}>Likelihood × Impact. Click a cell to see risks.</p>
      <div style={{display:'grid', gridTemplateColumns:'80px repeat(4,1fr)', gap:4}}>
        <div />
        {LEVELS.map(l => (
          <div key={l} style={{textAlign:'center', color:'#64748b', fontSize:11, padding:'4px 0',
            color: riskColor(l), fontWeight:700}}>{l}</div>
        ))}
        <div style={{gridColumn:'1/-1', height:1, background:'#334155', margin:'2px 0'}} />
        {LEVELS.slice().reverse().map(likelihood => (
          <React.Fragment key={likelihood}>
            <div style={{display:'flex', alignItems:'center', justifyContent:'flex-end', paddingRight:10,
              color:riskColor(likelihood), fontSize:11, fontWeight:700}}>{likelihood}</div>
            {LEVELS.map(impact => {
              const risks = cell(likelihood, impact);
              return (
                <div key={impact} title={risks.map(r => r.title).join(', ')}
                  style={{background:cellBg(likelihood,impact), borderRadius:6, minHeight:60,
                    display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                    padding:8, cursor: risks.length>0?'pointer':'default'}}>
                  {risks.length > 0 ? (
                    <>
                      <div style={{fontSize:22, fontWeight:800, color:riskColor(likelihood)}}>{risks.length}</div>
                      <div style={{fontSize:9, color:'#64748b', textAlign:'center', marginTop:2}}>
                        {risks.slice(0,2).map(r => r.program.split(' ')[0]).join(', ')}
                      </div>
                    </>
                  ) : (
                    <div style={{color:'#1e293b'}}>—</div>
                  )}
                </div>
              );
            })}
          </React.Fragment>
        ))}
        <div style={{gridColumn:'2/-1', textAlign:'center', color:'#64748b', fontSize:11, paddingTop:8}}>
          ← IMPACT →
        </div>
      </div>
    </div>
  );
};
