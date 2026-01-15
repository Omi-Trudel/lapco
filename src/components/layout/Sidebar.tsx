import { useState, useEffect } from "react";
import { 
  Home,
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
  ExternalLink,
  MessageCircle,
  Scale,
  FileCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { isRouteVisible, CategoryKey } from "@/utils/navigationCategories";

const navigationItems = [
  {
    title: "Home",
    icon: Home,
    href: "/home",
  },
  {
    title: "Demo",
    icon: Home,
    href: "/demo",
  },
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
    title: "Anbieter",
    icon: Building2,
    href: "/providers",
  },
  {
    title: "Kanzleiprofile",
    icon: Scale,
    href: "/kanzleiprofile",
  },
  {
    title: "Rate Cards",
    icon: Receipt,
    href: "/rate-cards",
  },
  {
    title: "Auktionen",
    icon: TrendingUp,
    href: "/auctions",
  },
  {
    title: "Angebotsvergleich",
    icon: TrendingUp,
    href: "/proposals",
  },
  {
    title: "Messages",
    icon: MessageCircle,
    href: "/messages",
  },
  {
    title: "KYC Portal",
    icon: Building2,
    href: "/kyc-portal",
  },
  {
    title: "Invoices",
    icon: FileCheck,
    href: "/invoices",
  },
  {
    title: "Budget",
    icon: BarChart3,
    href: "/budget",
  },
  {
    title: "Admin Panel",
    icon: Shield,
    href: "/admin",
  },
  {
    title: "Law Firm Dashboard",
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
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');

  useEffect(() => {
    // Read active category from localStorage
    const stored = localStorage.getItem('active_legal_category') as CategoryKey;
    if (stored) {
      setActiveCategory(stored);
    }

    // Listen for storage changes (when category is selected on Home page)
    const handleStorageChange = () => {
      const updated = localStorage.getItem('active_legal_category') as CategoryKey;
      if (updated) {
        setActiveCategory(updated);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleNavClick = (href: string) => {
    // Reset to 'all' when clicking Home
    if (href === '/home') {
      localStorage.setItem('active_legal_category', 'all');
      setActiveCategory('all');
    }
    navigate(href);
  };
  
  const isActive = (href: string) => {
    if (href === "/") {
      return location.pathname === "/";
    }
    if (href === "/home") {
      return location.pathname === "/home";
    }
    return location.pathname === href || location.pathname.startsWith(href + "/");
  };

  // Filter navigation items based on active category
  // Split into always-visible and filterable items
  const alwaysVisibleItems = navigationItems.filter(
    item => item.href === "/home" || item.href === "/" || item.href === "/demo"
  );
  
  const filterableItems = navigationItems.filter(
    item => item.href !== "/home" && item.href !== "/" && item.href !== "/demo"
  );
  
  // When on HOME or DEMO page, only show Home, Demo and Dashboard
  let visibleItems: typeof navigationItems;
  if (location.pathname === '/home' || location.pathname === '/demo') {
    visibleItems = alwaysVisibleItems;
  } else {
    // Filter the filterable items based on active category
    const filteredItems = filterableItems.filter(item => 
      isRouteVisible(item.href, activeCategory)
    );
    // Combine: always-visible first, then filtered items
    visibleItems = [...alwaysVisibleItems, ...filteredItems];
  }

  return (
    <div className="flex h-full w-64 flex-col bg-gradient-subtle border-r">
      <div className="flex-1 overflow-auto py-6">
        <nav className="grid items-start px-4 text-sm font-medium space-y-1">
          {visibleItems.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 rounded-lg px-3 py-2 text-left transition-all hover:bg-primary-soft",
                isActive(item.href) && "bg-primary-soft text-primary font-semibold"
              )}
              onClick={() => handleNavClick(item.href)}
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