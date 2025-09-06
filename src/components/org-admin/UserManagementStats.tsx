import { Users, UserCheck, UserX, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useOrganizationUsers } from '@/hooks/useOrganizationUsers';

export function UserManagementStats() {
  const { users } = useOrganizationUsers();

  const stats = {
    total: users.length,
    active: users.filter(user => user.is_active).length,
    inactive: users.filter(user => !user.is_active).length,
    admins: users.filter(user => user.org_role === 'admin' || user.org_role === 'systemadmin').length,
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.total,
      icon: Users,
      description: 'Total organization members',
    },
    {
      title: 'Active Users',
      value: stats.active,
      icon: UserCheck,
      description: 'Users with confirmed accounts',
    },
    {
      title: 'Inactive Users',
      value: stats.inactive,
      icon: UserX,
      description: 'Users pending activation',
    },
    {
      title: 'Administrators',
      value: stats.admins,
      icon: Shield,
      description: 'Users with admin privileges',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}