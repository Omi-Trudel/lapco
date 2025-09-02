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
  Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
    active: window.location.pathname === "/",
  },
  {
    title: "Mandate",
    icon: FileText,
    href: "/mandates",
    active: window.location.pathname.startsWith("/mandates"),
  },
  {
    title: "Neuer RfP",
    icon: FileText,
    href: "/rfp",
    active: window.location.pathname === "/rfp",
  },
  {
    title: "RfPs",
    icon: Send,
    href: "/rfps",
    active: window.location.pathname === "/rfps",
  },
  {
    title: "Anbieter",
    icon: Building2,
    href: "/providers",
    active: window.location.pathname === "/providers",
  },
  {
    title: "Auktionen",
    icon: TrendingUp,
    href: "/auctions",
    active: window.location.pathname === "/auctions",
  },
  {
    title: "Vorlagen",
    icon: Layers,
    href: "/vorlagen",
    active: window.location.pathname === "/vorlagen",
  },
  {
    title: "Angebotsvergleich",
    icon: TrendingUp,
    href: "/proposals",
    active: window.location.pathname === "/proposals",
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
    active: window.location.pathname === "/admin",
  },
  {
    title: "External Dashboard",
    icon: Users,
    href: "/external/dashboard",
    active: window.location.pathname === "/external/dashboard",
  },
  {
    title: "External RFP Board",
    icon: FileText,
    href: "/external/rfp/demo/board",
    active: window.location.pathname.startsWith("/external/rfp"),
  },
  {
    title: "Einstellungen",
    icon: Settings,
    href: "/settings",
  },
];

export function Sidebar() {
  return (
    <div className="flex h-full w-64 flex-col bg-gradient-subtle border-r">
      <div className="flex-1 overflow-auto py-6">
        <nav className="grid items-start px-4 text-sm font-medium">
          {navigationItems.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 rounded-lg px-3 py-2 text-left transition-all hover:bg-primary-soft",
                  item.active && "bg-primary-soft text-primary font-semibold"
                )}
                onClick={() => window.location.href = item.href}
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