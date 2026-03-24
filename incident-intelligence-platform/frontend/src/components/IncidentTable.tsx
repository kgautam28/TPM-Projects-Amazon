
import React, { useState } from 'react';
import { Incident } from '../types';
import { severityColor, formatDate, formatMinutes } from '../utils/format';

interface Props { incidents: Incident[]; services: string[]; }

export const IncidentTable: React.FC<Props> = ({ incidents, services }) => {
  const [filter, setFilter] = useState('all');
  const [sevFilter, setSevFilter] = useState('all');

  const filtered = incidents
    .filter(i => filter === 'all' || i.service === filter)
    .filter(i => sevFilter === 'all' || i.severity === sevFilter);

  return (
    <div style={{ background:'#1e293b', borderRadius:12, padding:24 }}>
      <h3 style={{ margin:'0 0 16px', color:'#f1f5f9' }}>Incident Feed</h3>
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          style={{ background:'#0f172a', color:'#94a3b8', border:'1px solid #334155', borderRadius:6, padding:'6px 10px', fontSize:13 }}>
          <option value="all">All Services</option>
          {services.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={sevFilter} onChange={e => setSevFilter(e.target.value)}
          style={{ background:'#0f172a', color:'#94a3b8', border:'1px solid #334155', borderRadius:6, padding:'6px 10px', fontSize:13 }}>
          {['all','SEV1','SEV2','SEV3','SEV4'].map(s => <option key={s} value={s}>{s === 'all' ? 'All Severities' : s}</option>)}
        </select>
        <span style={{ color:'#64748b', fontSize:13, alignSelf:'center' }}>{filtered.length} incidents</span>
      </div>
      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead>
            <tr style={{ borderBottom:'1px solid #334155' }}>
              {['ID','Severity','Service','Title','MTTR','Impact','Root Cause'].map(h => (
                <th key={h} style={{ textAlign:'left', padding:'8px 10px', color:'#64748b', fontWeight:600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 50).map(inc => {
              const mttr = inc.resolved_at
                ? (new Date(inc.resolved_at).getTime() - new Date(inc.started_at).getTime()) / 60000
                : null;
              return (
                <tr key={inc.id} style={{ borderBottom:'1px solid #1e293b' }}>
                  <td style={{ padding:'8px 10px', color:'#64748b', fontFamily:'monospace' }}>{inc.id}</td>
                  <td style={{ padding:'8px 10px' }}>
                    <span style={{ background: severityColor(inc.severity)+'22', color: severityColor(inc.severity),
                      borderRadius:4, padding:'2px 8px', fontWeight:700, fontSize:11 }}>{inc.severity}</span>
                  </td>
                  <td style={{ padding:'8px 10px', color:'#94a3b8' }}>{inc.service}</td>
                  <td style={{ padding:'8px 10px', color:'#cbd5e1', maxWidth:260, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{inc.title}</td>
                  <td style={{ padding:'8px 10px', color:'#94a3b8' }}>{mttr ? formatMinutes(mttr) : '—'}</td>
                  <td style={{ padding:'8px 10px', color:'#94a3b8' }}>{inc.customer_impact_minutes}m</td>
                  <td style={{ padding:'8px 10px', color:'#64748b', fontSize:11 }}>{inc.root_cause_category}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
