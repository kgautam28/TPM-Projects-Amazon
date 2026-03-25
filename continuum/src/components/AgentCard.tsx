
import React, { useState } from 'react';
import { AgentConfig, AgentState } from '../agents/types';

interface Props {
  config: AgentConfig;
  state: AgentState;
  onRun: () => void;
  onClear: () => void;
}

const statusLabel: Record<string, string> = {
  idle: '○ Idle', thinking: '◌ Thinking...', active: '● Active', done: '✓ Done', blocked: '✗ Blocked'
};
const statusColor: Record<string, string> = {
  idle: '#475569', thinking: '#f59e0b', active: '#22c55e', done: '#3b82f6', blocked: '#dc2626'
};

export const AgentCard: React.FC<Props> = ({ config, state, onRun, onClear }) => {
  const [expanded, setExpanded] = useState(false);
  const latest = state.messages[state.messages.length - 1];
  const color = statusColor[state.status];
  const isThinking = state.status === 'thinking';

  return (
    <div style={{
      background: '#1e293b', borderRadius: 10, padding: 16,
      border: `1px solid ${state.status === 'active' ? config.color + '44' : '#1e293b'}`,
      transition: 'border 0.3s',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 18 }}>{config.emoji}</span>
            <span style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 13 }}>{config.name}</span>
            <span style={{
              fontSize: 10, padding: '2px 7px', borderRadius: 4,
              background: color + '22', color,
            }}>{statusLabel[state.status]}</span>
          </div>
          <div style={{ color: '#64748b', fontSize: 11, marginBottom: 8 }}>{config.role}</div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {config.focusAreas.map(a => (
              <span key={a} style={{ background: '#0f172a', color: '#475569', borderRadius: 4, padding: '1px 6px', fontSize: 10 }}>{a}</span>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, marginLeft: 12 }}>
          <button onClick={onRun} disabled={isThinking}
            style={{ background: isThinking ? '#334155' : config.color, color: 'white', border: 'none', borderRadius: 6,
              padding: '5px 12px', cursor: isThinking ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 600 }}>
            {isThinking ? '...' : 'Run'}
          </button>
          {state.messages.length > 0 && (
            <button onClick={onClear}
              style={{ background: '#334155', color: '#94a3b8', border: 'none', borderRadius: 6,
                padding: '5px 8px', cursor: 'pointer', fontSize: 11 }}>✕</button>
          )}
        </div>
      </div>

      {isThinking && (
        <div style={{ marginTop: 12, padding: 10, background: '#0f172a', borderRadius: 6 }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {[0,1,2].map(i => (
              <div key={i} style={{
                width: 6, height: 6, borderRadius: '50%', background: config.color,
                animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }} />
            ))}
            <span style={{ color: '#64748b', fontSize: 12 }}>Analyzing incident...</span>
          </div>
        </div>
      )}

      {latest && !isThinking && (
        <div style={{ marginTop: 12 }}>
          <div
            onClick={() => setExpanded(!expanded)}
            style={{ cursor: 'pointer', background: '#0f172a', borderRadius: 6, padding: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: expanded ? 8 : 0 }}>
              <span style={{ color: config.color, fontSize: 11, fontWeight: 700 }}>
                {state.messages.length} analysis{state.messages.length > 1 ? 'es' : ''} · {new Date(latest.timestamp).toLocaleTimeString()}
              </span>
              <span style={{ color: '#475569', fontSize: 11 }}>{expanded ? '▲ collapse' : '▼ expand'}</span>
            </div>
            {expanded && (
              <div style={{ color: '#cbd5e1', fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-wrap', maxHeight: 400, overflowY: 'auto' }}>
                {latest.content}
              </div>
            )}
            {!expanded && (
              <div style={{ color: '#94a3b8', fontSize: 12, lineHeight: 1.5,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {latest.content.substring(0, 120)}...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
