import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  AlertTriangle, 
  Shield, 
  Globe, 
  Download, 
  RefreshCw,
  ExternalLink,
  Eye,
  Filter,
  TrendingUp,
  Activity
} from "lucide-react";
import type { ThreatIntelligence, ThreatLog } from "@shared/schema";
import { useWebSocket } from "@/hooks/use-websocket";

export default function ThreatIntelligencePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
  const { connected } = useWebSocket();

  const { data: threatIntel, isLoading: loadingIntel, refetch: refetchIntel } = useQuery<ThreatIntelligence[]>({
    queryKey: ["/api/threat-intelligence"],
  });

  const { data: recentThreats, isLoading: loadingThreats } = useQuery<ThreatLog[]>({
    queryKey: ["/api/threat-logs"],
    queryFn: async () => {
      const response = await fetch("/api/threat-logs?limit=20");
      return response.json();
    },
  });

  const filteredIntel = threatIntel?.filter(intel => {
    const matchesSearch = intel.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         intel.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         intel.threatType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = selectedSeverity === "all" || intel.severity === selectedSeverity;
    return matchesSearch && matchesSeverity;
  });

  const filteredThreats = recentThreats?.filter(threat => {
    const matchesSearch = threat.threatType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         threat.ipAddress.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = selectedSeverity === "all" || threat.severity === selectedSeverity;
    return matchesSearch && matchesSeverity;
  });

  const getSeverityBadge = (severity: string) => {
    const colors = {
      critical: "bg-red-600/20 text-red-400 border-red-600/30",
      high: "bg-red-500/20 text-red-400 border-red-500/30",
      medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      low: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    };
    
    return (
      <Badge className={colors[severity as keyof typeof colors] || colors.low}>
        {severity.toUpperCase()}
      </Badge>
    );
  };

  const getThreatTypeBadge = (threatType: string) => {
    const colors = {
      vulnerability: "bg-red-500/20 text-red-400 border-red-500/30",
      malware: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      botnet: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      phishing: "bg-pink-500/20 text-pink-400 border-pink-500/30",
      ddos: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    };
    
    return (
      <Badge className={colors[threatType.toLowerCase() as keyof typeof colors] || colors.vulnerability}>
        {threatType}
      </Badge>
    );
  };

  const getBlockedBadge = (blocked: boolean) => {
    return (
      <Badge variant={blocked ? "default" : "destructive"}>
        {blocked ? "Blocked" : "Allowed"}
      </Badge>
    );
  };

  // Calculate threat stats
  const threatStats = recentThreats ? {
    total: recentThreats.length,
    blocked: recentThreats.filter(t => t.blocked).length,
    high: recentThreats.filter(t => t.severity === 'high' || t.severity === 'critical').length,
    unique: new Set(recentThreats.map(t => t.ipAddress)).size,
  } : { total: 0, blocked: 0, high: 0, unique: 0 };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Threat Intelligence</h1>
          <p className="text-muted-foreground">Monitor security threats and intelligence feeds</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-400'}`} />
            <span>{connected ? 'Live updates' : 'Disconnected'}</span>
          </div>
          <Button onClick={() => refetchIntel()} variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button className="bg-primary hover:bg-primary/90">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Threat Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Activity className="h-8 w-8 text-blue-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{threatStats.total}</p>
                <p className="text-muted-foreground text-sm">Total Threats</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-green-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{threatStats.blocked}</p>
                <p className="text-muted-foreground text-sm">Blocked</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-8 w-8 text-red-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{threatStats.high}</p>
                <p className="text-muted-foreground text-sm">High Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Globe className="h-8 w-8 text-amber-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{threatStats.unique}</p>
                <p className="text-muted-foreground text-sm">Unique IPs</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Bar */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search threats, IPs, sources..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-muted border-border"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Button
                variant={selectedSeverity === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSeverity("all")}
              >
                All
              </Button>
              <Button
                variant={selectedSeverity === "critical" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSeverity("critical")}
              >
                Critical
              </Button>
              <Button
                variant={selectedSeverity === "high" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSeverity("high")}
              >
                High
              </Button>
              <Button
                variant={selectedSeverity === "medium" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSeverity("medium")}
              >
                Medium
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="intelligence" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="intelligence">Intelligence Feed</TabsTrigger>
          <TabsTrigger value="threats">Recent Threats</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="intelligence">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Threat Intelligence Feed</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingIntel ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-16 bg-muted rounded" />
                    </div>
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Source</TableHead>
                      <TableHead>Threat Type</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredIntel?.length ? filteredIntel.map((intel) => (
                      <TableRow key={intel.id}>
                        <TableCell className="font-medium text-foreground">{intel.source}</TableCell>
                        <TableCell>{getThreatTypeBadge(intel.threatType)}</TableCell>
                        <TableCell>{getSeverityBadge(intel.severity)}</TableCell>
                        <TableCell className="text-muted-foreground max-w-md truncate">
                          {intel.description}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {intel.timestamp ? new Date(intel.timestamp).toLocaleString() : 'Recent'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <div className="text-muted-foreground">
                            {searchTerm || selectedSeverity !== "all" 
                              ? "No intelligence matches your filters" 
                              : "No threat intelligence available"
                            }
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="threats">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Recent Security Threats</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingThreats ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-16 bg-muted rounded" />
                    </div>
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Threat Type</TableHead>
                      <TableHead>Source IP</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredThreats?.length ? filteredThreats.map((threat) => (
                      <TableRow key={threat.id}>
                        <TableCell className="font-medium text-foreground">{threat.threatType}</TableCell>
                        <TableCell className="text-muted-foreground font-mono">{threat.ipAddress}</TableCell>
                        <TableCell>{getSeverityBadge(threat.severity)}</TableCell>
                        <TableCell>{getBlockedBadge(threat.blocked)}</TableCell>
                        <TableCell className="text-muted-foreground max-w-md truncate">
                          {threat.description || "Automated threat detection"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {threat.timestamp ? new Date(threat.timestamp).toLocaleString() : 'Recent'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Shield className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <div className="text-muted-foreground">
                            {searchTerm || selectedSeverity !== "all"
                              ? "No threats match your filters"
                              : "No recent threats detected"
                            }
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Threat Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <TrendingUp className="h-5 w-5 text-red-400" />
                      <div>
                        <p className="text-foreground font-medium">SQL Injection Attacks</p>
                        <p className="text-muted-foreground text-sm">+23% this week</p>
                      </div>
                    </div>
                    <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Rising</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <TrendingUp className="h-5 w-5 text-amber-400" />
                      <div>
                        <p className="text-foreground font-medium">XSS Attempts</p>
                        <p className="text-muted-foreground text-sm">+12% this week</p>
                      </div>
                    </div>
                    <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">Stable</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <TrendingUp className="h-5 w-5 text-green-400" />
                      <div>
                        <p className="text-foreground font-medium">Bot Traffic</p>
                        <p className="text-muted-foreground text-sm">-8% this week</p>
                      </div>
                    </div>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Declining</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Top Risk Countries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { country: "Russia", threats: 145, risk: "High" },
                    { country: "China", threats: 132, risk: "High" },
                    { country: "North Korea", threats: 89, risk: "Medium" },
                    { country: "Iran", threats: 67, risk: "Medium" },
                    { country: "Unknown", threats: 234, risk: "Critical" },
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-foreground font-medium">{item.country}</p>
                          <p className="text-muted-foreground text-sm">{item.threats} threats</p>
                        </div>
                      </div>
                      <Badge className={
                        item.risk === "Critical" ? "bg-red-600/20 text-red-400 border-red-600/30" :
                        item.risk === "High" ? "bg-red-500/20 text-red-400 border-red-500/30" :
                        "bg-amber-500/20 text-amber-400 border-amber-500/30"
                      }>
                        {item.risk}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
