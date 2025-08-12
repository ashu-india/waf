import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Shield, Settings, Trash2, Edit, Play, Pause } from "lucide-react";
import type { SecurityRule } from "@shared/schema";

export default function SecurityRules() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: rules, isLoading } = useQuery<SecurityRule[]>({
    queryKey: ["/api/security-rules"],
  });

  const filteredRules = rules?.filter(rule =>
    rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rule.ruleType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (rule.description && rule.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getRuleTypeBadge = (ruleType: string) => {
    const colors = {
      ip_filter: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      rate_limit: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      sql_injection: "bg-red-500/20 text-red-400 border-red-500/30",
      xss: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      file_inclusion: "bg-green-500/20 text-green-400 border-green-500/30",
      csrf: "bg-pink-500/20 text-pink-400 border-pink-500/30",
    };
    
    return (
      <Badge className={colors[ruleType as keyof typeof colors] || colors.ip_filter}>
        {ruleType.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getActionBadge = (action: string) => {
    const colors = {
      block: "bg-red-500/20 text-red-400 border-red-500/30",
      allow: "bg-green-500/20 text-green-400 border-green-500/30",
      log: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    };
    
    return (
      <Badge className={colors[action as keyof typeof colors] || colors.log}>
        {action.toUpperCase()}
      </Badge>
    );
  };

  const getPriorityColor = (priority: number) => {
    if (priority <= 50) return "text-red-400";
    if (priority <= 100) return "text-amber-400";
    return "text-green-400";
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Security Rules</h1>
          <p className="text-muted-foreground">Configure WAF protection rules and policies</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          Add Rule
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-emerald-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">{rules?.length || 0}</p>
                <p className="text-muted-foreground text-sm">Total Rules</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Play className="h-8 w-8 text-green-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {rules?.filter(r => r.isActive).length || 0}
                </p>
                <p className="text-muted-foreground text-sm">Active Rules</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Pause className="h-8 w-8 text-amber-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {rules?.filter(r => !r.isActive).length || 0}
                </p>
                <p className="text-muted-foreground text-sm">Disabled Rules</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Settings className="h-8 w-8 text-blue-400" />
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {rules?.filter(r => r.priority <= 50).length || 0}
                </p>
                <p className="text-muted-foreground text-sm">High Priority</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground">Security Rules</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search rules..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64 bg-muted border-border"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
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
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRules?.length ? filteredRules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell className="font-medium text-foreground">{rule.name}</TableCell>
                    <TableCell>{getRuleTypeBadge(rule.ruleType)}</TableCell>
                    <TableCell>{getActionBadge(rule.action)}</TableCell>
                    <TableCell>
                      <span className={getPriorityColor(rule.priority)}>
                        {rule.priority}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={rule.isActive ? "default" : "secondary"}>
                        {rule.isActive ? "Active" : "Disabled"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-xs truncate">
                      {rule.description || "No description"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button variant="ghost" size="sm">
                          {rule.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="text-muted-foreground">
                        {searchTerm ? "No rules match your search" : "No security rules configured"}
                      </div>
                      {!searchTerm && (
                        <Button variant="outline" className="mt-2">
                          Create your first rule
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
