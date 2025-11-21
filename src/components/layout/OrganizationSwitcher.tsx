import { Building2, Check, ChevronDown, Users, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useOrganizationContext } from "@/providers/OrganizationProvider";
import { useProviderContext } from "@/providers/ProviderContextProvider";

export function OrganizationSwitcher() {
  const { organizations, activeOrg, setActiveOrganization, loading: orgLoading } = useOrganizationContext();
  const { 
    anbieterOrganizations, 
    activeAnbieterId, 
    setActiveAnbieterOrganization,
    setActiveInhouseOrganization,
    activeContextType,
    isProvider, 
    loading: providerLoading 
  } = useProviderContext();

  const loading = orgLoading || providerLoading;

  // Always show if user has at least one organization
  if (loading) {
    return (
      <Button variant="ghost" className="flex items-center space-x-2 px-3" disabled>
        <Building2 className="h-4 w-4 animate-pulse" />
        <span className="text-sm">Loading...</span>
      </Button>
    );
  }

  // Show message if no organizations found
  if (organizations.length === 0 && anbieterOrganizations.length === 0) {
    return (
      <Button variant="ghost" className="flex items-center space-x-2 px-3" disabled>
        <Building2 className="h-4 w-4" />
        <span className="text-sm text-muted-foreground">No Organization</span>
      </Button>
    );
  }

  const activeAnbieter = anbieterOrganizations.find(org => org.id === activeAnbieterId);
  const showingAnbieterContext = activeContextType === 'anbieter' && isProvider && activeAnbieter;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center space-x-2 px-3">
          {showingAnbieterContext ? (
            <Scale className="h-4 w-4" />
          ) : (
            <Building2 className="h-4 w-4" />
          )}
          <span className="max-w-32 truncate text-sm">
            {showingAnbieterContext 
              ? activeAnbieter?.name 
              : activeOrg?.org_name || "Keine Organisation"}
          </span>
          <ChevronDown className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        {/* In-house Organizations */}
        {organizations.length > 0 && (
          <>
            <DropdownMenuLabel className="flex items-center">
              <Users className="h-4 w-4 mr-2" />
              In-house Organizations
            </DropdownMenuLabel>
            {organizations.map((org) => (
              <DropdownMenuItem
                key={org.org_id}
                onClick={() => {
                  setActiveInhouseOrganization(org.org_id);
                  setActiveOrganization(org.org_id);
                }}
                className="flex items-center justify-between cursor-pointer"
              >
                <div className="flex flex-col">
                  <span className="font-medium">{org.org_name}</span>
                  <span className="text-xs text-muted-foreground capitalize">
                    {org.user_role}
                  </span>
                </div>
                {activeOrg?.org_id === org.org_id && activeContextType === 'inhouse' && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </DropdownMenuItem>
            ))}
          </>
        )}

        {/* Provider/Anbieter Organizations */}
        {isProvider && anbieterOrganizations.length > 0 && (
          <>
            {organizations.length > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="flex items-center">
              <Scale className="h-4 w-4 mr-2" />
              External Counsel
            </DropdownMenuLabel>
            {anbieterOrganizations.map((anbieter) => (
              <DropdownMenuItem
                key={anbieter.id}
                onClick={() => setActiveAnbieterOrganization(anbieter.id)}
                className="flex items-center justify-between cursor-pointer"
              >
                <div className="flex flex-col">
                  <span className="font-medium">{anbieter.name}</span>
                  <span className="text-xs text-muted-foreground">
                    External Counsel
                  </span>
                </div>
                {activeAnbieterId === anbieter.id && activeContextType === 'anbieter' && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}