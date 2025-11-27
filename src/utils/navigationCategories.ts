export type CategoryKey = 'sourcing' | 'procurement' | 'performance' | 'supplier_dev' | 'collaboration' | 'administration' | 'all';

export interface NavigationCategory {
  key: CategoryKey;
  title: string;
  subtitle: string;
  routes: string[]; // Menu item hrefs that should be visible
  primaryRoute: string; // Where to navigate when button is clicked
}

export const NAVIGATION_CATEGORIES: Record<CategoryKey, NavigationCategory> = {
  sourcing: {
    key: 'sourcing',
    title: 'Sourcing',
    subtitle: 'Who can meet my current and future needs?',
    routes: ['/providers', '/kanzleiprofile', '/rate-cards', '/budget'],
    primaryRoute: '/providers'
  },
  procurement: {
    key: 'procurement',
    title: 'Procurement',
    subtitle: 'Find the right supplier for a matter.',
    routes: ['/mandates', '/rfp', '/rfps', '/auctions', '/proposals', '/messages', '/admin'],
    primaryRoute: '/mandates'
  },
  performance: {
    key: 'performance',
    title: 'Performance Management',
    subtitle: 'Does my service provider meet set KPIs?',
    routes: ['/mandates', '/providers', '/kyc-portal', '/invoices', '/budget'],
    primaryRoute: '/mandates'
  },
  supplier_dev: {
    key: 'supplier_dev',
    title: 'Supplier Development',
    subtitle: 'What other benefits can the service provider offer?',
    routes: ['/providers'],
    primaryRoute: '/providers'
  },
  collaboration: {
    key: 'collaboration',
    title: 'Collaboration',
    subtitle: 'What products/services can we develop together?',
    routes: ['/providers'],
    primaryRoute: '/providers'
  },
  administration: {
    key: 'administration',
    title: 'Administration',
    subtitle: '',
    routes: ['/admin', '/external/dashboard', '/settings'],
    primaryRoute: '/admin'
  },
  all: {
    key: 'all',
    title: 'ALL',
    subtitle: 'Show all menu items',
    routes: [], // Empty means show everything
    primaryRoute: '/'
  }
};

// Helper function to check if a route should be visible
export const isRouteVisible = (route: string, activeCategory: CategoryKey): boolean => {
  // If 'all' is selected, show everything
  if (activeCategory === 'all') return true;
  
  const category = NAVIGATION_CATEGORIES[activeCategory];
  
  // Check if route is in the category's routes list
  return category.routes.includes(route);
};
