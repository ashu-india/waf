import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from "recharts";

const trafficData = [
  { time: "00:00", cleanTraffic: 1200, blockedRequests: 45 },
  { time: "04:00", cleanTraffic: 800, blockedRequests: 32 },
  { time: "08:00", cleanTraffic: 1800, blockedRequests: 78 },
  { time: "12:00", cleanTraffic: 3200, blockedRequests: 156 },
  { time: "16:00", cleanTraffic: 2800, blockedRequests: 124 },
  { time: "20:00", cleanTraffic: 2400, blockedRequests: 89 },
  { time: "24:00", cleanTraffic: 1600, blockedRequests: 67 },
];

export default function TrafficChart() {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold text-foreground">Traffic Analysis</CardTitle>
          <div className="flex space-x-2">
            <Button variant="default" size="sm">24H</Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">7D</Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">30D</Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trafficData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="time" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="cleanTraffic"
                stroke="hsl(var(--success))"
                strokeWidth={2}
                name="Clean Traffic"
                dot={{ fill: "hsl(var(--success))", strokeWidth: 0, r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="blockedRequests"
                stroke="hsl(var(--danger))"
                strokeWidth={2}
                name="Blocked Requests"
                dot={{ fill: "hsl(var(--danger))", strokeWidth: 0, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center space-x-6 mt-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <p className="text-xs text-muted-foreground">Clean Traffic</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <p className="text-xs text-muted-foreground">Blocked Requests</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
