import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Websites from "@/pages/websites";
import SecurityRules from "@/pages/security-rules";
import ThreatIntelligence from "@/pages/threat-intelligence";
import Compliance from "@/pages/compliance";
import AdvancedThreatDetection from "@/pages/advanced-threat-detection";
import ComplianceAutomation from "@/pages/compliance-automation";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";


function Router() {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-auto">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/websites" component={Websites} />
            <Route path="/security-rules" component={SecurityRules} />
            <Route path="/threat-intelligence" component={ThreatIntelligence} />
            <Route path="/compliance" component={Compliance} />
            <Route path="/advanced-threat-detection" component={AdvancedThreatDetection} />
            <Route path="/compliance-automation" component={ComplianceAutomation} />
             
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
