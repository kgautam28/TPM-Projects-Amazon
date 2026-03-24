
export type HealthStatus = 'ON_TRACK' | 'AT_RISK' | 'BLOCKED' | 'COMPLETE';
export type RiskTier = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type RiskCategory = 'Schedule' | 'Resource' | 'Compliance' | 'External' | 'Scope' | 'Technical';

export interface Milestone {
  id: string;
  name: string;
  due_date: string;
  status: HealthStatus;
  owner: string;
  completion_pct: number;
}

export interface Risk {
  id: string;
  title: string;
  category: string;
  likelihood: RiskTier;
  impact: RiskTier;
  mitigation: string;
  owner: string;
}

export interface Program {
  id: string;
  name: string;
  owner: string;
  org: string;
  description: string;
  health_score: number;
  status: HealthStatus;
  risk_tier: RiskTier;
  start_date: string;
  end_date: string;
  milestones: Milestone[];
  risks: Risk[];
  team_size: number;
  orgs_involved: number;
  services_impacted: number;
  weekly_update: string;
  budget_consumed_pct: number;
}
