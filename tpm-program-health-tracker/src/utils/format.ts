
export const statusColor = (s: string) => ({
  ON_TRACK: '#16a34a', AT_RISK: '#ca8a04', BLOCKED: '#dc2626', COMPLETE: '#3b82f6',
} as Record<string,string>)[s] ?? '#6b7280';

export const statusBg = (s: string) => ({
  ON_TRACK: '#16a34a22', AT_RISK: '#ca8a0422', BLOCKED: '#dc262622', COMPLETE: '#3b82f622',
} as Record<string,string>)[s] ?? '#6b728022';

export const riskColor = (r: string) => ({
  LOW: '#16a34a', MEDIUM: '#ca8a04', HIGH: '#ea580c', CRITICAL: '#dc2626',
} as Record<string,string>)[r] ?? '#6b7280';

export const healthColor = (score: number) =>
  score >= 80 ? '#16a34a' : score >= 65 ? '#ca8a04' : '#dc2626';

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const daysUntil = (iso: string) =>
  Math.round((new Date(iso).getTime() - Date.now()) / 86400000);
