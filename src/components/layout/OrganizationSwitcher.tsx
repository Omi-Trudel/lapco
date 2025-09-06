import { Building2, Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";

export function OrganizationSwitcher() {
  const { organizations, activeOrg, setActiveOrganization, loading } = useOrganizationContext();

  if (loading || organizations.length <= 1) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center space-x-2 px-3">
          <Building2 className="h-4 w-4" />
          <span className="max-w-32 truncate text-sm">
            {activeOrg?.org_name || "Keine Organisation"}
          </span>
          <ChevronDown className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        {organizations.map((org) => (
          <DropdownMenuItem
            key={org.org_id}
            onClick={() => setActiveOrganization(org.org_id)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <span className="font-medium">{org.org_name}</span>
              <span className="text-xs text-muted-foreground capitalize">
                {org.user_role}
              </span>
            </div>
            {activeOrg?.org_id === org.org_id && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}