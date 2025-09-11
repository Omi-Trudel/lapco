import { 
  LayoutDashboard, 
  FileText, 
  Building2, 
  TrendingUp, 
  Receipt, 
  Users, 
  BarChart3,
  Settings,
  Shield,
  Layers,
  Send,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLocation, useNavigate } from "react-router-dom";
import { useMandatesQuery } from "@/hooks/queries/useMandatesQuery";

const navigationItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    title: "Mandate",
    icon: FileText,
    href: "/mandates",
  },
  {
    title: "Neuer RfP",
    icon: FileText,
    href: "/rfp",
  },
  {
    title: "RfPs",
    icon: Send,
    href: "/rfps",
  },
  {
    title: "Anbieter",
    icon: Building2,
    href: "/providers",
  },
  {
    title: "Auktionen",
    icon: TrendingUp,
    href: "/auctions",
  },
  {
    title: "Vorlagen",
    icon: Layers,
    href: "/vorlagen",
  },
  {
    title: "Angebotsvergleich",
    icon: TrendingUp,
    href: "/proposals",
  },
  {
    title: "Budgetkontrolle",
    icon: Receipt,
    href: "/budget",
  },
  {
    title: "Honorar-Review",
    icon: Users,
    href: "/fee-review",
  },
  {
    title: "Analytics",
    icon: BarChart3,
    href: "/analytics",
  },
  {
    title: "Admin Panel",
    icon: Shield,
    href: "/admin",
  },
  {
    title: "External Dashboard",
    icon: ExternalLink,
    href: "/external/dashboard",
  },
  {
    title: "Einstellungen",
    icon: Settings,
    href: "/settings",
  },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { prefetchMandates } = useMandatesQuery();
  
  const isActive = (href: string) => {
    if (href === "/") {
      return location.pathname === "/";
    }
    return location.pathname === href || location.pathname.startsWith(href + "/");
  };

  const handleMandateHover = () => {
    prefetchMandates();
  };

  return (
    <div className="flex h-full w-64 flex-col bg-gradient-subtle border-r">
      <div className="flex-1 overflow-auto py-6">
        <nav className="grid items-start px-4 text-sm font-medium space-y-1">
          {navigationItems.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 rounded-lg px-3 py-2 text-left transition-all hover:bg-primary-soft",
                isActive(item.href) && "bg-primary-soft text-primary font-semibold"
              )}
              onClick={() => navigate(item.href)}
              onMouseEnter={item.href === "/mandates" ? handleMandateHover : undefined}
            >
              <item.icon className="h-4 w-4" />
              {item.title}
            </Button>
          ))}
        </nav>
      </div>
    </div>
  );
}