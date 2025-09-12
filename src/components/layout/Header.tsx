import { Bell, Search, User, Menu, LogOut, Building2, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { OrganizationSwitcher } from "./OrganizationSwitcher";
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { useProviderContext } from '@/providers/ProviderContextProvider';
import { Link } from 'react-router-dom';

export function Header() {
  const { user, signOut } = useAuth();
  const { activeOrg } = useOrganizationContext();
  const { 
    isProvider, 
    anbieterOrganizations, 
    activeAnbieterId,
    activeContextType
  } = useProviderContext();

  const canManageOrganization = activeOrg && (
    activeOrg.user_role === 'admin' || 
    activeOrg.user_role === 'systemadmin'
  );

  const activeAnbieter = anbieterOrganizations.find(org => org.id === activeAnbieterId);
  const showingAnbieterContext = activeContextType === 'anbieter' && isProvider && activeAnbieter;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-4 w-4" />
          </Button>
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              {isProvider && activeAnbieter ? (
                <Scale className="h-4 w-4 text-white" />
              ) : (
                <span className="text-white font-bold text-sm">LM</span>
              )}
            </div>
            <div className="hidden md:flex flex-col">
              <span className="font-bold text-lg text-legal-gray">e RfP</span>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                {showingAnbieterContext ? (
                  <Scale className="h-4 w-4" />
                ) : (
                  <Building2 className="h-4 w-4" />
                )}
                <span>
                  {showingAnbieterContext 
                    ? `${activeAnbieter?.name} (External Counsel)` 
                    : activeOrg?.org_name || "Keine Organisation"}
                </span>
              </div>
            </div>
          </div>
          {user && <OrganizationSwitcher />}
        </div>

        <div className="flex flex-1 items-center space-x-4 justify-end">
          {user && (
            <div className="w-full max-w-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Suche nach Mandaten, Kanzleien..."
                  className="pl-10 bg-secondary/50"
                />
              </div>
            </div>
          )}
          
          {user && (
            <>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-accent text-xs"></span>
              </Button>
              
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <span>{user.email}</span>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <User className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {canManageOrganization && (
                    <DropdownMenuItem asChild>
                      <Link to="/org-admin" className="flex items-center">
                        <Building2 className="h-4 w-4 mr-2" />
                        Organization Admin
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={signOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Abmelden
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}

          {!user && (
            <Button variant="default" asChild>
              <a href="/auth">Anmelden</a>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}