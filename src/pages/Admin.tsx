import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { CriteriaAdmin } from "@/components/admin/CriteriaAdmin";
import TemplateManager from "@/components/admin/TemplateManager";
import { EmailTemplateAdmin } from "@/components/admin/EmailTemplateAdmin";
import { InvoiceComparisonDiagnostics } from "@/components/admin/InvoiceComparisonDiagnostics";
import { OrganizationalUnitsAdmin } from "@/components/admin/OrganizationalUnitsAdmin";
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { repairAnbieterBoards } from '@/utils/anbieterBoardRepair';
import { runBoardRepair } from '@/utils/repairAnbieterBoards';
import { runAllMandatesWorkPackageRepair } from '@/utils/repairMandateWorkPackageIds';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Building2, Star, BarChart3, Plus, Trash2, Edit } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

interface Rating {
  id: string;
  anbieter_id: string;
  category: string;
  stars: number;
  comment: string | null;
  created_at: string;
  anbieter: { name: string };
}

interface Benchmark {
  id: string;
  category: string;
  average_stars: number;
  peer_group_avg: number | null;
  created_at: string;
}

export default function Admin() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation(['admin', 'common']);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isRepairing, setIsRepairing] = useState(false);
  const [isSubmittingD2, setIsSubmittingD2] = useState(false);
  const [isRepairingWorkPackages, setIsRepairingWorkPackages] = useState(false);
  const { toast } = useToast();
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [newBenchmark, setNewBenchmark] = useState({
    category: '',
    average_stars: 0,
    peer_group_avg: 0
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      checkAdminStatus();
      loadData();
    }
  }, [user, loading]);

  const checkAdminStatus = async () => {
    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user?.id)
        .eq('role', 'admin')
        .single();

      setIsAdmin(!!data);
      if (!data) {
        navigate('/');
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      navigate('/');
    }
  };

  const loadData = async () => {
    setLoadingData(true);
    try {
      const { data: ratingsData } = await supabase
        .from('bewertungen')
        .select(`
          *,
          anbieter:anbieter_id (name)
        `)
        .order('created_at', { ascending: false });

      const { data: benchmarksData } = await supabase
        .from('benchmark')
        .select('*')
        .order('created_at', { ascending: false });

      setRatings(ratingsData || []);
      setBenchmarks(benchmarksData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: t('common:error'),
        description: t('admin:common.errorLoadingData'),
        variant: "destructive",
      });
    } finally {
      setLoadingData(false);
    }
  };

  const handleCreateBenchmark = async () => {
    try {
      const { error } = await supabase
        .from('benchmark')
        .insert({
          category: newBenchmark.category,
          average_stars: newBenchmark.average_stars,
          peer_group_avg: newBenchmark.peer_group_avg || null
        });

      if (error) throw error;

      toast({
        title: t('common:success'), 
        description: t('admin:benchmarks.created'),
      });
      setNewBenchmark({
        category: '',
        average_stars: 0,
        peer_group_avg: 0
      });
      loadData();
    } catch (error) {
      console.error('Error creating benchmark:', error);
      toast({
        title: t('common:error'),
        description: t('admin:benchmarks.createError'), 
        variant: "destructive",
      });
    }
  };

  const handleDeleteBenchmark = async (id: string) => {
    try {
      const { error } = await supabase
        .from('benchmark')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: t('common:success'),
        description: t('admin:benchmarks.deleted'),
      });
      loadData();
    } catch (error) {
      console.error('Error deleting benchmark:', error);
      toast({
        title: t('common:error'), 
        description: t('admin:benchmarks.deleteError'),
        variant: "destructive",
      });
    }
  };

  const handleRepairBoards = async () => {
    setIsRepairing(true);
    try {
      const templateResult = await repairAnbieterBoards();
      const idResult = await runBoardRepair();
      
      toast({
        title: t('admin:maintenance.boardRepairComplete'),
        description: t('admin:maintenance.boardRepairResult', { templateRepaired: templateResult.repaired, templateTotal: templateResult.total, idRepaired: idResult.repaired, idTotal: idResult.total }),
      });
    } catch (error) {
      console.error('Board repair failed:', error);
      toast({
        title: t('admin:maintenance.repairError'),
        description: t('admin:maintenance.repairFailed'),
        variant: "destructive",
      });
    } finally {
      setIsRepairing(false);
    }
  };

  const handleRepairWorkPackageIds = async () => {
    setIsRepairingWorkPackages(true);
    try {
      const result = await runAllMandatesWorkPackageRepair();
      
      toast({
        title: t('admin:maintenance.wpRepairComplete'),
        description: t('admin:maintenance.wpRepairResult', { repaired: result.repaired, total: result.total }),
      });
    } catch (error) {
      console.error('Work package repair failed:', error);
      toast({
        title: t('admin:maintenance.repairError'),
        description: t('admin:maintenance.wpRepairFailed'),
        variant: "destructive",
      });
    } finally {
      setIsRepairingWorkPackages(false);
    }
  };

  const handleSetD2Submitted = async () => {
    setIsSubmittingD2(true);
    try {
      const { data: mandates, error: mErr } = await supabase
        .from('mandates')
        .select('id, title')
        .ilike('title', 'D2%');
      if (mErr) throw mErr;
      if (!mandates || mandates.length === 0) {
        toast({
          title: t('admin:maintenance.notFound'),
          description: t('admin:maintenance.noD2Mandate'),
          variant: "destructive",
        });
        return;
      }

      const mandateIds = mandates.map(m => m.id);
      const { data: rfpsData, error: rErr } = await supabase
        .from('rfps')
        .select('id')
        .in('mandate_id', mandateIds);
      if (rErr) throw rErr;

      const rfpIds = (rfpsData || []).map(r => r.id);
      if (rfpIds.length === 0) {
        toast({
          title: t('admin:maintenance.noRfps'),
          description: t('admin:maintenance.noRfpsForD2'),
          variant: "destructive",
        });
        return;
      }

      const updates = await Promise.allSettled([
        supabase
          .from('rfp_invitations')
          .update({ status: 'submitted' })
          .in('rfp_id', rfpIds)
          .select('id'),
        supabase
          .from('anbieter_rfp_boards')
          .update({ status: 'submitted' })
          .in('rfp_id', rfpIds)
          .select('id'),
        supabase
          .from('external_work_package_submissions')
          .update({ status: 'submitted', submitted_at: new Date().toISOString() })
          .in('rfp_invitation_id', rfpIds)
          .select('id'),
      ]);

      const [invRes, boardsRes, submissionsRes] = updates;

      const invCount = invRes.status === 'fulfilled' ? (invRes.value.data?.length || 0) : 0;
      const boardsCount = boardsRes.status === 'fulfilled' ? (boardsRes.value.data?.length || 0) : 0;
      const submissionsCount = submissionsRes.status === 'fulfilled' ? (submissionsRes.value.data?.length || 0) : 0;

      toast({
        title: t('admin:maintenance.statusSet'),
        description: t('admin:maintenance.statusSetResult', { inv: invCount, boards: boardsCount, submissions: submissionsCount }),
      });
    } catch (error) {
      console.error('Error setting D2 submitted:', error);
      toast({
        title: t('common:error'),
        description: t('admin:maintenance.statusSetFailed'),
        variant: "destructive",
      });
    } finally {
      setIsSubmittingD2(false);
    }
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">{t('common:loading')}</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {t('admin:noPermission')}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-legal-gray">{t('admin:title')}</h1>
              <p className="text-muted-foreground">
                {t('admin:subtitle')}
              </p>
            </div>

            {/* System Maintenance Section */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>{t('admin:maintenance.title')}</CardTitle>
                <CardDescription>
                  {t('admin:maintenance.description')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 flex-wrap">
                  <Button 
                    onClick={handleRepairBoards}
                    disabled={isRepairing}
                    variant="outline"
                  >
                    {isRepairing ? t('admin:maintenance.repairing') : t('admin:maintenance.repairBoards')}
                  </Button>
                  <Button 
                    onClick={handleRepairWorkPackageIds}
                    disabled={isRepairingWorkPackages}
                    variant="outline"
                  >
                    {isRepairingWorkPackages ? t('admin:maintenance.repairing') : t('admin:maintenance.repairWorkPackages')}
                  </Button>
                  <Button 
                    onClick={handleSetD2Submitted}
                    disabled={isSubmittingD2}
                    variant="outline"
                  >
                    {isSubmittingD2 ? t('admin:maintenance.settingStatus') : t('admin:maintenance.setD2Submitted')}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {t('admin:maintenance.statusDescription')}
                </p>
              </CardContent>
            </Card>

            <Tabs defaultValue={searchParams.get('tab') || "criteria"} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="criteria">{t('admin:tabs.criteria')}</TabsTrigger>
            <TabsTrigger value="benchmarks">{t('admin:tabs.benchmarks')} ({benchmarks.length})</TabsTrigger>
            <TabsTrigger value="templates" className="bg-destructive/20 text-destructive data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground">{t('admin:tabs.templates')}</TabsTrigger>
            <TabsTrigger value="email">{t('admin:tabs.email')}</TabsTrigger>
            <TabsTrigger value="org-units">{t('admin:tabs.orgUnits')}</TabsTrigger>
            <TabsTrigger value="invoice-diagnostics">{t('admin:tabs.invoiceDiagnostics')}</TabsTrigger>
          </TabsList>

              <TabsContent value="criteria" className="space-y-6">
                <CriteriaAdmin />
              </TabsContent>

              <TabsContent value="benchmarks" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="h-5 w-5" />
                      {t('admin:benchmarks.addNew')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="benchmark-category">{t('admin:benchmarks.category')}</Label>
                      <Input
                        id="benchmark-category"
                        value={newBenchmark.category}
                        onChange={(e) => setNewBenchmark({...newBenchmark, category: e.target.value})}
                        placeholder={t('admin:benchmarks.categoryPlaceholder')}
                      />
                    </div>
                    <div>
                      <Label htmlFor="benchmark-stars">{t('admin:benchmarks.averageStars')}</Label>
                      <Input
                        id="benchmark-stars"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        value={newBenchmark.average_stars}
                        onChange={(e) => setNewBenchmark({...newBenchmark, average_stars: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="benchmark-peer">{t('admin:benchmarks.peerGroupAvg')}</Label>
                      <Input
                        id="benchmark-peer"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        value={newBenchmark.peer_group_avg}
                        onChange={(e) => setNewBenchmark({...newBenchmark, peer_group_avg: parseFloat(e.target.value)})}
                      />
                    </div>
                    <Button onClick={handleCreateBenchmark} className="w-full">
                      {t('admin:benchmarks.create')}
                    </Button>
                  </CardContent>
                </Card>

                <div className="grid gap-4">
                  {benchmarks.map((benchmark) => (
                    <Card key={benchmark.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{benchmark.category}</h3>
                            <div className="flex items-center gap-4 mt-2">
                              <Badge variant="outline" className="flex items-center gap-1">
                                <Star className="h-3 w-3" />
                                Ø {benchmark.average_stars.toFixed(1)}
                              </Badge>
                              {benchmark.peer_group_avg && (
                                <Badge variant="secondary" className="flex items-center gap-1">
                                  <BarChart3 className="h-3 w-3" />
                                  {t('admin:benchmarks.peer')}: {benchmark.peer_group_avg.toFixed(1)}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteBenchmark(benchmark.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="templates" className="space-y-6">
                <TemplateManager />
              </TabsContent>

              <TabsContent value="email" className="space-y-6">
                <EmailTemplateAdmin />
              </TabsContent>

              <TabsContent value="org-units" className="space-y-6">
                <OrganizationalUnitsAdmin />
              </TabsContent>

              <TabsContent value="invoice-diagnostics">
                <InvoiceComparisonDiagnostics />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}