import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  CreditCard, 
  UserCheck, 
  Building, 
  Download, 
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  FileText,
  Settings,
  Eye,
  Calendar,
  TrendingUp,
  Award
} from "lucide-react";
import type { ComplianceStandard } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const complianceIcons = {
  "GDPR": Shield,
  "PCI-DSS": CreditCard,
  "HIPAA": UserCheck,
  "SOC2": Building,
};

const complianceDescriptions = {
  "GDPR": "General Data Protection Regulation - EU data privacy law",
  "PCI-DSS": "Payment Card Industry Data Security Standard - Payment security requirements",
  "HIPAA": "Health Insurance Portability and Accountability Act - Healthcare data protection",
  "SOC2": "Service Organization Control 2 - Security and availability controls",
};

export default function CompliancePage() {
  const [selectedStandard, setSelectedStandard] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: standards, isLoading, refetch } = useQuery<ComplianceStandard[]>({
    queryKey: ["/api/compliance"],
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<ComplianceStandard> }) => 
      apiRequest("PUT", `/api/compliance/${id}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance"] });
      toast({
        title: "Compliance Updated",
        description: "Compliance standard has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update compliance standard. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'compliance-compliant';
      case 'review_needed': return 'compliance-review';
      case 'non_compliant': return 'compliance-non-compliant';
      default: return 'compliance-compliant';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant': return CheckCircle;
      case 'review_needed': return AlertCircle;
      case 'non_compliant': return AlertCircle;
      default: return CheckCircle;
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 90) return 'bg-green-400';
    if (progress >= 70) return 'bg-amber-400';
    return 'bg-red-400';
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      compliant: "bg-green-500/20 text-green-400 border-green-500/30",
      review_needed: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      non_compliant: "bg-red-500/20 text-red-400 border-red-500/30",
    };
    
    return (
      <Badge className={colors[status as keyof typeof colors] || colors.compliant}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  // Calculate compliance overview stats
  const complianceStats = standards ? {
    total: standards.length,
    compliant: standards.filter(s => s.status === 'compliant').length,
    reviewNeeded: standards.filter(s => s.status === 'review_needed').length,
    averageProgress: Math.round(standards.reduce((sum, s) => sum + s.progress, 0) / standards.length),
  } : { total: 0, compliant: 0, reviewNeeded: 0, averageProgress: 0 };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Compliance Dashboard</h1>
          <p className="text-muted-foreground">Monitor and manage regulatory compliance standards</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button className="bg-primary hover:bg-primary/90">
            <Download className="mr-2 h-4 w-4" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Compliance Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Award className="h-8 w-8 text-blue-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{complianceStats.total}</p>
                <p className="text-muted-foreground text-sm">Total Standards</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-8 w-8 text-green-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{complianceStats.compliant}</p>
                <p className="text-muted-foreground text-sm">Compliant</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-8 w-8 text-amber-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{complianceStats.reviewNeeded}</p>
                <p className="text-muted-foreground text-sm">Need Review</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <TrendingUp className="h-8 w-8 text-purple-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{complianceStats.averageProgress}%</p>
                <p className="text-muted-foreground text-sm">Avg Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="standards">Standards</TabsTrigger>
          <TabsTrigger value="audits">Audit Logs</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Compliance Status Grid */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Compliance Standards</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-20 bg-muted rounded-lg" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {standards?.map((standard) => {
                      const IconComponent = complianceIcons[standard.name as keyof typeof complianceIcons] || Shield;
                      const StatusIcon = getStatusIcon(standard.status);
                      
                      return (
                        <div key={standard.id} className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                                <IconComponent className="text-emerald-400 h-5 w-5" />
                              </div>
                              <div>
                                <p className="text-foreground font-medium">{standard.name}</p>
                                <p className="text-muted-foreground text-sm">
                                  {complianceDescriptions[standard.name as keyof typeof complianceDescriptions]}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <StatusIcon className={`h-5 w-5 ${getStatusColor(standard.status)}`} />
                              {getStatusBadge(standard.status)}
                            </div>
                          </div>
                          <div className="mb-2">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm text-muted-foreground">Progress</span>
                              <span className="text-sm font-medium text-foreground">{standard.progress}%</span>
                            </div>
                            <Progress value={standard.progress} className="h-2" />
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-muted-foreground">
                              Last audit: {standard.lastAudit ? new Date(standard.lastAudit).toLocaleDateString() : 'Never'}
                            </p>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Recent Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-foreground text-sm font-medium">GDPR Compliance Updated</p>
                      <p className="text-muted-foreground text-xs">Privacy controls verified and updated</p>
                      <p className="text-muted-foreground text-xs mt-1">2 hours ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-amber-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-foreground text-sm font-medium">HIPAA Review Required</p>
                      <p className="text-muted-foreground text-xs">Healthcare data access controls need review</p>
                      <p className="text-muted-foreground text-xs mt-1">1 day ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-foreground text-sm font-medium">SOC2 Report Generated</p>
                      <p className="text-muted-foreground text-xs">Quarterly compliance report available</p>
                      <p className="text-muted-foreground text-xs mt-1">3 days ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
                    <CreditCard className="h-5 w-5 text-green-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-foreground text-sm font-medium">PCI-DSS Audit Passed</p>
                      <p className="text-muted-foreground text-xs">Payment security controls verified</p>
                      <p className="text-muted-foreground text-xs mt-1">1 week ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="standards">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-6">
            {standards?.map((standard) => {
              const IconComponent = complianceIcons[standard.name as keyof typeof complianceIcons] || Shield;
              
              return (
                <Card key={standard.id} className="bg-card border-border">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                        <IconComponent className="text-emerald-400 h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-foreground">{standard.name}</CardTitle>
                        <p className="text-muted-foreground text-sm">{standard.description}</p>
                      </div>
                      {getStatusBadge(standard.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">Compliance Progress</span>
                        <span className="text-lg font-bold text-foreground">{standard.progress}%</span>
                      </div>
                      <Progress value={standard.progress} className="h-3" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Last Audit</p>
                        <p className="text-foreground font-medium">
                          {standard.lastAudit ? new Date(standard.lastAudit).toLocaleDateString() : 'Not audited'}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Status</p>
                        <p className={`font-medium capitalize ${getStatusColor(standard.status)}`}>
                          {standard.status.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 pt-2">
                      <Button variant="outline" size="sm">
                        <Settings className="mr-2 h-4 w-4" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="mr-2 h-4 w-4" />
                        Report
                      </Button>
                      <Button variant="outline" size="sm">
                        <Calendar className="mr-2 h-4 w-4" />
                        Schedule Audit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="audits">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Audit Logs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    id: 1,
                    standard: "GDPR",
                    action: "Compliance Review",
                    result: "Passed",
                    auditor: "John Doe",
                    date: "2024-01-15",
                    score: "98%",
                  },
                  {
                    id: 2,
                    standard: "PCI-DSS",
                    action: "Security Assessment",
                    result: "Passed",
                    auditor: "Jane Smith",
                    date: "2024-01-10",
                    score: "95%",
                  },
                  {
                    id: 3,
                    standard: "HIPAA",
                    action: "Data Privacy Audit",
                    result: "Review Needed",
                    auditor: "Mike Johnson",
                    date: "2024-01-08",
                    score: "78%",
                  },
                  {
                    id: 4,
                    standard: "SOC2",
                    action: "Security Controls Review",
                    result: "Passed",
                    auditor: "Sarah Wilson",
                    date: "2024-01-05",
                    score: "92%",
                  },
                ].map((audit) => (
                  <div key={audit.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        audit.result === 'Passed' ? 'bg-green-500/20' : 'bg-amber-500/20'
                      }`}>
                        {audit.result === 'Passed' ? (
                          <CheckCircle className="h-4 w-4 text-green-400" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-amber-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-foreground font-medium">{audit.standard} - {audit.action}</p>
                        <p className="text-muted-foreground text-sm">
                          By {audit.auditor} on {new Date(audit.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={audit.result === 'Passed' ? 'default' : 'secondary'}>
                        {audit.result}
                      </Badge>
                      <p className="text-muted-foreground text-sm mt-1">Score: {audit.score}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Quick Reports</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="mr-2 h-4 w-4" />
                  Compliance Summary
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Download className="mr-2 h-4 w-4" />
                  GDPR Data Report
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Shield className="mr-2 h-4 w-4" />
                  Security Assessment
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="mr-2 h-4 w-4" />
                  Audit Schedule
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Scheduled Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-foreground text-sm font-medium">Weekly Compliance</p>
                      <p className="text-muted-foreground text-xs">Every Monday</p>
                    </div>
                    <Badge variant="outline">Active</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-foreground text-sm font-medium">Monthly Audit</p>
                      <p className="text-muted-foreground text-xs">1st of each month</p>
                    </div>
                    <Badge variant="outline">Active</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-foreground text-sm font-medium">Quarterly Review</p>
                      <p className="text-muted-foreground text-xs">Every 3 months</p>
                    </div>
                    <Badge variant="secondary">Paused</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Report History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Q1 Compliance Report", date: "2024-01-15", size: "2.3 MB" },
                    { name: "GDPR Assessment", date: "2024-01-10", size: "1.8 MB" },
                    { name: "Security Audit 2024", date: "2024-01-05", size: "4.1 MB" },
                    { name: "Annual Review", date: "2023-12-31", size: "6.7 MB" },
                  ].map((report, index) => (
                    <div key={index} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-lg transition-colors">
                      <div>
                        <p className="text-foreground text-sm font-medium">{report.name}</p>
                        <p className="text-muted-foreground text-xs">{report.date} • {report.size}</p>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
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
