export interface DashboardStats {
  protectedSites: number;
  blockedThreats: number;
  cleanRequestsPercentage: number;
  activeRules: number;
  threatGrowth: string;
  siteGrowth: string;
}

export interface TrafficData {
  labels: string[];
  cleanTraffic: number[];
  blockedRequests: number[];
}

export interface ThreatDistribution {
  labels: string[];
  data: number[];
  colors: string[];
}

export interface WebSocketMessage {
  type: 'connection' | 'dashboard_update' | 'threat_alert' | 'error';
  message?: string;
  data?: any;
  timestamp?: string;
}

export interface SecurityMetrics {
  totalRequests: number;
  blockedRequests: number;
  allowedRequests: number;
  uniqueThreats: number;
  topThreatTypes: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
}
