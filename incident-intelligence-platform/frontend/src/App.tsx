
import React, { useState, useEffect } from 'react';
import { SummaryBar } from './components/SummaryBar';
import { BurnRateDashboard } from './components/BurnRateDashboard';
import { ReliabilityScorecard } from './components/ReliabilityScorecard';
import { MTTRHeatmap } from './components/MTTRHeatmap';
import { IncidentTable } from './components/IncidentTable';
import { Incident, BurnRateAlert, ReliabilityScore, SummaryStats } from './types';

const API = 'http://localhost:8000/api';

async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${API}${path}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

type Tab = 'overview' | 'burnrate' | 'reliability' | 'incidents';

function App() {
  const [tab, setTab] = useState<Tab>('overview');
  const [summary, setSummary] = useState<SummaryStats | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [burnRates, setBurnRates] = useState<BurnRateAlert[]>([]);
  const [scores, setScores] = useState<ReliabilityScore[]>([]);

  useEffect(() => {
    Promise.all([
      get<SummaryStats>('/incidents/summary'),
      get<Incident[]>('/incidents/?limit=200'),
      get<BurnRateAlert[]>('/slo/burn-rate-all'),
      get<ReliabilityScore[]>('/services/reliability-scores'),
    ]).then(([s, i, b, r]) => {
      setSummary(s); setIncidents(i); setBurnRates(b); setScores(r);
    }).catch(console.error);
  }, []);

  const tabs: { id: Tab; label: string }[] = [
    { id:'overview', label:'Overview' },
    { id:'burnrate', label:'SLO Burn Rates' },
    { id:'reliability', label:'Reliability Scores' },
    { id:'incidents', label:'Incident Feed' },
  ];

  return (
    <div style={{ background:'#0f172a', minHeight:'100vh', color:'#f1f5f9', fontFamily:'system-ui,sans-serif' }}>
      <header style={{ background:'#1e293b', borderBottom:'1px solid #334155', padding:'16px 32px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <h1 style={{ margin:0, fontSize:22, fontWeight:700 }}>🔴 Incident Intelligence Platform</h1>
            <p style={{ margin:'4px 0 0', color:'#64748b', fontSize:13 }}>
              ORR Analytics Engine · 1,200 incidents · 16 services · Real-time SLO burn tracking
            </p>
          </div>
          <div style={{ display:'flex', gap:8 }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{ background: tab === t.id ? '#3b82f6' : '#0f172a',
                  color: tab === t.id ? 'white' : '#94a3b8', border:'none', borderRadius:8,
                  padding:'8px 16px', cursor:'pointer', fontWeight: tab === t.id ? 600 : 400, fontSize:13 }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main style={{ padding:32 }}>
        {!summary ? (
          <div style={{ color:'#64748b', textAlign:'center', padding:80 }}>
            <div style={{ fontSize:32, marginBottom:16 }}>⏳</div>
            Loading — make sure the FastAPI backend is running on port 8000
          </div>
        ) : (
          <>
            <SummaryBar stats={summary} />
            {tab === 'overview' && (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
                <div style={{ gridColumn:'1/-1' }}>
                  <BurnRateDashboard alerts={burnRates} />
                </div>
                <ReliabilityScorecard scores={scores} />
                <MTTRHeatmap scores={scores} />
              </div>
            )}
            {tab === 'burnrate' && <BurnRateDashboard alerts={burnRates} />}
            {tab === 'reliability' && (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
                <ReliabilityScorecard scores={scores} />
                <MTTRHeatmap scores={scores} />
              </div>
            )}
            {tab === 'incidents' && (
              <IncidentTable incidents={incidents} services={summary.services} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
