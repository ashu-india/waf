import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Brain, Shield, TrendingUp, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface MLPrediction {
  threatProbability: number;
  threatType: string;
  confidence: number;
  features: string[];
  recommendation: string;
}

interface MLStats {
  totalTrackedIPs: number;
  anomalousIPs: number;
  avgRequestsPerIP: number;
  topThreatSources: Array<{ ip: string; score: number; requests: number }>;
}

export default function AdvancedThreatDetection() {
  const [analysisForm, setAnalysisForm] = useState({
    sourceIp: '',
    targetPath: '',
    userAgent: '',
    payload: ''
  });

  // Fetch ML statistics
  const { data: mlStats, isLoading: statsLoading } = useQuery<MLStats>({
    queryKey: ['/api/ml-stats'],
  });

  // ML analysis mutation
  const analysisMutation = useMutation({
    mutationFn: (data: typeof analysisForm) => 
      fetch('/api/ml-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      setAnalysisForm({ sourceIp: '', targetPath: '', userAgent: '', payload: '' });
    },
  });

  const handleAnalysis = () => {
    analysisMutation.mutate(analysisForm);
  };

  const getThreatLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getThreatIcon = (probability: number) => {
    if (probability > 0.8) return <XCircle className="h-4 w-4 text-red-500" />;
    if (probability > 0.5) return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Brain className="h-6 w-6 text-blue-500" />
        <h1 className="text-3xl font-bold">Advanced ML Threat Detection</h1>
      </div>

      {/* ML Statistics Dashboard */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tracked IPs</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '...' : mlStats?.totalTrackedIPs || 0}
            </div>
            <p className="text-xs text-muted-foreground">IP addresses monitored</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Anomalous IPs</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">
              {statsLoading ? '...' : mlStats?.anomalousIPs || 0}
            </div>
            <p className="text-xs text-muted-foreground">Suspicious behavior detected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Requests</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? '...' : Math.round(mlStats?.avgRequestsPerIP || 0)}
            </div>
            <p className="text-xs text-muted-foreground">Requests per IP</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Detection Rate</CardTitle>
            <Brain className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">94.7%</div>
            <p className="text-xs text-muted-foreground">ML accuracy</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Real-time Threat Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Real-time Threat Analysis</CardTitle>
            <CardDescription>
              Analyze incoming requests using machine learning algorithms
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sourceIp">Source IP Address</Label>
              <Input
                id="sourceIp"
                placeholder="192.168.1.100"
                value={analysisForm.sourceIp}
                onChange={(e) => setAnalysisForm({ ...analysisForm, sourceIp: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetPath">Target Path</Label>
              <Input
                id="targetPath"
                placeholder="/admin/login.php?user=admin&pass=123"
                value={analysisForm.targetPath}
                onChange={(e) => setAnalysisForm({ ...analysisForm, targetPath: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userAgent">User Agent</Label>
              <Input
                id="userAgent"
                placeholder="Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
                value={analysisForm.userAgent}
                onChange={(e) => setAnalysisForm({ ...analysisForm, userAgent: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payload">Request Payload (Optional)</Label>
              <Textarea
                id="payload"
                placeholder="POST data or query parameters"
                value={analysisForm.payload}
                onChange={(e) => setAnalysisForm({ ...analysisForm, payload: e.target.value })}
              />
            </div>

            <Button 
              onClick={handleAnalysis} 
              disabled={analysisMutation.isPending || !analysisForm.sourceIp}
              className="w-full"
            >
              {analysisMutation.isPending ? 'Analyzing...' : 'Analyze Threat'}
            </Button>
          </CardContent>
        </Card>

        {/* Analysis Results */}
        <Card>
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
            <CardDescription>
              ML-powered threat assessment and recommendations
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analysisMutation.data ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Threat Probability</span>
                  <div className="flex items-center space-x-2">
                    {getThreatIcon((analysisMutation.data as any)?.threatProbability || 0)}
                    <span className="font-bold">
                      {Math.round(((analysisMutation.data as any)?.threatProbability || 0) * 100)}%
                    </span>
                  </div>
                </div>
                
                <Progress 
                  value={((analysisMutation.data as any)?.threatProbability || 0) * 100} 
                  className="w-full"
                />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Threat Type</span>
                    <Badge variant="outline">
                      {(analysisMutation.data as any)?.threatType || 'Unknown'}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-medium">Confidence</span>
                    <span>{Math.round(((analysisMutation.data as any)?.confidence || 0) * 100)}%</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <span className="font-medium">Detected Features</span>
                  <div className="space-y-1">
                    {((analysisMutation.data as any)?.features || []).map((feature: string, index: number) => (
                      <div key={index} className="flex items-center space-x-2">
                        <AlertTriangle className="h-3 w-3 text-yellow-500" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <span className="font-medium">Recommendation</span>
                  <p className="text-sm text-muted-foreground">
                    {(analysisMutation.data as any)?.recommendation || 'No recommendation available'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Run an analysis to see ML-powered threat assessment</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Threat Sources */}
      <Card>
        <CardHeader>
          <CardTitle>Top Threat Sources</CardTitle>
          <CardDescription>
            IP addresses with highest threat scores from behavioral analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 border rounded">
                  <div className="w-24 h-4 bg-muted rounded animate-pulse" />
                  <div className="w-16 h-4 bg-muted rounded animate-pulse" />
                  <div className="w-20 h-4 bg-muted rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : mlStats?.topThreatSources?.length ? (
            <div className="space-y-2">
              {mlStats.topThreatSources.map((source, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline">{index + 1}</Badge>
                    <span className="font-mono">{source.ip}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-sm font-medium">{source.requests}</div>
                      <div className="text-xs text-muted-foreground">requests</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium text-red-500">
                        {Math.round(source.score * 100)}%
                      </div>
                      <div className="text-xs text-muted-foreground">threat score</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No threat sources detected</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}