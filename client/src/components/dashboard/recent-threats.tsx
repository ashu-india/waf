import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Code, Ban } from "lucide-react";
import type { ThreatLog } from "@shared/schema";
import { useWebSocket } from "@/hooks/use-websocket";

const threatIcons = {
  "SQL Injection": AlertTriangle,
  "XSS Attempt": Code,
  "Rate Limit Exceeded": Ban,
  "Malicious IP": Ban,
  "File Inclusion": AlertTriangle,
  "CSRF": Code,
};

const threatColors = {
  high: "threat-high",
  medium: "threat-medium", 
  low: "threat-low",
  critical: "threat-high",
};

export default function RecentThreats() {
  const { recentThreats: liveThreats } = useWebSocket();
  
  const { data: threats, isLoading } = useQuery<ThreatLog[]>({
    queryKey: ["/api/threat-logs"],
    queryFn: async () => {
      const response = await fetch("/api/threat-logs?limit=5");
      return response.json();
    },
    enabled: !liveThreats?.length,
  });

  const currentThreats = liveThreats?.length ? liveThreats : threats;

  if (isLoading && !currentThreats) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Recent Threats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-muted rounded-lg" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentThreats?.length) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-foreground">Recent Threats</CardTitle>
            <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">No recent threats detected</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold text-foreground">Recent Threats</CardTitle>
          <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {currentThreats.map((threat) => {
            const ThreatIcon = threatIcons[threat.threatType as keyof typeof threatIcons] || AlertTriangle;
            const severityClass = threatColors[threat.severity as keyof typeof threatColors] || "threat-low";
            
            return (
              <div key={threat.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`w-8 h-8 ${
                    threat.severity === 'high' || threat.severity === 'critical' ? 'bg-red-500/20' :
                    threat.severity === 'medium' ? 'bg-amber-500/20' : 'bg-blue-500/20'
                  } rounded-lg flex items-center justify-center`}>
                    <ThreatIcon className={`${
                      threat.severity === 'high' || threat.severity === 'critical' ? 'text-red-400' :
                      threat.severity === 'medium' ? 'text-amber-400' : 'text-blue-400'
                    } h-4 w-4`} />
                  </div>
                  <div>
                    <p className="text-foreground font-medium">{threat.threatType}</p>
                    <p className="text-muted-foreground text-sm">{threat.ipAddress}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground text-sm">
                    {threat.timestamp ? new Date(threat.timestamp).toLocaleTimeString() : 'Just now'}
                  </p>
                  <Badge variant="outline" className={severityClass}>
                    {threat.severity}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
