
import React from 'react';
import { IncidentContext } from '../agents/types';

interface Props { incident: IncidentContext; elapsedMin: number; }

const changeTypeColor: Record<string, string> = {
  deploy: '#3b82f6', config: '#f59e0b', infra: '#8b5cf6',
  flag: '#22c55e', cert: '#ec4899', schema: '#ef4444'
};
const trendIcon = (t: string) => t === 'up' ? '↑' : t === 'down' ? '↓' : '→';

export const IncidentBrief: React.FC<Props> = ({ incident, elapsedMin }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
    <div style={{ background: '#1e293b', borderRadius: 10, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ margin: 0, color: '#f1f5f9', fontSize: 14 }}>📋 Incident Context</h3>
        <span style={{ background: '#dc262622', color: '#dc2626', borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>
          T+{elapsedMin}m
        </span>
      </div>
      <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.8 }}>
        <div><strong style={{ color: '#cbd5e1' }}>Service:</strong> {incident.affectedService}</div>
        <div><strong style={{ color: '#cbd5e1' }}>Team:</strong> {incident.affectedTeam}</div>
        <div><strong style={{ color: '#cbd5e1' }}>Region:</strong> {incident.region}</div>
        <div><strong style={{ color: '#dc2626' }}>Customers:</strong> {incident.impactedCustomers.toLocaleString()}</div>
      </div>
      <div style={{ marginTop: 12 }}>
        <div style={{ color: '#64748b', fontSize: 11, fontWeight: 700, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Symptoms</div>
        {incident.symptoms.map((s, i) => (
          <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
            <span style={{ color: '#dc2626', fontSize: 11 }}>●</span>
            <span style={{ color: '#94a3b8', fontSize: 12 }}>{s}</span>
          </div>
        ))}
      </div>
    </div>

    <div style={{ background: '#1e293b', borderRadius: 10, padding: 16 }}>
      <h3 style={{ margin: '0 0 12px', color: '#f1f5f9', fontSize: 14 }}>📊 Live Metrics</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {incident.metrics.map(m => (
          <div key={m.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: m.breaching ? '#dc262611' : '#0f172a', borderRadius: 6, padding: '6px 10px',
            border: m.breaching ? '1px solid #dc262633' : '1px solid transparent' }}>
            <span style={{ color: '#94a3b8', fontSize: 12 }}>{m.name}</span>
            <span style={{ color: m.breaching ? '#ef4444' : '#22c55e', fontSize: 13, fontWeight: 700 }}>
              {m.value}{m.unit} {trendIcon(m.trend)}
            </span>
          </div>
        ))}
      </div>
    </div>

    <div style={{ background: '#1e293b', borderRadius: 10, padding: 16, gridColumn: '1/-1' }}>
      <h3 style={{ margin: '0 0 12px', color: '#f1f5f9', fontSize: 14 }}>🔄 Recent Changes (Blast Window: 72h)</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {incident.recentChanges.map((c, i) => {
          const ageMin = Math.round((Date.now() - new Date(c.timestamp).getTime()) / 60000);
          const ageLabel = ageMin < 60 ? `${ageMin}m ago` : `${Math.round(ageMin/60)}h ago`;
          return (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start',
              background: '#0f172a', borderRadius: 6, padding: '8px 12px' }}>
              <span style={{ background: (changeTypeColor[c.type] ?? '#6b7280') + '22',
                color: changeTypeColor[c.type] ?? '#6b7280',
                borderRadius: 4, padding: '1px 7px', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                {c.type.toUpperCase()}
              </span>
              <div style={{ flex: 1 }}>
                <span style={{ color: '#94a3b8', fontSize: 12 }}>{c.description}</span>
                <span style={{ color: '#475569', fontSize: 11 }}> · {c.author} · {ageLabel}</span>
              </div>
              {c.rollbackable && (
                <span style={{ color: '#22c55e', fontSize: 10, flexShrink: 0 }}>↩ rollbackable</span>
              )}
              {!c.rollbackable && (
                <span style={{ color: '#dc2626', fontSize: 10, flexShrink: 0 }}>⚠ no rollback</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  </div>
);
