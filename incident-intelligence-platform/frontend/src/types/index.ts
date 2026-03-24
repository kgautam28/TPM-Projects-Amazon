export interface Incident {
  id: string; service: string; team: string;
  severity: "SEV1"|"SEV2"|"SEV3"|"SEV4"; status: "open"|"mitigated"|"resolved";
  title: string; started_at: string; detected_at?: string;
  mitigated_at?: string; resolved_at?: string; root_cause_category: string;
  affected_downstream: string[]; customer_impact_minutes: number; error_rate_peak: number;
}
export interface BurnRateAlert {
  service: string; window: string; burn_rate: number;
  error_budget_consumed_pct: number; alert_threshold: number; firing: boolean; slo_target: number;
}
export interface ReliabilityScore {
  service: string; team: string; score: number; incident_frequency: number;
  avg_mttr_minutes: number; avg_mttd_minutes: number; slo_compliance_pct: number;
  risk_tier: "LOW"|"MEDIUM"|"HIGH"|"CRITICAL";
}
export interface IncidentPattern {
  pattern_id: string; service: string; category: string; recurrence_count: number;
  first_seen: string; last_seen: string; avg_interval_days: number;
  predicted_next?: string; confidence: number;
}
export interface MTTRStats {
  service: string; team: string; period_days: number; avg_mttd_minutes: number;
  avg_mttr_minutes: number; avg_mttf_days: number; p50_mttr: number;
  p90_mttr: number; p99_mttr: number; total_incidents: number;
}
export interface SummaryStats {
  total_incidents: number; by_severity: Record<string,number>;
  unique_services: number; services: string[];
}
