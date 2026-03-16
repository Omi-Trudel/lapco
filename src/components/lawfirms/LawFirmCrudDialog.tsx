import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LawFirmCrudService, type CreateLawFirmData, type PracticeAreaInput, type LawyerInput, type CaseStudyInput, type AwardInput, type ThoughtLeadershipInput } from "@/services/lawFirmCrudService";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Edit2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useOrganizationContext } from "@/providers/OrganizationProvider";

interface LawFirmCrudDialogProps {
  mode: "create" | "edit";
  firmId?: string;
  trigger: React.ReactNode;
  onSuccess?: () => void;
}

export function LawFirmCrudDialog({ mode, firmId, trigger, onSuccess }: LawFirmCrudDialogProps) {
  const { t } = useTranslation(['providers', 'common']);
  const { activeOrgId } = useOrganizationContext();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  
  // Basic info state
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [description, setDescription] = useState("");
  const [sizeDesc, setSizeDesc] = useState("");
  const [category, setCategory] = useState("");
  const [ansprechpartner, setAnsprechpartner] = useState("");
  const [afaRate, setAfaRate] = useState<number>(0);
  
  // Profile state
  const [slogan, setSlogan] = useState("");
  const [foundedYear, setFoundedYear] = useState<number>();
  const [employeeCount, setEmployeeCount] = useState<number>();
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [jurisdictions, setJurisdictions] = useState<string[]>([]);
  const [industryFocus, setIndustryFocus] = useState<string[]>([]);
  const [linkedIn, setLinkedIn] = useState("");
  const [twitter, setTwitter] = useState("");
  const [xing, setXing] = useState("");
  
  // Related entities
  const [practiceAreas, setPracticeAreas] = useState<any[]>([]);
  const [lawyers, setLawyers] = useState<any[]>([]);
  const [caseStudies, setCaseStudies] = useState<any[]>([]);
  const [awards, setAwards] = useState<any[]>([]);
  const [thoughtLeadership, setThoughtLeadership] = useState<any[]>([]);

  // Load existing data in edit mode
  useEffect(() => {
    if (open && mode === "edit" && firmId) {
      loadFirmData();
    }
  }, [open, mode, firmId]);

  const loadFirmData = async () => {
    if (!firmId) return;
    
    setLoading(true);
    try {
      // Load basic info
      const { data: firm, error: firmError } = await supabase
        .from('anbieter')
        .select('*')
        .eq('id', firmId)
        .single();

      if (firmError) throw firmError;

      setName(firm.name);
      setLogoUrl(firm.logo_url || "");
      setDescription(firm.description || "");
      setSizeDesc(firm.size_desc || "");
      setCategory(firm.category || "");
      setAnsprechpartner(firm.ansprechpartner || "");
      setAfaRate(firm.afa_rate || 0);

      // Load profile
      const { data: profile } = await supabase
        .from('anbieter_profiles')
        .select('*')
        .eq('anbieter_id', firmId)
        .single();

      if (profile && profile.profile_content) {
        const content = typeof profile.profile_content === 'string' 
          ? JSON.parse(profile.profile_content) 
          : profile.profile_content;
        
        setSlogan(content.slogan || "");
        setFoundedYear(content.founded_year);
        setEmployeeCount(content.employee_count);
        setWebsiteUrl(content.website_url || "");
        setLanguages(content.languages || []);
        setJurisdictions(content.jurisdictions || []);
        setIndustryFocus(content.industry_focus || []);
        
        const socialMedia = content.social_media || {};
        setLinkedIn(socialMedia.linkedin || "");
        setTwitter(socialMedia.twitter || "");
        setXing(socialMedia.xing || "");
      }

      // Load related entities
      const [paData, lawyersData, csData, awardsData, tlData] = await Promise.all([
        supabase.from('law_firm_practice_areas').select('*').eq('law_firm_id', firmId),
        supabase.from('law_firm_lawyers').select('*').eq('law_firm_id', firmId),
        supabase.from('law_firm_case_studies').select('*').eq('law_firm_id', firmId),
        supabase.from('law_firm_awards').select('*').eq('law_firm_id', firmId),
        supabase.from('law_firm_thought_leadership').select('*').eq('law_firm_id', firmId),
      ]);

      setPracticeAreas(paData.data || []);
      setLawyers(lawyersData.data || []);
      setCaseStudies(csData.data || []);
      setAwards(awardsData.data || []);
      setThoughtLeadership(tlData.data || []);

    } catch (error: any) {
      console.error("Error loading firm data:", error);
      toast.error(t('providers:lawFirm.errorLoading'));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error(t('providers:lawFirm.enterName'));
      return;
    }

    setLoading(true);
    try {
      const lawFirmData: CreateLawFirmData = {
        name,
        logo_url: logoUrl,
        description,
        size_desc: sizeDesc,
        category,
        ansprechpartner,
        afa_rate: afaRate,
        profile: {
          slogan,
          founded_year: foundedYear,
          employee_count: employeeCount,
          website_url: websiteUrl,
          languages,
          jurisdictions,
          industry_focus: industryFocus,
          social_media: {
            linkedin: linkedIn,
            twitter,
            xing,
          },
        },
      };

      if (mode === "create") {
        await LawFirmCrudService.createLawFirm(lawFirmData, activeOrgId || undefined);
      } else if (firmId) {
        await LawFirmCrudService.updateLawFirm(firmId, lawFirmData);
      }

      setOpen(false);
      onSuccess?.();
      resetForm();
    } catch (error) {
      console.error("Error saving law firm:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName("");
    setLogoUrl("");
    setDescription("");
    setSizeDesc("");
    setCategory("");
    setAnsprechpartner("");
    setAfaRate(0);
    setSlogan("");
    setFoundedYear(undefined);
    setEmployeeCount(undefined);
    setWebsiteUrl("");
    setLanguages([]);
    setJurisdictions([]);
    setIndustryFocus([]);
    setLinkedIn("");
    setTwitter("");
    setXing("");
    setPracticeAreas([]);
    setLawyers([]);
    setCaseStudies([]);
    setAwards([]);
    setThoughtLeadership([]);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? t('providers:lawFirm.createTitle') : t('providers:lawFirm.editTitle')}
          </DialogTitle>
        </DialogHeader>

        {loading && mode === "edit" ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" text={t('providers:lawFirm.loadingData')} />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="overview">{t('providers:lawFirm.overview')}</TabsTrigger>
              <TabsTrigger value="practice">{t('providers:lawFirm.practice')}</TabsTrigger>
              <TabsTrigger value="lawyers">{t('providers:lawFirm.lawyers')}</TabsTrigger>
              <TabsTrigger value="cases">{t('providers:lawFirm.cases')}</TabsTrigger>
              <TabsTrigger value="awards">{t('providers:lawFirm.awards')}</TabsTrigger>
              <TabsTrigger value="thought">{t('providers:lawFirm.thought')}</TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[60vh] mt-4">
              {/* OVERVIEW TAB */}
              <TabsContent value="overview" className="space-y-4 pr-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">{t('common:name')} *</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('providers:lawFirm.firmName')}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="logoUrl">Logo URL</Label>
                      <Input
                        id="logoUrl"
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        placeholder="https://..."
                      />
                    </div>
                    <div>
                      <Label htmlFor="websiteUrl">Website</Label>
                      <Input
                        id="websiteUrl"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">{t('common:description')}</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Kurzbeschreibung der Kanzlei"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="slogan">{t('providers:lawFirm.slogan')}</Label>
                    <Input
                      id="slogan"
                      value={slogan}
                      onChange={(e) => setSlogan(e.target.value)}
                      placeholder={t('providers:lawFirm.firmSlogan')}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="sizeDesc">{t('providers:lawFirm.size')}</Label>
                      <Select value={sizeDesc} onValueChange={setSizeDesc}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('providers:lawFirm.select')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="boutique">{t('providers:lawFirm.boutique')}</SelectItem>
                          <SelectItem value="mittelgroß">{t('providers:lawFirm.medium')}</SelectItem>
                          <SelectItem value="groß">{t('providers:lawFirm.large')}</SelectItem>
                          <SelectItem value="international">{t('providers:lawFirm.international')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="category">{t('providers:category')}</Label>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('providers:lawFirm.select')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tier_1">1st Tier</SelectItem>
                          <SelectItem value="tier_2">2nd Tier</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="afaRate">AFA Rate (%)</Label>
                      <Input
                        id="afaRate"
                        type="number"
                        value={afaRate}
                        onChange={(e) => setAfaRate(parseFloat(e.target.value) || 0)}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="foundedYear">{t('providers:lawFirm.foundedYear')}</Label>
                      <Input
                        id="foundedYear"
                        type="number"
                        value={foundedYear || ""}
                        onChange={(e) => setFoundedYear(parseInt(e.target.value) || undefined)}
                        placeholder="2000"
                      />
                    </div>

                    <div>
                      <Label htmlFor="employeeCount">{t('providers:lawFirm.employees')}</Label>
                      <Input
                        id="employeeCount"
                        type="number"
                        value={employeeCount || ""}
                        onChange={(e) => setEmployeeCount(parseInt(e.target.value) || undefined)}
                        placeholder="50"
                      />
                    </div>

                    <div>
                      <Label htmlFor="ansprechpartner">{t('providers:lawFirm.contactPerson')}</Label>
                      <Input
                        id="ansprechpartner"
                        value={ansprechpartner}
                        onChange={(e) => setAnsprechpartner(e.target.value)}
                        placeholder="Name"
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label>{t('providers:lawFirm.socialMedia')}</Label>
                    <div className="space-y-2">
                      <Input
                        value={linkedIn}
                        onChange={(e) => setLinkedIn(e.target.value)}
                        placeholder="LinkedIn URL"
                      />
                      <Input
                        value={twitter}
                        onChange={(e) => setTwitter(e.target.value)}
                        placeholder="Twitter URL"
                      />
                      <Input
                        value={xing}
                        onChange={(e) => setXing(e.target.value)}
                        placeholder="Xing URL"
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* PRACTICE AREAS TAB */}
              <TabsContent value="practice" className="space-y-4 pr-4">
                <PracticeAreasTab
                  firmId={firmId}
                  practiceAreas={practiceAreas}
                  onRefresh={() => firmId && loadFirmData()}
                />
              </TabsContent>

              {/* LAWYERS TAB */}
              <TabsContent value="lawyers" className="space-y-4 pr-4">
                <LawyersTab
                  firmId={firmId}
                  lawyers={lawyers}
                  onRefresh={() => firmId && loadFirmData()}
                />
              </TabsContent>

              {/* CASE STUDIES TAB */}
              <TabsContent value="cases" className="space-y-4 pr-4">
                <CaseStudiesTab
                  firmId={firmId}
                  caseStudies={caseStudies}
                  onRefresh={() => firmId && loadFirmData()}
                />
              </TabsContent>

              {/* AWARDS TAB */}
              <TabsContent value="awards" className="space-y-4 pr-4">
                <AwardsTab
                  firmId={firmId}
                  awards={awards}
                  onRefresh={() => firmId && loadFirmData()}
                />
              </TabsContent>

              {/* THOUGHT LEADERSHIP TAB */}
              <TabsContent value="thought" className="space-y-4 pr-4">
                <ThoughtLeadershipTab
                  firmId={firmId}
                  thoughtLeadership={thoughtLeadership}
                  onRefresh={() => firmId && loadFirmData()}
                />
              </TabsContent>
            </ScrollArea>
          </Tabs>
        )}

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('common:cancel')}
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : t('common:save')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Sub-components for each tab
function PracticeAreasTab({ firmId, practiceAreas, onRefresh }: any) {
  const { t } = useTranslation(['providers', 'common']);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleAdd = async () => {
    if (!firmId || !name.trim() || !description.trim()) {
      toast.error(t('providers:lawFirm.fillAllFields'));
      return;
    }

    await LawFirmCrudService.addPracticeArea(firmId, { name, description });
    setName("");
    setDescription("");
    setAdding(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('providers:lawFirm.confirmDeletePractice'))) {
      await LawFirmCrudService.deletePracticeArea(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      {!firmId && (
        <div className="text-sm text-muted-foreground p-4 bg-muted rounded-lg">
          {t('providers:lawFirm.saveFirst', { type: t('providers:lawFirm.practiceAreas') })}
        </div>
      )}

      {firmId && (
        <>
          {practiceAreas.map((pa: any) => (
            <Card key={pa.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold">{pa.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{pa.description}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(pa.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}

          {adding ? (
            <Card className="p-4 space-y-3">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('providers:lawFirm.practiceAreaName')}
              />
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('common:description')}
                rows={3}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAdd}>
                  <Save className="h-4 w-4 mr-2" />
                  {t('common:save')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAdding(false)}>
                  <X className="h-4 w-4 mr-2" />
                  {t('common:cancel')}
                </Button>
              </div>
            </Card>
          ) : (
            <Button onClick={() => setAdding(true)} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              {t('providers:lawFirm.addPracticeArea')}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

function LawyersTab({ firmId, lawyers, onRefresh }: any) {
  const { t } = useTranslation(['providers', 'common']);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [email, setEmail] = useState("");

  const handleAdd = async () => {
    if (!firmId || !name.trim() || !title.trim()) {
      toast.error(t('providers:lawFirm.enterNameAndTitle'));
      return;
    }

    await LawFirmCrudService.addLawyer(firmId, { name, title, email });
    setName("");
    setTitle("");
    setEmail("");
    setAdding(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('providers:lawFirm.confirmDeleteLawyer'))) {
      await LawFirmCrudService.deleteLawyer(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      {!firmId && (
        <div className="text-sm text-muted-foreground p-4 bg-muted rounded-lg">
          {t('providers:lawFirm.saveFirst', { type: t('providers:lawFirm.lawyersType') })}
        </div>
      )}

      {firmId && (
        <>
          {lawyers.map((lawyer: any) => (
            <Card key={lawyer.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold">{lawyer.name}</h4>
                  <p className="text-sm text-muted-foreground">{lawyer.title}</p>
                  {lawyer.email && (
                    <p className="text-sm text-muted-foreground">{lawyer.email}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(lawyer.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}

          {adding ? (
            <Card className="p-4 space-y-3">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
              />
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('providers:lawFirm.titlePosition')}
              />
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('providers:lawFirm.emailOptional')}
                type="email"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAdd}>
                  <Save className="h-4 w-4 mr-2" />
                  {t('common:save')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAdding(false)}>
                  <X className="h-4 w-4 mr-2" />
                  {t('common:cancel')}
                </Button>
              </div>
            </Card>
          ) : (
            <Button onClick={() => setAdding(true)} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              {t('providers:lawFirm.addLawyer')}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

function CaseStudiesTab({ firmId, caseStudies, onRefresh }: any) {
  const { t } = useTranslation(['providers', 'common']);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [industry, setIndustry] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear());

  const handleAdd = async () => {
    if (!firmId || !title.trim() || !industry.trim()) {
      toast.error(t('providers:lawFirm.enterTitleAndIndustry'));
      return;
    }

    await LawFirmCrudService.addCaseStudy(firmId, { title, industry, year });
    setTitle("");
    setIndustry("");
    setYear(new Date().getFullYear());
    setAdding(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('providers:lawFirm.confirmDeleteReference'))) {
      await LawFirmCrudService.deleteCaseStudy(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      {!firmId && (
        <div className="text-sm text-muted-foreground p-4 bg-muted rounded-lg">
          {t('providers:lawFirm.saveFirst', { type: t('providers:lawFirm.references') })}
        </div>
      )}

      {firmId && (
        <>
          {caseStudies.map((cs: any) => (
            <Card key={cs.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold">{cs.title}</h4>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="secondary">{cs.industry}</Badge>
                    <Badge variant="outline">{cs.year}</Badge>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(cs.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}

          {adding ? (
            <Card className="p-4 space-y-3">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('providers:lawFirm.referenceTitle')}
              />
              <Input
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder={t('providers:lawFirm.industry')}
              />
              <Input
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                placeholder={t('providers:lawFirm.year')}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAdd}>
                  <Save className="h-4 w-4 mr-2" />
                  {t('common:save')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAdding(false)}>
                  <X className="h-4 w-4 mr-2" />
                  {t('common:cancel')}
                </Button>
              </div>
            </Card>
          ) : (
            <Button onClick={() => setAdding(true)} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              {t('providers:lawFirm.addReference')}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

function AwardsTab({ firmId, awards, onRefresh }: any) {
  const { t } = useTranslation(['providers', 'common']);
  const [adding, setAdding] = useState(false);
  const [awardName, setAwardName] = useState("");
  const [awardingBody, setAwardingBody] = useState("");
  const [category, setCategory] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear());

  const handleAdd = async () => {
    if (!firmId || !awardName.trim() || !awardingBody.trim() || !category.trim()) {
      toast.error(t('providers:lawFirm.fillRequiredFields'));
      return;
    }

    await LawFirmCrudService.addAward(firmId, { award_name: awardName, awarding_body: awardingBody, category, year });
    setAwardName("");
    setAwardingBody("");
    setCategory("");
    setYear(new Date().getFullYear());
    setAdding(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('providers:lawFirm.confirmDeleteAward'))) {
      await LawFirmCrudService.deleteAward(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      {!firmId && (
        <div className="text-sm text-muted-foreground p-4 bg-muted rounded-lg">
          {t('providers:lawFirm.saveFirst', { type: t('providers:lawFirm.awardsType') })}
        </div>
      )}

      {firmId && (
        <>
          {awards.map((award: any) => (
            <Card key={award.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold">{award.award_name}</h4>
                  <p className="text-sm text-muted-foreground">{award.awarding_body}</p>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="secondary">{award.category}</Badge>
                    <Badge variant="outline">{award.year}</Badge>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(award.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}

          {adding ? (
            <Card className="p-4 space-y-3">
              <Input
                value={awardName}
                onChange={(e) => setAwardName(e.target.value)}
                placeholder={t('providers:lawFirm.awardName')}
              />
              <Input
                value={awardingBody}
                onChange={(e) => setAwardingBody(e.target.value)}
                placeholder={t('providers:lawFirm.awardingBody')}
              />
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={t('providers:category')}
              />
              <Input
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                placeholder={t('providers:lawFirm.year')}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAdd}>
                  <Save className="h-4 w-4 mr-2" />
                  {t('common:save')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAdding(false)}>
                  <X className="h-4 w-4 mr-2" />
                  {t('common:cancel')}
                </Button>
              </div>
            </Card>
          ) : (
            <Button onClick={() => setAdding(true)} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              {t('providers:lawFirm.addAward')}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

function ThoughtLeadershipTab({ firmId, thoughtLeadership, onRefresh }: any) {
  const { t } = useTranslation(['providers', 'common']);
  const [adding, setAdding] = useState(false);
  const [type, setType] = useState<any>("article");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  const handleAdd = async () => {
    if (!firmId || !title.trim()) {
      toast.error(t('providers:lawFirm.enterTitle'));
      return;
    }

    await LawFirmCrudService.addThoughtLeadership(firmId, { type, title, url });
    setTitle("");
    setUrl("");
    setAdding(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('providers:lawFirm.confirmDeleteContent'))) {
      await LawFirmCrudService.deleteThoughtLeadership(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      {!firmId && (
        <div className="text-sm text-muted-foreground p-4 bg-muted rounded-lg">
          {t('providers:lawFirm.saveFirst', { type: t('providers:lawFirm.contentType') })}
        </div>
      )}

      {firmId && (
        <>
          {thoughtLeadership.map((tl: any) => (
            <Card key={tl.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge>{tl.type}</Badge>
                    <h4 className="font-semibold">{tl.title}</h4>
                  </div>
                  {tl.url && (
                    <a href={tl.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                      {tl.url}
                    </a>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(tl.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}

          {adding ? (
            <Card className="p-4 space-y-3">
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="article">{t('providers:lawFirm.article')}</SelectItem>
                  <SelectItem value="whitepaper">{t('providers:lawFirm.whitepaper')}</SelectItem>
                  <SelectItem value="webinar">{t('providers:lawFirm.webinar')}</SelectItem>
                  <SelectItem value="podcast">{t('providers:lawFirm.podcast')}</SelectItem>
                  <SelectItem value="event">{t('providers:lawFirm.event')}</SelectItem>
                </SelectContent>
              </Select>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('providers:lawFirm.contentTitle')}
              />
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={t('providers:lawFirm.urlOptional')}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAdd}>
                  <Save className="h-4 w-4 mr-2" />
                  {t('common:save')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAdding(false)}>
                  <X className="h-4 w-4 mr-2" />
                  {t('common:cancel')}
                </Button>
              </div>
            </Card>
          ) : (
            <Button onClick={() => setAdding(true)} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              {t('providers:lawFirm.addContent')}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
