
import React, { useState, useEffect, useCallback } from 'react';
import { WarRoomHeader } from './components/WarRoomHeader';
import { IncidentBrief } from './components/IncidentBrief';
import { AgentCard } from './components/AgentCard';
import { AGENT_CONFIGS, AGENT_ORDER } from './agents/agentConfig';
import { INCIDENT_SCENARIOS } from './data/scenarios';
import { useAgentRunner } from './hooks/useAgentRunner';
import { AgentId } from './agents/types';

function App() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const incident = INCIDENT_SCENARIOS[scenarioIdx];
  const [elapsedMin, setElapsedMin] = useState(0);
  const [isRunningAll, setIsRunningAll] = useState(false);
  const { agentStates, runAgent, runAllAgents, clearAgent } = useAgentRunner();

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedMin(Math.round((Date.now() - new Date(incident.startTime).getTime()) / 60000));
    }, 10000);
    setElapsedMin(Math.round((Date.now() - new Date(incident.startTime).getTime()) / 60000));
    return () => clearInterval(interval);
  }, [incident]);

  const handleLaunchAll = useCallback(async () => {
    setIsRunningAll(true);
    await runAllAgents(incident, AGENT_ORDER as AgentId[]);
    setIsRunningAll(false);
  }, [incident, runAllAgents]);

  const activeAgents = Object.values(agentStates).filter(s => s.status === 'active' || s.status === 'thinking').length;

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', color: '#f1f5f9', fontFamily: 'system-ui, sans-serif' }}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>

      <WarRoomHeader
        incident={incident}
        elapsedMin={elapsedMin}
        activeAgents={activeAgents}
        totalAgents={AGENT_ORDER.length}
        onLaunchAll={handleLaunchAll}
        isRunning={isRunningAll}
        onScenarioChange={setScenarioIdx}
        scenarioCount={INCIDENT_SCENARIOS.length}
        scenarioIdx={scenarioIdx}
      />

      <main style={{ padding: '24px 32px' }}>
        <IncidentBrief incident={incident} elapsedMin={elapsedMin} />

        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', color: '#f1f5f9', fontSize: 16 }}>🤖 Agent War Room</h2>
          <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>
            12 specialized AI agents working in parallel. Click <strong style={{color:'#94a3b8'}}>Run</strong> on any agent or <strong style={{color:'#dc2626'}}>Launch All</strong> to deploy the full team.
            Each agent uses its own system prompt and analyzes the live incident context independently.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: 16 }}>
          {AGENT_ORDER.map(agentId => {
            const config = AGENT_CONFIGS[agentId];
            const state = agentStates[agentId as AgentId];
            if (!config || !state) return null;
            return (
              <AgentCard
                key={agentId}
                config={config}
                state={state}
                onRun={() => runAgent(agentId as AgentId, incident)}
                onClear={() => clearAgent(agentId as AgentId)}
              />
            );
          })}
        </div>

        <div style={{ marginTop: 32, background: '#1e293b', borderRadius: 12, padding: 20 }}>
          <h3 style={{ margin: '0 0 8px', color: '#f1f5f9', fontSize: 14 }}>ℹ️ Setup Note</h3>
          <p style={{ margin: 0, color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>
            Each agent calls the Anthropic API directly from your browser. Make sure you are running this app via
            a local development server (<code style={{color:'#94a3b8'}}>npm start</code>) which proxies the API key via the
            <code style={{color:'#94a3b8'}}> REACT_APP_</code> environment — or use the hosted version.
            The agents run in waves: Commander → Blast Radius → Context/Metrics/Escalation → Code/Remediation/Comms → Test/Runbook/Postmortem/Tracker.
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;
