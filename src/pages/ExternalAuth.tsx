import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function ExternalAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedAnbieter, setSelectedAnbieter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [anbieterList, setAnbieterList] = useState([]);
  const [searchParams] = useSearchParams();
  const [invitation, setInvitation] = useState(null);
  const navigate = useNavigate();
  const { user, externalUser } = useExternalAuth();
  const { toast } = useToast();

  const token = searchParams.get('token');

  useEffect(() => {
    if (user && externalUser) {
      navigate('/external/dashboard');
    }
  }, [user, externalUser, navigate]);

  useEffect(() => {
    if (token) {
      loadInvitation();
    }
  }, [token]);

  const loadInvitation = async () => {
    try {
      const { data, error } = await supabase
        .from('rfp_invitations')
        .select(`
          *,
          rfps(id, step_data),
          anbieter(id, name)
        `)
        .eq('access_token', token)
        .single();

      if (error) throw error;
      
      setInvitation(data);
      
      // Load available anbieter for this RFP
      const rfpData = (data.rfps?.step_data as any) || {};
      const selectedProviders = rfpData.selectedProviders || [];
      
      const { data: anbieterData, error: anbieterError } = await supabase
        .from('anbieter')
        .select('id, name')
        .in('id', selectedProviders);
        
      if (anbieterError) throw anbieterError;
      
      setAnbieterList(anbieterData);
    } catch (error) {
      console.error('Error loading invitation:', error);
      setError('Invalid or expired invitation link');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!selectedAnbieter) {
      setError('Please select a law firm');
      setLoading(false);
      return;
    }

    try {
      const redirectUrl = `${window.location.origin}/external/auth?token=${token}`;
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl
        }
      });

      if (error) throw error;

      // Create external user profile
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const { error: profileError } = await supabase
          .from('external_users')
          .insert({
            user_id: userData.user.id,
            email,
            name,
          });

        if (profileError) throw profileError;

        // Link to anbieter
        const { data: extUser } = await supabase
          .from('external_users')
          .select('id')
          .eq('user_id', userData.user.id)
          .single();

        if (extUser) {
          await supabase
            .from('external_user_anbieter')
            .insert({
              external_user_id: extUser.id,
              anbieter_id: selectedAnbieter,
            });
        }

        // Update invitation status
        if (invitation) {
          await supabase
            .from('rfp_invitations')
            .update({ status: 'accessed' })
            .eq('id', invitation.id);
        }

        toast({
          title: "Registration successful",
          description: "Please check your email to verify your account.",
        });
      }
    } catch (error: any) {
      console.error('Sign up error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast({
        title: "Sign in successful",
        description: "Welcome back!",
      });
      
      navigate('/external/dashboard');
    } catch (error: any) {
      console.error('Sign in error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md p-6">
          <Alert>
            <AlertDescription>
              Invalid access link. Please use the link provided in your RFP invitation email.
            </AlertDescription>
          </Alert>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md p-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-foreground">RFP Access Portal</h1>
          {invitation && (
            <p className="text-muted-foreground mt-2">
              You're invited to participate in: {invitation.invitation_title || 'RFP Proposal'}
            </p>
          )}
        </div>

        {error && (
          <Alert className="mb-4" variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Register</TabsTrigger>
          </TabsList>
          
          <TabsContent value="signin">
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signin-email">Email</Label>
                <Input
                  id="signin-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="signin-password">Password</Label>
                <Input
                  id="signin-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>
          </TabsContent>
          
          <TabsContent value="signup">
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="anbieter">Law Firm</Label>
                <Select value={selectedAnbieter} onValueChange={setSelectedAnbieter} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your law firm" />
                  </SelectTrigger>
                  <SelectContent>
                    {anbieterList.map((anbieter) => (
                      <SelectItem key={anbieter.id} value={anbieter.id}>
                        {anbieter.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}