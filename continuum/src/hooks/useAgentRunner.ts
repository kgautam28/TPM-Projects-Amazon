import { useState, useCallback, useRef } from 'react';
import { AgentId, AgentState, AgentMessage, IncidentContext } from '../agents/types';
import { AGENT_CONFIGS } from '../agents/agentConfig';

const API_URL = 'https://api.anthropic.com/v1/messages';

function buildUserPrompt(agentId: AgentId, incident: IncidentContext): string {
  const changes = incident.recentChanges.map(c =>
    `[${c.type.toUpperCase()}] ${c.service}: ${c.description} (by ${c.author}, ${Math.round((Date.now() - new Date(c.timestamp).getTime()) / 60000)}min ago, rollbackable: ${c.rollbackable})`
  ).join('\n');

  const metrics = incident.metrics.map(m =>
    `${m.name}: ${m.value}${m.unit} (threshold: ${m.threshold}${m.unit}) ${m.breaching ? '⚠️ BREACHING' : '✅'} trend: ${m.trend}`
  ).join('\n');

  const elapsedMin = Math.round((Date.now() - new Date(incident.startTime).getTime()) / 60000);

  return `## LIVE INCIDENT BRIEF — T+${elapsedMin} MINUTES

**Incident ID:** ${incident.id}
**Title:** ${incident.title}
**Severity:** ${incident.severity}
**Affected Service:** ${incident.affectedService} (Team: ${incident.affectedTeam})
**Region:** ${incident.region}
**Customers Impacted:** ${incident.impactedCustomers.toLocaleString()}

### Symptoms
${incident.symptoms.map(s => `- ${s}`).join('\n')}

### Recent Changes (last 72h)
${changes}

### Current Metrics
${metrics}

### Dependent Services
${incident.dependentServices.join(', ')}

---
You are the **${AGENT_CONFIGS[agentId]?.name}**. Analyze this incident from your specialized role.
Be concise, specific, and action-oriented. Use bullet points and structured sections.
This is a live war room — every second counts.`;
}

export function useAgentRunner() {
  const [agentStates, setAgentStates] = useState<Record<AgentId, AgentState>>(
    () => Object.fromEntries(
      Object.keys(AGENT_CONFIGS).map(id => [id, {
        id: id as AgentId,
        status: 'idle',
        messages: [],
        findings: [],
        lastActivity: null,
      }])
    ) as Record<AgentId, AgentState>
  );

  const abortRefs = useRef<Record<string, AbortController>>({});

  const runAgent = useCallback(async (agentId: AgentId, incident: IncidentContext) => {
    const config = AGENT_CONFIGS[agentId];
    if (!config) return;

    // Cancel any existing run
    abortRefs.current[agentId]?.abort();
    const controller = new AbortController();
    abortRefs.current[agentId] = controller;

    setAgentStates(prev => ({
      ...prev,
      [agentId]: { ...prev[agentId], status: 'thinking', lastActivity: new Date() }
    }));

    const msgId = `${agentId}-${Date.now()}`;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: config.systemPrompt,
          messages: [{ role: 'user', content: buildUserPrompt(agentId, incident) }],
        }),
      });

      if (!response.ok) throw new Error(`API error ${response.status}`);
      const data = await response.json();
      const text = data.content?.[0]?.text ?? '(no response)';

      const newMessage: AgentMessage = {
        id: msgId,
        agentId,
        timestamp: new Date(),
        type: 'analysis',
        content: text,
      };

      setAgentStates(prev => ({
        ...prev,
        [agentId]: {
          ...prev[agentId],
          status: 'active',
          messages: [...prev[agentId].messages, newMessage],
          lastActivity: new Date(),
        }
      }));
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      setAgentStates(prev => ({
        ...prev,
        [agentId]: { ...prev[agentId], status: 'blocked', lastActivity: new Date() }
      }));
    }
  }, []);

  const runAllAgents = useCallback(async (incident: IncidentContext, agentIds: AgentId[]) => {
    // Run in waves: commander first, then parallel groups
    const wave1: AgentId[] = ['war-room-commander', 'blast-radius'];
    const wave2: AgentId[] = ['context-collector', 'metrics-monitor', 'escalation-advisor'];
    const wave3: AgentId[] = ['code-analyst', 'remediation-orchestrator', 'comms-agent'];
    const wave4: AgentId[] = ['test-runner', 'runbook-guardian', 'postmortem-scribe', 'change-tracker'];

    const waves = [wave1, wave2, wave3, wave4].map(w => w.filter(id => agentIds.includes(id)));

    for (const wave of waves) {
      await Promise.all(wave.map(id => runAgent(id, incident)));
      await new Promise(r => setTimeout(r, 500)); // brief gap between waves
    }
  }, [runAgent]);

  const clearAgent = useCallback((agentId: AgentId) => {
    abortRefs.current[agentId]?.abort();
    setAgentStates(prev => ({
      ...prev,
      [agentId]: { id: agentId, status: 'idle', messages: [], findings: [], lastActivity: null }
    }));
  }, []);

  return { agentStates, runAgent, runAllAgents, clearAgent };
}
