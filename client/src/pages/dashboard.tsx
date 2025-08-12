import SecurityMetrics from "@/components/dashboard/security-metrics";
import TrafficChart from "@/components/dashboard/traffic-chart";
import ThreatChart from "@/components/dashboard/threat-chart";
import RecentThreats from "@/components/dashboard/recent-threats";
import ProtectedSites from "@/components/dashboard/protected-sites";
import ComplianceStatus from "@/components/dashboard/compliance-status";
import AiRecommendations from "@/components/dashboard/ai-recommendations";
import { useWebSocket } from "@/hooks/use-websocket";

export default function Dashboard() {
  const { connected, lastUpdate } = useWebSocket();

  return (
    <div className="p-6 space-y-8">
      {/* Connection Status */}
      {lastUpdate && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-400'}`} />
            <span>{connected ? 'Real-time updates active' : 'Disconnected'}</span>
          </div>
          <span>Last update: {new Date(lastUpdate).toLocaleTimeString()}</span>
        </div>
      )}

      {/* Security Metrics */}
      <SecurityMetrics />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrafficChart />
        <ThreatChart />
      </div>

      {/* Data Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentThreats />
        <ProtectedSites />
      </div>

      {/* Compliance Status */}
      <ComplianceStatus />

      {/* AI Recommendations */}
      <AiRecommendations />
    </div>
  );
}
