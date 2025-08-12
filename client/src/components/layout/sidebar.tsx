import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Shield, 
  BarChart3, 
  Globe, 
  Settings, 
  Ban, 
  AlertTriangle, 
  FileText, 
  ClipboardCheck, 
  Download,
  LogOut,
  Brain,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const navigationItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: BarChart3,
  },
  {
    title: "Protection",
    items: [
      {
        title: "Websites",
        href: "/websites",
        icon: Globe,
        badge: "12",
      },
      {
        title: "Security Rules",
        href: "/security-rules", 
        icon: Settings,
      },
      {
        title: "IP Management",
        href: "/ip-management",
        icon: Ban,
      },
    ],
  },
  {
    title: "Analytics",
    items: [
      {
        title: "Traffic Analysis",
        href: "/traffic-analysis",
        icon: BarChart3,
      },
      {
        title: "Threat Intelligence",
        href: "/threat-intelligence",
        icon: AlertTriangle,
        badge: "24",
        badgeVariant: "destructive" as const,
      },
      {
        title: "ML Threat Detection",
        href: "/advanced-threat-detection",
        icon: Brain,
        badge: "NEW",
        badgeVariant: "secondary" as const,
      },
      {
        title: "Security Logs",
        href: "/security-logs",
        icon: FileText,
      },
    ],
  },
  {
    title: "Compliance",
    items: [
      {
        title: "Compliance Hub",
        href: "/compliance",
        icon: ClipboardCheck,
      },
      {
        title: "Automation Engine",
        href: "/compliance-automation",
        icon: Zap,
        badge: "PRO",
        badgeVariant: "default" as const,
      },
      {
        title: "Reports",
        href: "/reports",
        icon: Download,
      },
    ],
  },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Logo and Brand */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 waf-gradient rounded-xl flex items-center justify-center">
            <Shield className="text-white h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-sidebar-foreground">SecureGuard</h1>
            <p className="text-xs text-muted-foreground">WAF Dashboard</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((section, index) => (
          <div key={index} className="space-y-1">
            {section.href ? (
              <Link href={section.href}>
                <Button
                  variant={location === section.href ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start",
                    location === section.href && "bg-primary text-primary-foreground"
                  )}
                >
                  <section.icon className="mr-3 h-4 w-4" />
                  {section.title}
                </Button>
              </Link>
            ) : (
              <>
                <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {section.title}
                </div>
                {section.items?.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={location === item.href ? "default" : "ghost"}
                      className={cn(
                        "w-full justify-start",
                        location === item.href && "bg-primary text-primary-foreground"
                      )}
                    >
                      <item.icon className="mr-3 h-4 w-4" />
                      {item.title}
                      {item.badge && (
                        <Badge 
                          variant={'badgeVariant' in item ? item.badgeVariant : "secondary"} 
                          className="ml-auto"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                ))}
              </>
            )}
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 success-gradient rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-sm">JD</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">John Doe</p>
            <p className="text-xs text-muted-foreground">Security Admin</p>
          </div>
          <Button variant="ghost" size="sm">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
