
import React from 'react';
import { SummaryStats } from '../types';

interface Props { stats: SummaryStats; }

export const SummaryBar: React.FC<Props> = ({ stats }) => {
  const sev = stats.by_severity ?? {};
  return (
    <div style={{ display:'flex', gap:16, flexWrap:'wrap', marginBottom:24 }}>
      {[
        { label:'Total Incidents', value: stats.total_incidents, color:'#3b82f6' },
        { label:'SEV1', value: sev.SEV1 ?? 0, color:'#dc2626' },
        { label:'SEV2', value: sev.SEV2 ?? 0, color:'#ea580c' },
        { label:'SEV3', value: sev.SEV3 ?? 0, color:'#ca8a04' },
        { label:'Services Tracked', value: stats.unique_services, color:'#8b5cf6' },
      ].map(card => (
        <div key={card.label} style={{
          background:'#1e293b', borderRadius:10, padding:'16px 24px',
          borderLeft:`4px solid ${card.color}`, minWidth:140, flex:1
        }}>
          <div style={{ fontSize:28, fontWeight:700, color:card.color }}>{card.value.toLocaleString()}</div>
          <div style={{ fontSize:12, color:'#94a3b8', marginTop:4 }}>{card.label}</div>
        </div>
      ))}
    </div>
  );
};
