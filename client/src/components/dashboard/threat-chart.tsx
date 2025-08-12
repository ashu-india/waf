import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { ExternalLink } from "lucide-react";

const threatData = [
  { name: "SQL Injection", value: 35, color: "#EF4444" },
  { name: "XSS", value: 28, color: "#F59E0B" },
  { name: "Rate Limiting", value: 15, color: "#3B82F6" },
  { name: "Malicious IPs", value: 12, color: "#8B5CF6" },
  { name: "File Inclusion", value: 7, color: "#10B981" },
  { name: "Other", value: 3, color: "#6B7280" },
];

export default function ThreatChart() {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold text-foreground">Threat Distribution</CardTitle>
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={threatData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {threatData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--foreground))"
                }}
              />
              <Legend 
                wrapperStyle={{ 
                  fontSize: "12px", 
                  color: "hsl(var(--muted-foreground))" 
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
