import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, XCircle, AlertTriangle, Shield, FileCheck, Clock, TrendingUp } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface ComplianceReport {
  standard: string;
  overallScore: number;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  criticalIssues: number;
  details: Array<{
    rule: string;
    result: {
      passed: boolean;
      score: number;
      issues: string[];
      recommendations: string[];
      evidence?: string;
    };
  }>;
  nextReview: Date;
}

export default function ComplianceAutomation() {
  const [selectedStandard, setSelectedStandard] = useState<string>('');
  
  // Fetch compliance recommendations
  const { data: recommendations, isLoading: recLoading } = useQuery<string[]>({
    queryKey: ['/api/compliance/recommendations'],
  });

  // Run compliance check mutation
  const checkMutation = useMutation({
    mutationFn: (standard?: string) => 
      fetch('/api/compliance/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(standard ? { standard } : {})
      }).then(res => res.json()),
  });

  const handleRunCheck = () => {
    checkMutation.mutate(selectedStandard || undefined);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 70) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getStatusIcon = (passed: boolean) => {
    return passed ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const complianceReports = (checkMutation.data as any) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Shield className="h-6 w-6 text-blue-500" />
          <h1 className="text-3xl font-bold">Compliance Automation</h1>
        </div>
        
        <div className="flex items-center space-x-2">
          <Select value={selectedStandard} onValueChange={setSelectedStandard}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select standard" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Standards</SelectItem>
              <SelectItem value="GDPR">GDPR</SelectItem>
              <SelectItem value="PCI-DSS">PCI-DSS</SelectItem>
              <SelectItem value="HIPAA">HIPAA</SelectItem>
              <SelectItem value="SOC2">SOC2</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={handleRunCheck} disabled={checkMutation.isPending}>
            {checkMutation.isPending ? 'Running...' : 'Run Compliance Check'}
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Standards</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground">GDPR, PCI-DSS, HIPAA, SOC2</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Compliance</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {complianceReports.length > 0 
                ? Math.round(complianceReports.reduce((acc: number, r: any) => acc + (r.overallScore || 0), 0) / complianceReports.length)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Across all standards</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {complianceReports.reduce((acc: number, r: any) => acc + (r.criticalIssues || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Check</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Live</div>
            <p className="text-xs text-muted-foreground">Continuous monitoring</p>
          </CardContent>
        </Card>
      </div>

      {complianceReports.length > 0 ? (
        <Tabs defaultValue={(complianceReports[0] as any)?.standard?.toLowerCase() || 'overview'} className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="gdpr">GDPR</TabsTrigger>
            <TabsTrigger value="pci-dss">PCI-DSS</TabsTrigger>
            <TabsTrigger value="hipaa">HIPAA</TabsTrigger>
            <TabsTrigger value="soc2">SOC2</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {complianceReports.map((report: any, index: number) => (
                <Card key={report.standard || index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{report.standard || 'Unknown'}</CardTitle>
                      <Badge 
                        variant={(report.overallScore || 0) >= 90 ? 'default' : (report.overallScore || 0) >= 70 ? 'secondary' : 'destructive'}
                      >
                        {report.overallScore || 0}%
                      </Badge>
                    </div>
                    <CardDescription>
                      {report.passedChecks || 0}/{report.totalChecks || 0} checks passed
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Progress value={report.overallScore || 0} className="w-full" />
                    
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-green-500">{report.passedChecks || 0}</div>
                        <div className="text-xs text-muted-foreground">Passed</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-red-500">{report.failedChecks || 0}</div>
                        <div className="text-xs text-muted-foreground">Failed</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-red-500">{report.criticalIssues || 0}</div>
                        <div className="text-xs text-muted-foreground">Critical</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {complianceReports.map((report: any, index: number) => (
            <TabsContent key={report.standard || index} value={(report.standard || '').toLowerCase()}>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{report.standard} Compliance Report</CardTitle>
                      <CardDescription>
                        Detailed assessment of {report.standard} requirements
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getScoreColor(report.overallScore)}`}>
                        {report.overallScore}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Next review: {new Date(report.nextReview).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Progress value={report.overallScore} className="w-full" />
                  
                  <div className="space-y-3">
                    {report.details.map((detail, index) => (
                      <div key={index} className="border rounded p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(detail.result.passed)}
                            <span className="font-medium">{detail.rule}</span>
                          </div>
                          <Badge variant="outline">{detail.result.score}%</Badge>
                        </div>
                        
                        {detail.result.evidence && (
                          <p className="text-sm text-muted-foreground">
                            <strong>Evidence:</strong> {detail.result.evidence}
                          </p>
                        )}
                        
                        {detail.result.issues.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-sm font-medium text-red-500">Issues:</span>
                            {detail.result.issues.map((issue, i) => (
                              <p key={i} className="text-sm text-red-500 ml-4">• {issue}</p>
                            ))}
                          </div>
                        )}
                        
                        {detail.result.recommendations.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-sm font-medium text-blue-500">Recommendations:</span>
                            {detail.result.recommendations.map((rec, i) => (
                              <p key={i} className="text-sm text-blue-500 ml-4">• {rec}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Shield className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Compliance Reports</h3>
            <p className="text-muted-foreground mb-4">
              Run a compliance check to see automated assessment results
            </p>
            <Button onClick={handleRunCheck} disabled={checkMutation.isPending}>
              {checkMutation.isPending ? 'Running Check...' : 'Run Compliance Check'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Automated Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Automated Recommendations</CardTitle>
          <CardDescription>
            AI-powered compliance improvement suggestions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : recommendations?.length ? (
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 border rounded">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm">{rec}</p>
                  </div>
                  <Button size="sm" variant="outline">
                    Implement
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50 text-green-500" />
              <p>All compliance requirements are being met</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}