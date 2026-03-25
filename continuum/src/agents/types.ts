
export type AgentId =
  | 'war-room-commander'
  | 'context-collector'
  | 'metrics-monitor'
  | 'code-analyst'
  | 'test-runner'
  | 'change-tracker'
  | 'runbook-guardian'
  | 'blast-radius'
  | 'postmortem-scribe'
  | 'escalation-advisor'
  | 'comms-agent'
  | 'remediation-orchestrator';

export type AgentStatus = 'idle' | 'thinking' | 'active' | 'done' | 'blocked';

export interface AgentMessage {
  id: string;
  agentId: AgentId;
  timestamp: Date;
  type: 'analysis' | 'action' | 'finding' | 'alert' | 'update' | 'question';
  content: string;
  metadata?: Record<string, any>;
}

export interface IncidentContext {
  id: string;
  title: string;
  severity: 'SEV1' | 'SEV2' | 'SEV3';
  startTime: Date;
  affectedService: string;
  affectedTeam: string;
  symptoms: string[];
  recentChanges: ChangeRecord[];
  metrics: MetricSnapshot[];
  dependentServices: string[];
  impactedCustomers: number;
  region: string;
}

export interface ChangeRecord {
  type: 'deploy' | 'config' | 'infra' | 'flag' | 'cert' | 'schema';
  service: string;
  description: string;
  author: string;
  timestamp: Date;
  rollbackable: boolean;
}

export interface MetricSnapshot {
  name: string;
  value: number;
  unit: string;
  threshold: number;
  breaching: boolean;
  trend: 'up' | 'down' | 'stable';
}

export interface AgentConfig {
  id: AgentId;
  name: string;
  emoji: string;
  color: string;
  role: string;
  systemPrompt: string;
  focusAreas: string[];
}

export interface AgentState {
  id: AgentId;
  status: AgentStatus;
  messages: AgentMessage[];
  findings: string[];
  lastActivity: Date | null;
}
