import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Globe, Plus } from "lucide-react";
import type { Website } from "@shared/schema";
import AddWebsiteModal from "@/components/modals/add-website-modal";

export default function ProtectedSites() {
  const [showAddModal, setShowAddModal] = useState(false);
  
  const { data: websites, isLoading } = useQuery<Website[]>({
    queryKey: ["/api/websites"],
  });

  if (isLoading) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Protected Websites</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-muted rounded-lg" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'online': return 'status-online';
      case 'warning': return 'status-warning';
      case 'offline': return 'status-offline';
      default: return 'status-online';
    }
  };

  return (
    <>
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-foreground">Protected Websites</CardTitle>
            <Button 
              onClick={() => setShowAddModal(true)}
              size="sm" 
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="mr-1 h-4 w-4" />
              Add
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {websites?.length ? websites.slice(0, 5).map((site) => (
              <div key={site.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                    <Globe className="text-emerald-400 h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-foreground font-medium">{site.domain}</p>
                    <p className="text-muted-foreground text-sm">
                      {site.requestsToday.toLocaleString()} requests today
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${
                      site.status === 'online' ? 'bg-emerald-400' :
                      site.status === 'warning' ? 'bg-amber-400' : 'bg-red-400'
                    }`} />
                    <span className={`text-sm capitalize ${getStatusColor(site.status)}`}>
                      {site.status}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm">{site.uptime} uptime</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No websites configured</p>
                <Button 
                  onClick={() => setShowAddModal(true)}
                  variant="outline" 
                  className="mt-2"
                >
                  Add your first website
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <AddWebsiteModal open={showAddModal} onOpenChange={setShowAddModal} />
    </>
  );
}
