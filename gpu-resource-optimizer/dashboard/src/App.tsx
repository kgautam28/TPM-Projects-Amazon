
import React, { useState, useEffect } from 'react';
import { FleetOverview } from './components/FleetOverview';
import { UtilizationChart } from './components/UtilizationChart';
import { ChargebackTable } from './components/ChargebackTable';
import { SchedulerView } from './components/SchedulerView';

const API = 'http://localhost:8001';

async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${API}${path}`);
  return r.json();
}

type Tab = 'fleet'|'utilization'|'chargeback'|'scheduler';

function App() {
  const [tab, setTab] = useState<Tab>('fleet');
  const [fleet, setFleet] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [chargeback, setChargeback] = useState<any[]>([]);
  const [fleetTotal, setFleetTotal] = useState<any>(null);
  const [scheduler, setScheduler] = useState<any>(null);
  const [gpus, setGpus] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      get('/fleet/summary'), get('/fleet/utilization-history'), get('/fleet/gpus?limit=50'),
      get('/chargeback/reports'), get('/chargeback/fleet-total'), get('/scheduler/state'),
    ]).then(([f, h, g, c, ft, s]) => {
      setFleet(f); setHistory(h); setGpus(g); setChargeback(c); setFleetTotal(ft); setScheduler(s);
    }).catch(console.error);
  }, []);

  const tabs: {id: Tab; label: string}[] = [
    {id:'fleet', label:'Fleet Overview'},
    {id:'utilization', label:'Utilization Trends'},
    {id:'chargeback', label:'Cost Attribution'},
    {id:'scheduler', label:'Scheduler State'},
  ];

  const statColor = (val: number, lo: number, hi: number) =>
    val >= hi ? '#16a34a' : val >= lo ? '#ca8a04' : '#dc2626';

  return (
    <div style={{background:'#0f172a', minHeight:'100vh', color:'#f1f5f9', fontFamily:'system-ui,sans-serif'}}>
      <header style={{background:'#1e293b', borderBottom:'1px solid #334155', padding:'16px 32px'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <div>
            <h1 style={{margin:0, fontSize:22, fontWeight:700}}>🟢 GPU Resource Optimizer</h1>
            <p style={{margin:'4px 0 0', color:'#64748b', fontSize:13}}>
              200 GPUs · 10 ML Teams · Multi-Strategy Allocation · Fairshare Scheduling
            </p>
          </div>
          <div style={{display:'flex', gap:8}}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{background: tab===t.id?'#22c55e':'#0f172a', color: tab===t.id?'white':'#94a3b8',
                  border:'none', borderRadius:8, padding:'8px 16px', cursor:'pointer', fontSize:13,
                  fontWeight: tab===t.id?600:400}}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {fleet && (
        <div style={{display:'flex', gap:16, padding:'24px 32px 0', flexWrap:'wrap'}}>
          {[
            {label:'Total GPUs', value: fleet.total_gpus, color:'#3b82f6'},
            {label:'Fleet Utilization', value: `${fleet.utilization_pct}%`, color: statColor(fleet.utilization_pct,60,75)},
            {label:'Idle GPUs', value: fleet.idle, color: fleet.idle > 20 ? '#dc2626' : '#16a34a'},
            {label:'Cost Saved (30d)', value: fleetTotal ? `$${(fleetTotal.savings_vs_dedicated/1000).toFixed(0)}K` : '—', color:'#22c55e'},
          ].map(s => (
            <div key={s.label} style={{background:'#1e293b', borderRadius:10, padding:'16px 24px',
              borderLeft:`4px solid ${s.color}`, flex:1, minWidth:140}}>
              <div style={{fontSize:28, fontWeight:700, color:s.color}}>{s.value}</div>
              <div style={{fontSize:12, color:'#94a3b8', marginTop:4}}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <main style={{padding:'24px 32px'}}>
        {!fleet ? (
          <div style={{color:'#64748b', textAlign:'center', padding:80}}>
            ⏳ Loading — ensure FastAPI backend is running on port 8001
          </div>
        ) : (
          <>
            {tab === 'fleet' && <FleetOverview fleet={fleet} gpus={gpus} />}
            {tab === 'utilization' && <UtilizationChart history={history} />}
            {tab === 'chargeback' && <ChargebackTable reports={chargeback} total={fleetTotal} />}
            {tab === 'scheduler' && <SchedulerView state={scheduler} />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
