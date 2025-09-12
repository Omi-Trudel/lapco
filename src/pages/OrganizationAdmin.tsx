import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { OrganizationGuard } from '@/components/shared/OrganizationGuard';
import { UserManagementStats } from '@/components/org-admin/UserManagementStats';
import { UserManagementTable } from '@/components/org-admin/UserManagementTable';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export default function OrganizationAdmin() {
  const { activeOrg } = useOrganizationContext();

  return (
    <OrganizationGuard requiredRole="admin">
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b bg-card">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link to="/">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Dashboard
                  </Button>
                </Link>
                <div className="flex items-center space-x-3">
                  <Building2 className="h-8 w-8 text-primary" />
                  <div>
                    <h1 className="text-2xl font-bold">Organization Administration</h1>
                    <p className="text-muted-foreground">
                      Managing users for {activeOrg?.org_name}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-8 space-y-8">
          {/* Stats Overview */}
          <UserManagementStats />

          {/* User Management */}
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Manage users and their roles within your organization. Only users with admin privileges can access this section.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <UserManagementTable />
            </CardContent>
          </Card>
        </div>
      </div>
    </OrganizationGuard>
  );
}