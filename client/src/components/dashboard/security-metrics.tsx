import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, AlertTriangle, CheckCircle, Settings, ArrowUp } from "lucide-react";
import { DashboardStats } from "@/types/waf";
import { useWebSocket } from "@/hooks/use-websocket";

export default function SecurityMetrics() {
  const { stats: liveStats } = useWebSocket();
  
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    enabled: !liveStats, // Only fetch if we don't have live data
  });

  const currentStats = liveStats || stats;

  if (isLoading && !currentStats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!currentStats) return null;

  const metrics = [
    {
      title: "Protected Websites",
      value: currentStats.protectedSites.toString(),
      change: currentStats.siteGrowth,
      changeType: "positive" as const,
      icon: Shield,
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
    },
    {
      title: "Blocked Threats",
      value: currentStats.blockedThreats.toLocaleString(),
      change: currentStats.threatGrowth,
      changeType: "negative" as const,
      icon: AlertTriangle,
      iconBg: "bg-red-500/10",
      iconColor: "text-red-400",
    },
    {
      title: "Clean Requests",
      value: `${currentStats.cleanRequestsPercentage}%`,
      change: "Excellent",
      changeType: "positive" as const,
      icon: CheckCircle,
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-400",
    },
    {
      title: "Active Rules",
      value: currentStats.activeRules.toString(),
      change: "All optimized",
      changeType: "neutral" as const,
      icon: Settings,
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <Card key={index} className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">{metric.title}</p>
                <p className="text-3xl font-bold text-foreground mt-2">{metric.value}</p>
                <p className={`text-sm mt-2 flex items-center ${
                  metric.changeType === 'positive' ? 'text-emerald-400' :
                  metric.changeType === 'negative' ? 'text-red-400' :
                  'text-blue-400'
                }`}>
                  {metric.changeType === 'positive' && <ArrowUp className="mr-1 h-3 w-3" />}
                  {metric.changeType === 'negative' && <ArrowUp className="mr-1 h-3 w-3" />}
                  <span>{metric.change}</span>
                </p>
              </div>
              <div className={`w-12 h-12 ${metric.iconBg} rounded-xl flex items-center justify-center`}>
                <metric.icon className={`${metric.iconColor} h-6 w-6`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
