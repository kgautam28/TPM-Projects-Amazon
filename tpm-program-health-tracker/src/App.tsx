
import React, { useState } from 'react';
import { PortfolioOverview } from './components/PortfolioOverview';
import { ProgramDetail } from './components/ProgramDetail';
import { RiskMatrix } from './components/RiskMatrix';
import { Program } from './types';
import programsData from './data/programs.json';

const programs = programsData as Program[];

type Tab = 'portfolio' | 'risk-matrix' | 'detail';

function App() {
  const [tab, setTab] = useState<Tab>('portfolio');
  const [selected, setSelected] = useState<Program | undefined>(programs[0]);

  const handleSelect = (p: Program) => {
    setSelected(p);
    setTab('detail');
  };

  const avgHealth = Math.round(programs.reduce((s,p) => s+p.health_score,0)/programs.length);
  const onTrack = programs.filter(p => p.status === 'ON_TRACK').length;
  const totalRisks = programs.flatMap(p => p.risks).length;
  const highRisks = programs.flatMap(p => p.risks).filter(r => r.likelihood === 'HIGH' || r.likelihood === 'CRITICAL').length;

  const tabs = [
    {id:'portfolio' as Tab, label:'Portfolio View'},
    {id:'risk-matrix' as Tab, label:'Risk Matrix'},
    ...(selected ? [{id:'detail' as Tab, label:`Program: ${selected.name.split(' ')[0]}...`}] : []),
  ];

  return (
    <div style={{background:'#0f172a', minHeight:'100vh', color:'#f1f5f9', fontFamily:'system-ui,sans-serif'}}>
      <header style={{background:'#1e293b', borderBottom:'1px solid #334155', padding:'16px 32px'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <div>
            <h1 style={{margin:0, fontSize:22, fontWeight:700}}>🔵 TPM Program Health Tracker</h1>
            <p style={{margin:'4px 0 0', color:'#64748b', fontSize:13}}>
              KnightWatch-inspired · {programs.length} programs · 60+ orgs · CEO-level accountability
            </p>
          </div>
          <div style={{display:'flex', gap:8}}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{background: tab===t.id?'#3b82f6':'#0f172a', color: tab===t.id?'white':'#94a3b8',
                  border:'none', borderRadius:8, padding:'8px 16px', cursor:'pointer', fontSize:13,
                  fontWeight: tab===t.id?600:400}}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div style={{display:'flex', gap:16, padding:'24px 32px 0', flexWrap:'wrap'}}>
        {[
          {l:'Portfolio Health', v:avgHealth, c: avgHealth>=80?'#16a34a':avgHealth>=65?'#ca8a04':'#dc2626', suffix:''},
          {l:'Programs On Track', v:`${onTrack}/${programs.length}`, c:'#16a34a', suffix:''},
          {l:'Active Risks', v:totalRisks, c:'#f59e0b', suffix:''},
          {l:'High/Critical Risks', v:highRisks, c:'#dc2626', suffix:''},
          {l:'Services Impacted', v:'10,000+', c:'#3b82f6', suffix:''},
        ].map(s => (
          <div key={s.l} style={{background:'#1e293b', borderRadius:10, padding:'14px 20px',
            borderLeft:`4px solid ${s.c}`, flex:1, minWidth:120}}>
            <div style={{fontSize:26, fontWeight:700, color:s.c}}>{s.v}{s.suffix}</div>
            <div style={{fontSize:11, color:'#94a3b8', marginTop:4}}>{s.l}</div>
          </div>
        ))}
      </div>

      <main style={{padding:'24px 32px'}}>
        {tab === 'portfolio' && <PortfolioOverview programs={programs} onSelect={handleSelect} selected={selected} />}
        {tab === 'risk-matrix' && <RiskMatrix programs={programs} />}
        {tab === 'detail' && selected && <ProgramDetail program={selected} />}
      </main>
    </div>
  );
}

export default App;
