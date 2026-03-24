
import React from 'react';
import { BurnRateAlert } from '../types';
import { burnRateColor } from '../utils/format';

interface Props { alerts: BurnRateAlert[]; }

export const BurnRateDashboard: React.FC<Props> = ({ alerts }) => {
  const oneHour = alerts.filter(a => a.window === '1h');
  const firing = oneHour.filter(a => a.firing);

  return (
    <div style={{ background:'#1e293b', borderRadius:12, padding:24 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
        <h3 style={{ margin:0, color:'#f1f5f9' }}>SLO Burn Rate Monitor</h3>
        {firing.length > 0 && (
          <span style={{ background:'#dc2626', color:'white', borderRadius:6, padding:'4px 10px', fontSize:12, fontWeight:700 }}>
            {firing.length} ALERT{firing.length > 1 ? 'S' : ''} FIRING
          </span>
        )}
      </div>
      <p style={{ margin:'0 0 20px', color:'#64748b', fontSize:13 }}>
        Multi-window burn rate (1h window). Threshold 14.4× = page. Consumes 2% budget in 1h.
      </p>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:12 }}>
        {oneHour.sort((a,b) => b.burn_rate - a.burn_rate).map(a => {
          const color = burnRateColor(a.burn_rate);
          return (
            <div key={a.service} style={{
              background:'#0f172a', borderRadius:8, padding:14,
              border:`1px solid ${a.firing ? color : '#1e293b'}`,
              boxShadow: a.firing ? `0 0 12px ${color}44` : 'none',
            }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ color:'#94a3b8', fontSize:12 }}>{a.service}</span>
                {a.firing && <span style={{ color:'#dc2626', fontSize:10, fontWeight:700 }}>● ALERT</span>}
              </div>
              <div style={{ color, fontSize:28, fontWeight:700, margin:'6px 0' }}>
                {a.burn_rate.toFixed(1)}×
              </div>
              <div style={{ background:'#1e293b', borderRadius:4, height:6, marginBottom:8 }}>
                <div style={{
                  background: color, borderRadius:4, height:6,
                  width:`${Math.min(a.error_budget_consumed_pct, 100)}%`,
                  transition:'width 0.5s'
                }} />
              </div>
              <div style={{ color:'#64748b', fontSize:11 }}>
                {a.error_budget_consumed_pct.toFixed(1)}% budget consumed · SLO {(a.slo_target*100).toFixed(2)}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
