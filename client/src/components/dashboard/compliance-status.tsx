import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Shield, CreditCard, UserCheck, Building, Download } from "lucide-react";
import type { ComplianceStandard } from "@shared/schema";

const complianceIcons = {
  "GDPR": Shield,
  "PCI-DSS": CreditCard,
  "HIPAA": UserCheck,
  "SOC2": Building,
};

export default function ComplianceStatus() {
  const { data: standards, isLoading } = useQuery<ComplianceStandard[]>({
    queryKey: ["/api/compliance"],
  });

  if (isLoading) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Compliance Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-24 bg-muted rounded-lg" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'compliance-compliant';
      case 'review_needed': return 'compliance-review';
      case 'non_compliant': return 'compliance-non-compliant';
      default: return 'compliance-compliant';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 90) return 'bg-emerald-400';
    if (progress >= 70) return 'bg-amber-400';
    return 'bg-red-400';
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold text-foreground">Compliance Dashboard</CardTitle>
          <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300">
            <Download className="mr-2 h-4 w-4" />
            Generate Report
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {standards?.map((standard) => {
            const IconComponent = complianceIcons[standard.name as keyof typeof complianceIcons] || Shield;
            const statusColor = getStatusColor(standard.status);
            const progressColor = getProgressColor(standard.progress);
            
            return (
              <div key={standard.id} className="bg-muted/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                      <IconComponent className="text-emerald-400 h-4 w-4" />
                    </div>
                    <span className="text-foreground font-medium">{standard.name}</span>
                  </div>
                  <span className={`text-sm font-medium capitalize ${statusColor}`}>
                    {standard.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="mb-2">
                  <Progress 
                    value={standard.progress} 
                    className="h-2"
                  />
                </div>
                <p className="text-muted-foreground text-xs">
                  {standard.description}: {standard.progress}%
                </p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
