import { IncidentContext } from '../agents/types';

const now = new Date();
const mins = (n: number) => new Date(now.getTime() - n * 60000);

export const INCIDENT_SCENARIOS: IncidentContext[] = [
  {
    id: 'INC-20240315-001',
    title: 'Checkout Service: 42% error rate — payment failures across all regions',
    severity: 'SEV1',
    startTime: mins(18),
    affectedService: 'checkout-service',
    affectedTeam: 'Payments Team',
    region: 'us-east-1 (primary), eu-west-1 (secondary)',
    symptoms: [
      '42% HTTP 500 error rate on POST /api/v2/checkout',
      'p99 latency spiked from 180ms to 14,200ms',
      'Database connection pool exhausted (500/500 connections)',
      'Memory usage at 94% on all checkout-service instances',
      'Downstream payment-gateway showing elevated 503s',
      'Customer support tickets up 800% in last 15 minutes',
    ],
    impactedCustomers: 847000,
    dependentServices: ['payment-gateway','order-management','inventory-service','notification-service','fraud-detection','customer-profile'],
    recentChanges: [
      { type: 'deploy', service: 'checkout-service', description: 'v2.14.3 -> v2.15.0: Added async order confirmation + new retry logic for payment timeouts. PR #4821.', author: 'jane.smith', timestamp: mins(95), rollbackable: true },
      { type: 'config', service: 'checkout-service', description: 'DB connection pool max increased from 200 to 500 (change request DB-2891)', author: 'platform-ops', timestamp: mins(340), rollbackable: true },
      { type: 'deploy', service: 'payment-gateway', description: 'v4.2.1 -> v4.2.2: TLS certificate rotation + minor logging improvements', author: 'cert-rotation-bot', timestamp: mins(420), rollbackable: true },
      { type: 'infra', service: 'checkout-service', description: 'Autoscaling min instances reduced from 20 to 8 (cost optimization ticket COST-1102)', author: 'infra-automation', timestamp: mins(1440), rollbackable: true },
      { type: 'flag', service: 'checkout-service', description: 'Feature flag async_order_confirmation_v2 enabled for 100% of traffic (was 10% canary)', author: 'product-manager', timestamp: mins(130), rollbackable: true },
      { type: 'schema', service: 'order-management', description: 'Added non-nullable column confirmation_token to orders table (migration M-0892)', author: 'bob.chen', timestamp: mins(200), rollbackable: false },
    ],
    metrics: [
      { name: 'Error Rate', value: 42.3, unit: '%', threshold: 1.0, breaching: true, trend: 'up' },
      { name: 'p99 Latency', value: 14200, unit: 'ms', threshold: 500, breaching: true, trend: 'up' },
      { name: 'p50 Latency', value: 2800, unit: 'ms', threshold: 200, breaching: true, trend: 'up' },
      { name: 'DB Connections', value: 500, unit: '/500', threshold: 400, breaching: true, trend: 'stable' },
      { name: 'Memory Usage', value: 94, unit: '%', threshold: 80, breaching: true, trend: 'up' },
      { name: 'CPU Usage', value: 78, unit: '%', threshold: 70, breaching: true, trend: 'up' },
      { name: 'Requests/sec', value: 12400, unit: 'rps', threshold: 15000, breaching: false, trend: 'down' },
      { name: 'Payment Gateway 503s', value: 31.2, unit: '%', threshold: 1.0, breaching: true, trend: 'up' },
    ],
  },
  {
    id: 'INC-20240315-002',
    title: 'Recommendation Engine: Complete outage — ML model OOM crash on all pods',
    severity: 'SEV2',
    startTime: mins(8),
    affectedService: 'recommendation-engine',
    affectedTeam: 'ML Platform',
    region: 'us-west-2',
    symptoms: [
      'recommendation-engine returning 503 for all requests',
      'OOMKilled events on all 12 pods in the last 10 minutes',
      'Kubernetes node memory pressure alerts firing',
      'Homepage and product pages falling back to static recommendations',
    ],
    impactedCustomers: 2100000,
    dependentServices: ['homepage-service','product-detail','search-service','email-personalization'],
    recentChanges: [
      { type: 'deploy', service: 'recommendation-engine', description: 'Model update: switched from BERT-base (440MB) to BERT-large (1.3GB) for improved accuracy', author: 'ml-pipeline-bot', timestamp: mins(45), rollbackable: true },
      { type: 'config', service: 'recommendation-engine', description: 'Kubernetes memory limit unchanged at 2Gi (not updated for new model size)', author: 'auto-deploy', timestamp: mins(45), rollbackable: true },
      { type: 'infra', service: 'recommendation-engine', description: 'HPA max replicas reduced from 20 to 12 (capacity planning)', author: 'k8s-ops', timestamp: mins(2880), rollbackable: true },
    ],
    metrics: [
      { name: 'Pod Availability', value: 0, unit: '%', threshold: 99, breaching: true, trend: 'down' },
      { name: 'OOMKill Events', value: 47, unit: 'count/10min', threshold: 0, breaching: true, trend: 'up' },
      { name: 'Memory Usage', value: 100, unit: '%', threshold: 80, breaching: true, trend: 'stable' },
      { name: 'Request Success Rate', value: 0, unit: '%', threshold: 99, breaching: true, trend: 'down' },
    ],
  },
];

export const DEFAULT_SCENARIO = INCIDENT_SCENARIOS[0];
