import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card } from "@/components/ui/card";
import { NAVIGATION_CATEGORIES, CategoryKey } from "@/utils/navigationCategories";
import { ArrowRight, Search, ShoppingCart, BarChart, TrendingUp, Users, Shield, Grid, ExternalLink } from "lucide-react";

const CATEGORY_ICONS = {
  sourcing: Search,
  procurement: ShoppingCart,
  performance: BarChart,
  supplier_dev: TrendingUp,
  collaboration: Users,
  administration: Shield,
  all: Grid
};

// Route path to display name mapping
const ROUTE_TITLES: Record<string, string> = {
  '/providers': 'Anbieter',
  '/kanzleiprofile': 'Kanzleiprofile',
  '/rate-cards': 'Rate Cards',
  '/budget': 'Budget',
  '/mandates': 'Mandate',
  '/rfp': 'Neuer RfP',
  '/rfps': 'RfP Übersicht',
  '/auctions': 'Auktionen',
  '/proposals': 'Angebotsvergleich',
  '/messages': 'Messages',
  '/admin': 'Admin Panel',
  '/kyc-portal': 'KYC Portal',
  '/invoices': 'Rechnungen',
  '/external/dashboard': 'Law Firm Dashboard',
  '/settings': 'Einstellungen',
};

// Sprint 1 features to highlight
const SPRINT_1_ROUTES = [
  '/providers',   // Anbieter
  '/mandates',    // Mandate
  '/rfp',         // Neuer RfP
  '/auctions',    // Auktionen
  '/proposals',   // Angebotsvergleich
  '/admin',       // Admin Panel (Vorlagen in Procurement)
];

// Special route overrides for procurement category
const PROCUREMENT_ROUTE_OVERRIDES: Record<string, { title: string; path: string }> = {
  '/admin': { title: 'Vorlagen', path: '/admin?tab=templates' }
};

export default function Demo() {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryKey: CategoryKey) => {
    localStorage.setItem('active_legal_category', categoryKey);
    const category = NAVIGATION_CATEGORIES[categoryKey];
    navigate(category.primaryRoute);
    window.dispatchEvent(new Event('storage'));
  };

  const handleRouteClick = (e: React.MouseEvent, route: string) => {
    e.stopPropagation(); // Prevent card click
    navigate(route);
  };

  const processCategories: CategoryKey[] = ['sourcing', 'procurement', 'performance', 'supplier_dev', 'collaboration'];
  const utilityCategories: CategoryKey[] = ['administration', 'all'];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 overflow-auto p-8 bg-gradient-to-br from-background to-secondary/10">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Hero Section */}
            <div className="text-center space-y-4 mb-12">
              <h1 className="text-4xl font-bold text-foreground">Transforming Fees into Value</h1>
              <p className="text-lg text-muted-foreground">
                Navigate the complete lifecycle of engaging with external counsel
              </p>
            </div>

            {/* Process Flow - Row 1 */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide px-2">
                Process Flow
              </h2>
              <div className="flex gap-4 pb-2">
                {processCategories.map((key, index) => {
                  const category = NAVIGATION_CATEGORIES[key];
                  const Icon = CATEGORY_ICONS[key];
                  const isLast = index === processCategories.length - 1;
                  return (
                    <div key={key} className="flex items-start gap-4 flex-1">
                      <Card
                        className="p-6 cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] border-2 hover:border-primary flex-1 bg-card"
                        onClick={() => handleCategoryClick(key)}
                      >
                        <div className="flex flex-col space-y-3">
                          <div className="flex items-center gap-3">
                            <Icon className="h-6 w-6 text-primary" />
                            <h3 className="font-semibold text-lg text-card-foreground">{category.title}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">{category.subtitle}</p>
                          
                          {/* Feature Links */}
                          {category.routes.length > 0 && (
                            <div className="pt-3 border-t border-border mt-2">
                              <ul className="space-y-1.5">
                                {category.routes.map((route) => {
                                  const override = key === 'procurement' ? PROCUREMENT_ROUTE_OVERRIDES[route] : undefined;
                                  return (
                                  <li key={route}>
                                    <button
                                      onClick={(e) => handleRouteClick(e, override?.path || route)}
                                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors w-full text-left group"
                                    >
                                      <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                      <span className={`hover:underline ${SPRINT_1_ROUTES.includes(route) ? 'font-bold text-foreground' : ''}`}>{override?.title || ROUTE_TITLES[route] || route}</span>
                                    </button>
                                  </li>
                                  );
                                })}
                              </ul>
                            </div>
                          )}
                        </div>
                      </Card>
                      {!isLast && <ArrowRight className="h-8 w-8 text-muted-foreground/50 flex-shrink-0 mt-12" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Utility Functions - Row 2 */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide px-2">
                System Functions
              </h2>
              <div className="flex gap-4 flex-wrap">
                {utilityCategories.map(key => {
                  const category = NAVIGATION_CATEGORIES[key];
                  const Icon = CATEGORY_ICONS[key];
                  return (
                    <Card
                      key={key}
                      className="p-6 cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] border-2 hover:border-primary min-w-[220px] bg-card"
                      onClick={() => handleCategoryClick(key)}
                    >
                      <div className="flex flex-col space-y-3">
                        <div className="flex items-center gap-3">
                          <Icon className="h-6 w-6 text-primary" />
                          <h3 className="font-semibold text-lg text-card-foreground">{category.title}</h3>
                        </div>
                        {category.subtitle && <p className="text-sm text-muted-foreground">{category.subtitle}</p>}
                        
                        {/* Feature Links */}
                        {category.routes.filter(r => r !== '/settings').length > 0 && (
                          <div className="pt-3 border-t border-border mt-2">
                            <ul className="space-y-1.5">
                              {category.routes.filter(r => r !== '/settings').map((route) => (
                                <li key={route}>
                                  <button
                                    onClick={(e) => handleRouteClick(e, route)}
                                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors w-full text-left group"
                                  >
                                    <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <span className={`hover:underline ${SPRINT_1_ROUTES.includes(route) ? 'font-bold text-foreground' : ''}`}>{ROUTE_TITLES[route] || route}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}