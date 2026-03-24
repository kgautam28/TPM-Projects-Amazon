
export const formatMinutes = (mins: number): string => {
  if (mins < 60) return `${mins.toFixed(0)}m`;
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString('en-US', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });

export const severityColor = (sev: string): string => ({
  SEV1: '#dc2626', SEV2: '#ea580c', SEV3: '#ca8a04', SEV4: '#16a34a',
} as Record<string,string>)[sev] ?? '#6b7280';

export const riskColor = (tier: string): string => ({
  CRITICAL: '#dc2626', HIGH: '#ea580c', MEDIUM: '#ca8a04', LOW: '#16a34a',
} as Record<string,string>)[tier] ?? '#6b7280';

export const burnRateColor = (rate: number): string =>
  rate >= 14.4 ? '#dc2626' : rate >= 6 ? '#ea580c' : rate >= 3 ? '#ca8a04' : '#16a34a';
