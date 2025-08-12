import { useState } from "react";
import { Search, Bell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import AddWebsiteModal from "@/components/modals/add-website-modal";

export default function TopBar() {
  const [showAddWebsiteModal, setShowAddWebsiteModal] = useState(false);

  return (
    <>
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Security Dashboard</h2>
            <p className="text-sm text-muted-foreground">Real-time WAF monitoring and threat intelligence</p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search logs, IPs, rules..."
                className="pl-10 w-64 bg-muted"
              />
            </div>

            {/* Notifications */}
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-5 w-5" />
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
              >
                3
              </Badge>
            </Button>

            {/* Quick Actions */}
            <Button 
              onClick={() => setShowAddWebsiteModal(true)}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Website
            </Button>
          </div>
        </div>
      </header>

      <AddWebsiteModal 
        open={showAddWebsiteModal} 
        onOpenChange={setShowAddWebsiteModal} 
      />
    </>
  );
}
