import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Lightbulb, Settings, Wand2, ExternalLink, Info, AlertTriangle, Shield } from "lucide-react";
import type { AiRecommendation, ThreatIntelligence } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AiRecommendations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recommendations, isLoading: loadingRecs } = useQuery<AiRecommendation[]>({
    queryKey: ["/api/ai-recommendations"],
  });

  const { data: threatIntel, isLoading: loadingIntel } = useQuery<ThreatIntelligence[]>({
    queryKey: ["/api/threat-intelligence"],
    queryFn: async () => {
      const response = await fetch("/api/threat-intelligence?limit=5");
      return response.json();
    },
  });

  const implementMutation = useMutation({
    mutationFn: (id: string) => 
      fetch(`/api/ai-recommendations/${id}/implement`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-recommendations"] });
      toast({
        title: "Recommendation Implemented",
        description: "The AI recommendation has been successfully implemented.",
      });
    },
    onError: () => {
      toast({
        title: "Implementation Failed",
        description: "Failed to implement the recommendation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getPriorityColor = (priority: string | undefined) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'bg-red-500/20 text-red-400';
      case 'medium': return 'bg-amber-500/20 text-amber-400';
      case 'low': return 'bg-blue-500/20 text-blue-400';
      default: return 'bg-blue-500/20 text-blue-400';
    }
  };

  const getThreatIcon = (threatType: string | undefined) => {
    switch (threatType?.toLowerCase()) {
      case 'vulnerability': return AlertTriangle;
      case 'malware': return Shield;
      case 'botnet': return Shield;
      default: return Info;
    }
  };

  if (loadingRecs && loadingIntel) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>AI Security Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-muted rounded-lg" />
            <div className="h-32 bg-muted rounded-lg" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Brain className="text-white h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl font-semibold text-foreground">AI Security Recommendations</CardTitle>
              <p className="text-muted-foreground text-sm">Machine learning powered threat analysis</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
            <Wand2 className="mr-2 h-4 w-4" />
            Refresh Analysis
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            {recommendations?.length ? recommendations.slice(0, 2).map((rec) => (
              <div key={rec.id} className="flex items-start space-x-4 p-4 bg-muted/50 rounded-lg">
                <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <Lightbulb className="text-blue-400 h-4 w-4" />
                </div>
                <div className="flex-1">
                  <h4 className="text-foreground font-medium mb-2">{rec.title}</h4>
                  <p className="text-muted-foreground text-sm mb-3">{rec.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className={getPriorityColor(rec.priority)}>
                      {rec.priority} Priority
                    </Badge>
                    <Button 
                      size="sm"
                      variant="ghost"
                      className="text-blue-400 hover:text-blue-300"
                      onClick={() => implementMutation.mutate(rec.id)}
                      disabled={implementMutation.isPending}
                    >
                      {rec.actionType === 'implement' ? 'Implement' : 'Review'}
                    </Button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No active recommendations</p>
              </div>
            )}
          </div>

          <div className="bg-muted/30 rounded-lg p-4">
            <h4 className="text-foreground font-medium mb-4">Threat Intelligence Feed</h4>
            <div className="space-y-3">
              {threatIntel?.length ? threatIntel.map((intel) => {
                const ThreatIcon = getThreatIcon(intel.threatType);
                return (
                  <div key={intel.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 ${
                        intel.severity === 'high' ? 'bg-red-500/20' :
                        intel.severity === 'medium' ? 'bg-amber-500/20' : 'bg-blue-500/20'
                      } rounded-lg flex items-center justify-center`}>
                        <ThreatIcon className={`${
                          intel.severity === 'high' ? 'text-red-400' :
                          intel.severity === 'medium' ? 'text-amber-400' : 'text-blue-400'
                        } h-3 w-3`} />
                      </div>
                      <div>
                        <p className="text-foreground text-sm">{intel.source}</p>
                        <p className="text-muted-foreground text-xs">{intel.description}</p>
                      </div>
                    </div>
                    <span className={`text-xs ${
                      intel.severity === 'high' ? 'text-red-400' :
                      intel.severity === 'medium' ? 'text-amber-400' : 'text-blue-400'
                    }`}>
                      {intel.timestamp ? new Date(intel.timestamp).toLocaleTimeString() : 'Recent'}
                    </span>
                  </div>
                );
              }) : (
                <p className="text-muted-foreground text-sm">No recent intelligence updates</p>
              )}
            </div>
            <Button 
              variant="ghost" 
              className="w-full mt-4 text-blue-400 hover:text-blue-300"
              size="sm"
            >
              View All Intelligence <ExternalLink className="ml-2 h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
