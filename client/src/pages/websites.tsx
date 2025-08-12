import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Globe, Settings, Trash2, Edit } from "lucide-react";
import type { Website } from "@shared/schema";
import AddWebsiteModal from "@/components/modals/add-website-modal";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Websites() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: websites, isLoading } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/websites/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/websites"] });
      toast({
        title: "Website Deleted",
        description: "The website has been removed from protection.",
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete the website. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredWebsites = websites?.filter(site =>
    site.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
    site.originServer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'online':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Online</Badge>;
      case 'warning':
        return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">Warning</Badge>;
      case 'offline':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Offline</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getSecurityProfileBadge = (profile: string) => {
    const colors = {
      standard: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      ecommerce: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      api: "bg-green-500/20 text-green-400 border-green-500/30",
      high: "bg-red-500/20 text-red-400 border-red-500/30",
    };
    
    return (
      <Badge className={colors[profile as keyof typeof colors] || colors.standard}>
        {profile}
      </Badge>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Protected Websites</h1>
          <p className="text-muted-foreground">Manage websites under WAF protection</p>
        </div>
        <Button onClick={() => setShowAddModal(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          Add Website
        </Button>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground">Websites Overview</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search websites..."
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
                  <TableHead>Domain</TableHead>
                  <TableHead>Origin Server</TableHead>
                  <TableHead>Security Profile</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Requests Today</TableHead>
                  <TableHead>Uptime</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWebsites?.length ? filteredWebsites.map((website) => (
                  <TableRow key={website.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{website.domain}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{website.originServer}</TableCell>
                    <TableCell>{getSecurityProfileBadge(website.securityProfile)}</TableCell>
                    <TableCell>{getStatusBadge(website.status)}</TableCell>
                    <TableCell className="text-foreground">
                      {website.requestsToday.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-foreground">{website.uptime}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button variant="ghost" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => deleteMutation.mutate(website.id)}
                          disabled={deleteMutation.isPending}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="text-muted-foreground">
                        {searchTerm ? "No websites match your search" : "No websites configured"}
                      </div>
                      {!searchTerm && (
                        <Button 
                          onClick={() => setShowAddModal(true)}
                          variant="outline" 
                          className="mt-2"
                        >
                          Add your first website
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

      <AddWebsiteModal open={showAddModal} onOpenChange={setShowAddModal} />
    </div>
  );
}
