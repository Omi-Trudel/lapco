import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card } from "@/components/ui/card";
import { NAVIGATION_CATEGORIES, CategoryKey } from "@/utils/navigationCategories";
import { ArrowRight, Search, ShoppingCart, BarChart, TrendingUp, Users, Shield, Grid } from "lucide-react";

const CATEGORY_ICONS = {
  sourcing: Search,
  procurement: ShoppingCart,
  performance: BarChart,
  supplier_dev: TrendingUp,
  collaboration: Users,
  administration: Shield,
  all: Grid
};

export default function Home() {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryKey: CategoryKey) => {
    // Store in localStorage for sidebar filtering
    localStorage.setItem('active_legal_category', categoryKey);
    
    // Navigate to the primary route for that category
    const category = NAVIGATION_CATEGORIES[categoryKey];
    navigate(category.primaryRoute);
    
    // Force sidebar update by dispatching a custom event
    window.dispatchEvent(new Event('storage'));
  };

  const processCategories: CategoryKey[] = ['sourcing', 'procurement', 'performance', 'supplier_dev', 'collaboration'];
  const utilityCategories: CategoryKey[] = ['administration', 'all'];

  return (
    <div className="flex h-screen w-full">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-8 bg-gradient-to-br from-background to-secondary/10">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Hero Section */}
            <div className="text-center space-y-4 mb-12">
              <h1 className="text-4xl font-bold text-foreground">
                Legal Procurement Platform
              </h1>
              <p className="text-lg text-muted-foreground">
                Navigate the complete lifecycle of engaging with external counsel
              </p>
            </div>

            {/* Process Flow - Row 1 */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide px-2">
                Process Flow
              </h2>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
                {processCategories.map((key, index) => {
                  const category = NAVIGATION_CATEGORIES[key];
                  const Icon = CATEGORY_ICONS[key];
                  const isLast = index === processCategories.length - 1;
                  
                  return (
                    <div key={key} className="flex items-center gap-4 flex-shrink-0">
                      <Card 
                        className="p-6 cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-primary min-w-[220px] bg-card"
                        onClick={() => handleCategoryClick(key)}
                      >
                        <div className="flex flex-col space-y-3">
                          <div className="flex items-center gap-3">
                            <Icon className="h-6 w-6 text-primary" />
                            <h3 className="font-semibold text-lg text-card-foreground">{category.title}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">{category.subtitle}</p>
                        </div>
                      </Card>
                      {!isLast && (
                        <ArrowRight className="h-8 w-8 text-muted-foreground/50 flex-shrink-0" />
                      )}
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
                {utilityCategories.map((key) => {
                  const category = NAVIGATION_CATEGORIES[key];
                  const Icon = CATEGORY_ICONS[key];
                  
                  return (
                    <Card 
                      key={key}
                      className="p-6 cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-primary min-w-[220px] bg-card"
                      onClick={() => handleCategoryClick(key)}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-6 w-6 text-primary" />
                        <h3 className="font-semibold text-lg text-card-foreground">{category.title}</h3>
                      </div>
                      {category.subtitle && (
                        <p className="text-sm text-muted-foreground mt-2">{category.subtitle}</p>
                      )}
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
