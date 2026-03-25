
import React from 'react';
import { IncidentContext } from '../agents/types';

interface Props {
  incident: IncidentContext;
  elapsedMin: number;
  activeAgents: number;
  totalAgents: number;
  onLaunchAll: () => void;
  isRunning: boolean;
  onScenarioChange: (idx: number) => void;
  scenarioCount: number;
  scenarioIdx: number;
}

export const WarRoomHeader: React.FC<Props> = ({
  incident, elapsedMin, activeAgents, totalAgents,
  onLaunchAll, isRunning, onScenarioChange, scenarioCount, scenarioIdx
}) => {
  const sevColor = incident.severity === 'SEV1' ? '#dc2626' : incident.severity === 'SEV2' ? '#ea580c' : '#ca8a04';
  return (
    <header style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '16px 32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
            <span style={{ background: sevColor + '22', color: sevColor,
              borderRadius: 6, padding: '3px 10px', fontSize: 13, fontWeight: 800 }}>
              ● {incident.severity}
            </span>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#f1f5f9' }}>
              Project Continuum
            </h1>
            <span style={{ color: '#64748b', fontSize: 13 }}>— Autonomous Incident War Room</span>
          </div>
          <div style={{ color: '#94a3b8', fontSize: 13, maxWidth: 600, overflow: 'hidden',
            textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {incident.title}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#dc2626', fontSize: 22, fontWeight: 800 }}>T+{elapsedMin}m</div>
            <div style={{ color: '#64748b', fontSize: 11 }}>elapsed</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#22c55e', fontSize: 22, fontWeight: 800 }}>{activeAgents}/{totalAgents}</div>
            <div style={{ color: '#64748b', fontSize: 11 }}>agents active</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <select value={scenarioIdx} onChange={e => onScenarioChange(Number(e.target.value))}
              style={{ background: '#0f172a', color: '#94a3b8', border: '1px solid #334155',
                borderRadius: 6, padding: '6px 10px', fontSize: 12 }}>
              {Array.from({length: scenarioCount}, (_, i) => (
                <option key={i} value={i}>Scenario {i+1}</option>
              ))}
            </select>
            <button onClick={onLaunchAll} disabled={isRunning}
              style={{ background: isRunning ? '#334155' : '#dc2626', color: 'white',
                border: 'none', borderRadius: 8, padding: '8px 20px',
                cursor: isRunning ? 'not-allowed' : 'pointer',
                fontWeight: 700, fontSize: 13 }}>
              {isRunning ? '⚡ Running All Agents...' : '🚀 Launch All Agents'}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
