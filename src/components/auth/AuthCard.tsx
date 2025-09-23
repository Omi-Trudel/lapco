import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AuthForm } from './AuthForm';

interface AuthCardProps {
  title: string;
  description: string;
  onSuccess: (user: any) => void;
  showNameField?: boolean;
  providerOptions?: Array<{ id: string; name: string }>;
  selectedProvider?: string;
  onProviderChange?: (providerId: string) => void;
  token?: string;
  defaultTab?: 'signin' | 'signup';
  showProviderSelection?: boolean;
}

export function AuthCard({
  title,
  description,
  onSuccess,
  showNameField = false,
  providerOptions,
  selectedProvider,
  onProviderChange,
  token,
  defaultTab = 'signin',
  showProviderSelection = true
}: AuthCardProps) {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Anmelden</TabsTrigger>
            <TabsTrigger value="signup">Registrieren</TabsTrigger>
          </TabsList>
          
          <TabsContent value="signin">
            <AuthForm
              mode="signin"
              onSuccess={onSuccess}
              token={token}
            />
          </TabsContent>
          
          <TabsContent value="signup">
            <AuthForm
              mode="signup"
              onSuccess={onSuccess}
              showNameField={showNameField}
              providerOptions={showProviderSelection ? providerOptions : undefined}
              selectedProvider={selectedProvider}
              onProviderChange={onProviderChange}
              token={token}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}