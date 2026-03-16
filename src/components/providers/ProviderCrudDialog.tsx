import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Plus, Edit, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { RatingMatrix } from "./RatingMatrix";
import { useTranslation } from "react-i18next";
import { useOrganizationContext } from "@/providers/OrganizationProvider";

interface Provider {
  id: string;
  name: string;
  logo_url?: string;
  description?: string;
  size_desc?: string;
  specialties: string[];
  afa_rate: number;
  mandate_count: number;
  category?: "panel_1st_tier" | "panel_2nd_tier";
  ansprechpartner?: string;
}

interface Rating {
  category: string;
  stars: number;
  comment?: string;
}


interface ProviderCrudDialogProps {
  provider?: Provider;
  onSuccess: () => void;
  mode: "create" | "edit" | "delete";
  trigger: React.ReactNode;
}

export const ProviderCrudDialog = ({ provider, onSuccess, mode, trigger }: ProviderCrudDialogProps) => {
  const { t } = useTranslation(['providers', 'common']);
  const { activeOrgId } = useOrganizationContext();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingRatings, setLoadingRatings] = useState(false);
  const [formData, setFormData] = useState({
    name: provider?.name || "",
    logo_url: provider?.logo_url || "",
    description: provider?.description || "",
    size_desc: provider?.size_desc || "",
    afa_rate: provider?.afa_rate || 0,
    mandate_count: provider?.mandate_count || 0,
    specialties: provider?.specialties || [],
    category: provider?.category || "" as "panel_1st_tier" | "panel_2nd_tier" | "",
    contact_name: provider?.ansprechpartner ? (() => {
      try {
        const parsed = JSON.parse(provider.ansprechpartner);
        return parsed.name || "";
      } catch {
        return "";
      }
    })() : "",
    contact_email: provider?.ansprechpartner ? (() => {
      try {
        const parsed = JSON.parse(provider.ansprechpartner);
        return parsed.email || "";
      } catch {
        return "";
      }
    })() : ""
  });
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [availableSpecializations, setAvailableSpecializations] = useState<string[]>([]);
  const [availableSizeCategories, setAvailableSizeCategories] = useState<string[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState("");

  // Load available specializations and size categories
  const loadDropdownData = async () => {
    try {
      const { data: specializationsData, error: specializationsError } = await supabase
        .from('specializations')
        .select('name')
        .eq('is_active', true)
        .order('name');

      if (specializationsError) throw specializationsError;
      setAvailableSpecializations(specializationsData?.map(s => s.name) || []);

      const { data: sizeCategoriesData, error: sizeCategoriesError } = await supabase
        .from('size_categories')
        .select('name')
        .eq('is_active', true)
        .order('display_order');

      if (sizeCategoriesError) throw sizeCategoriesError;
      setAvailableSizeCategories(sizeCategoriesData?.map(s => s.name) || []);
    } catch (error) {
      console.error('Error loading dropdown data:', error);
    }
  };

  useEffect(() => {
    loadDropdownData();
  }, []);

  // Load existing ratings when editing
  const loadRatings = async () => {
    if (mode === "edit" && provider) {
      setLoadingRatings(true);
      try {
        const { data: existingRatings, error } = await supabase
          .from('bewertungen')
          .select('category, stars, comment')
          .eq('anbieter_id', provider.id);

        if (error) throw error;
        setRatings(existingRatings || []);
      } catch (error) {
        console.error('Error loading ratings:', error);
      } finally {
        setLoadingRatings(false);
      }
    }
  };

  // Load ratings when dialog opens
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      loadRatings();
    } else {
      setRatings([]);
      setSelectedSpecialty("");
    }
  };

  const handleAddSpecialty = () => {
    if (selectedSpecialty && !formData.specialties.includes(selectedSpecialty)) {
      setFormData(prev => ({
        ...prev,
        specialties: [...prev.specialties, selectedSpecialty]
      }));
      setSelectedSpecialty("");
    }
  };

  const handleRemoveSpecialty = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter(s => s !== specialty)
    }));
  };

  const saveRatings = async (providerId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase
      .from('bewertungen')
      .delete()
      .eq('anbieter_id', providerId);

    if (ratings.length > 0) {
      const ratingsToInsert = ratings
        .filter(rating => rating.stars > 0)
        .map(rating => ({
          anbieter_id: providerId,
          category: rating.category,
          stars: rating.stars,
          comment: rating.comment || null,
          user_id: user?.id
        }));

      if (ratingsToInsert.length > 0) {
        const { error: ratingsError } = await supabase
          .from('bewertungen')
          .insert(ratingsToInsert);

        if (ratingsError) throw ratingsError;
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "create") {
        const contactData = formData.contact_name || formData.contact_email 
          ? JSON.stringify({ 
              name: formData.contact_name || "", 
              email: formData.contact_email || "" 
            })
          : null;

        const { data: newProvider, error } = await supabase
          .from('anbieter')
          .insert([{
            name: formData.name,
            logo_url: formData.logo_url || null,
            description: formData.description || null,
            size_desc: formData.size_desc || null,
            afa_rate: formData.afa_rate,
            mandate_count: formData.mandate_count,
            specialties: formData.specialties,
            category: formData.category as "panel_1st_tier" | "panel_2nd_tier" | null,
            ansprechpartner: contactData,
            organization_id: activeOrgId
          }])
          .select()
          .single();

        if (error) throw error;

        await saveRatings(newProvider.id);

        toast({
          title: t('providers:crud.created'),
          description: t('providers:crud.createdDesc')
        });
      } else if (mode === "edit" && provider) {
        const contactData = formData.contact_name || formData.contact_email 
          ? JSON.stringify({ 
              name: formData.contact_name || "", 
              email: formData.contact_email || "" 
            })
          : null;

        const { error } = await supabase
          .from('anbieter')
          .update({
            name: formData.name,
            logo_url: formData.logo_url || null,
            description: formData.description || null,
            size_desc: formData.size_desc || null,
            afa_rate: formData.afa_rate,
            mandate_count: formData.mandate_count,
            specialties: formData.specialties,
            category: formData.category as "panel_1st_tier" | "panel_2nd_tier" | null,
            ansprechpartner: contactData
          })
          .eq('id', provider.id);

        if (error) throw error;

        await saveRatings(provider.id);

        toast({
          title: t('providers:crud.updated'),
          description: t('providers:crud.updatedDesc')
        });
      } else if (mode === "delete" && provider) {
        await supabase
          .from('bewertungen')
          .delete()
          .eq('anbieter_id', provider.id);

        const { error } = await supabase
          .from('anbieter')
          .delete()
          .eq('id', provider.id);

        if (error) throw error;

        toast({
          title: t('providers:crud.deleted'),
          description: t('providers:crud.deletedDesc')
        });
      }

      setOpen(false);
      onSuccess();
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: t('common:error'),
        description: t('common:errorOccurred'),
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getDialogTitle = () => {
    switch (mode) {
      case "create": return t('providers:crud.createTitle');
      case "edit": return t('providers:crud.editTitle');
      case "delete": return t('providers:crud.deleteTitle');
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
        </DialogHeader>
        
        {mode === "delete" ? (
          <div className="py-4">
            <p className="text-muted-foreground mb-4">
              {t('providers:crud.deleteConfirm', { name: provider?.name })}
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>
                {t('common:cancel')}
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? t('common:deleting') : t('common:delete')}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('common:name')} *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="size_desc">{t('providers:crud.sizeCategory')}</Label>
                <Select value={formData.size_desc} onValueChange={(value) => setFormData(prev => ({ ...prev, size_desc: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('providers:crud.selectSizeCategory')} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSizeCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">{t('providers:category')}</Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as "panel_1st_tier" | "panel_2nd_tier" }))}
              >
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder={t('providers:crud.selectCategory')} />
                </SelectTrigger>
                <SelectContent className="bg-background border-border z-50">
                  <SelectItem value="panel_1st_tier">Panel 1st Tier</SelectItem>
                  <SelectItem value="panel_2nd_tier">Panel 2nd Tier</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="logo_url">Logo URL</Label>
              <Input
                id="logo_url"
                type="url"
                value={formData.logo_url}
                onChange={(e) => setFormData(prev => ({ ...prev, logo_url: e.target.value }))}
                placeholder="https://example.com/logo.png"
              />
            </div>

            {/* Contact Details Section */}
            <div className="space-y-4 p-4 border rounded-lg bg-muted/10">
              <div className="space-y-2">
                <Label className="text-base font-semibold">{t('providers:crud.contactDetails')}</Label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contact_name">{t('providers:crud.contactName')}</Label>
                  <Input
                    id="contact_name"
                    value={formData.contact_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, contact_name: e.target.value }))}
                    placeholder="Max Mustermann"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_email">{t('providers:crud.contactEmail')}</Label>
                  <Input
                    id="contact_email"
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, contact_email: e.target.value }));
                    }}
                    placeholder="max.mustermann@firma.de"
                    autoComplete="email"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">{t('common:description')}</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="afa_rate">AFA Rate</Label>
                <Input
                  id="afa_rate"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.afa_rate}
                  onChange={(e) => setFormData(prev => ({ ...prev, afa_rate: parseFloat(e.target.value) || 0 }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mandate_count">{t('providers:crud.mandateCount')}</Label>
                <Input
                  id="mandate_count"
                  type="number"
                  min="0"
                  value={formData.mandate_count}
                  onChange={(e) => setFormData(prev => ({ ...prev, mandate_count: parseInt(e.target.value) || 0 }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('providers:specializations')}</Label>
              <div className="flex gap-2 mb-2">
                <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder={t('providers:crud.selectPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSpecializations
                      .filter(spec => !formData.specialties.includes(spec))
                      .map((specialization) => (
                        <SelectItem key={specialization} value={specialization}>
                          {specialization}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <Button 
                  type="button" 
                  onClick={handleAddSpecialty} 
                  size="sm"
                  disabled={!selectedSpecialty}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.specialties.map((specialty, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {specialty}
                    <button
                      type="button"
                      onClick={() => handleRemoveSpecialty(specialty)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Rating Matrix Section */}
            <div className="pt-4 border-t">
              {loadingRatings ? (
                <div className="text-center py-4">
                  <div className="text-sm text-muted-foreground">{t('providers:crud.loadingRatings')}</div>
                </div>
              ) : (
                <RatingMatrix
                  ratings={ratings}
                  onChange={setRatings}
                />
              )}
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                {t('common:cancel')}
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (mode === "create" ? t('common:creating') : t('common:saving')) : (mode === "create" ? t('common:create') : t('common:save'))}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
