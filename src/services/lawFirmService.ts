import { supabase } from "@/integrations/supabase/client";
import { 
  LawFirmComplete, 
  LawFirmProfile, 
  PracticeArea, 
  Lawyer, 
  CaseStudy, 
  Award, 
  ThoughtLeadership, 
  LawFirmMedia, 
  LawFirmAnalytics,
  LawFirmSearchFilters,
  FilterOptions,
  DateRange
} from "@/types/lawFirm";
import { Provider } from "@/types/provider";

export class LawFirmService {
  static async getLawFirms(filters?: LawFirmSearchFilters): Promise<LawFirmComplete[]> {
    try {
      const { data: anbieterData, error: anbieterError } = await supabase
        .from('anbieter')
        .select('*')
        .order('name');

      if (anbieterError) throw anbieterError;
      if (!anbieterData || anbieterData.length === 0) return [];

      const firmIds = anbieterData.map(a => a.id);

      const [profiles, practiceAreas, lawyers, caseStudies, awards, thoughtLeadership, media] = await Promise.all([
        this.getProfilesByIds(firmIds),
        this.getPracticeAreasByIds(firmIds),
        this.getLawyersByIds(firmIds),
        this.getCaseStudiesByIds(firmIds),
        this.getAwardsByIds(firmIds),
        this.getThoughtLeadershipByIds(firmIds),
        this.getMediaByIds(firmIds)
      ]);

      const lawFirms: LawFirmComplete[] = anbieterData.map(anbieter => {
        const provider = this.transformAnbieterToProvider(anbieter);
        return {
          ...provider,
          profile: profiles.find(p => p.id === anbieter.id),
          practice_areas: practiceAreas.filter(pa => pa.law_firm_id === anbieter.id),
          lawyers: lawyers.filter(l => l.law_firm_id === anbieter.id),
          case_studies: caseStudies.filter(cs => cs.law_firm_id === anbieter.id),
          awards: awards.filter(a => a.law_firm_id === anbieter.id),
          thought_leadership: thoughtLeadership.filter(tl => tl.law_firm_id === anbieter.id),
          media: media.filter(m => m.law_firm_id === anbieter.id)
        };
      });

      if (filters) {
        return this.applyFilters(lawFirms, filters);
      }

      return lawFirms;
    } catch (error) {
      console.error('Error fetching law firms:', error);
      throw error;
    }
  }

  static async getLawFirmById(id: string): Promise<LawFirmComplete> {
    try {
      const { data: anbieterData, error: anbieterError } = await supabase
        .from('anbieter')
        .select('*')
        .eq('id', id)
        .single();

      if (anbieterError) throw anbieterError;

      const [profile, practiceAreas, lawyers, caseStudies, awards, thoughtLeadership, media] = await Promise.all([
        this.getProfileById(id),
        this.getPracticeAreasByFirm(id),
        this.getLawyersByFirm(id),
        this.getCaseStudiesByFirm(id),
        this.getAwardsByFirm(id),
        this.getThoughtLeadershipByFirm(id),
        this.getMediaByFirm(id)
      ]);

      const provider = this.transformAnbieterToProvider(anbieterData);

      return {
        ...provider,
        profile,
        practice_areas: practiceAreas,
        lawyers: lawyers,
        case_studies: caseStudies,
        awards: awards,
        thought_leadership: thoughtLeadership,
        media: media
      };
    } catch (error) {
      console.error('Error fetching law firm:', error);
      throw error;
    }
  }

  static async getProfileById(firmId: string): Promise<LawFirmProfile | undefined> {
    const { data, error } = await supabase
      .from('law_firm_profiles')
      .select('*')
      .eq('id', firmId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') throw error;
    return data as any as LawFirmProfile | undefined;
  }

  static async getPracticeAreasByFirm(firmId: string): Promise<PracticeArea[]> {
    const { data, error } = await supabase
      .from('law_firm_practice_areas')
      .select('*')
      .eq('law_firm_id', firmId)
      .order('display_order');

    if (error) throw error;
    return (data as any as PracticeArea[]) || [];
  }

  static async getLawyersByFirm(firmId: string): Promise<Lawyer[]> {
    const { data, error } = await supabase
      .from('law_firm_lawyers')
      .select('*')
      .eq('law_firm_id', firmId)
      .order('display_order');

    if (error) throw error;
    return (data as any as Lawyer[]) || [];
  }

  static async getLawyerById(firmId: string, lawyerId: string): Promise<Lawyer> {
    const { data, error } = await supabase
      .from('law_firm_lawyers')
      .select('*')
      .eq('id', lawyerId)
      .eq('law_firm_id', firmId)
      .single();

    if (error) throw error;
    return data as any as Lawyer;
  }

  static async getCaseStudiesByFirm(firmId: string): Promise<CaseStudy[]> {
    const { data, error } = await supabase
      .from('law_firm_case_studies')
      .select('*')
      .eq('law_firm_id', firmId)
      .order('year', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getAwardsByFirm(firmId: string): Promise<Award[]> {
    const { data, error } = await supabase
      .from('law_firm_awards')
      .select('*')
      .eq('law_firm_id', firmId)
      .order('year', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getThoughtLeadershipByFirm(firmId: string): Promise<ThoughtLeadership[]> {
    const { data, error } = await supabase
      .from('law_firm_thought_leadership')
      .select('*')
      .eq('law_firm_id', firmId)
      .order('published_date', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getMediaByFirm(firmId: string): Promise<LawFirmMedia[]> {
    const { data, error } = await supabase
      .from('law_firm_media')
      .select('*')
      .eq('law_firm_id', firmId)
      .order('display_order');

    if (error) throw error;
    return data || [];
  }

  static async getAnalytics(firmId: string, dateRange: DateRange): Promise<LawFirmAnalytics[]> {
    const { data, error } = await supabase
      .from('law_firm_analytics')
      .select('*')
      .eq('law_firm_id', firmId)
      .gte('date', dateRange.start)
      .lte('date', dateRange.end)
      .order('date', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async incrementProfileView(firmId: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0];

    const { data: existing } = await supabase
      .from('law_firm_analytics')
      .select('*')
      .eq('law_firm_id', firmId)
      .eq('date', today)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('law_firm_analytics')
        .update({ profile_views: existing.profile_views + 1 })
        .eq('id', existing.id);
    } else {
      await supabase
        .from('law_firm_analytics')
        .insert({
          law_firm_id: firmId,
          date: today,
          profile_views: 1
        });
    }
  }

  static async getFilterOptions(): Promise<FilterOptions> {
    const [practiceAreas, profiles] = await Promise.all([
      supabase.from('law_firm_practice_areas').select('name').order('name'),
      supabase.from('law_firm_profiles').select('industry_focus, jurisdictions, languages, office_locations')
    ]);

    const industries = new Set<string>();
    const jurisdictions = new Set<string>();
    const languages = new Set<string>();
    const locations = new Set<string>();

    profiles.data?.forEach(profile => {
      profile.industry_focus?.forEach((i: string) => industries.add(i));
      profile.jurisdictions?.forEach((j: string) => jurisdictions.add(j));
      profile.languages?.forEach((l: string) => languages.add(l));
      const officeLocations = profile.office_locations as any;
      if (Array.isArray(officeLocations)) {
        officeLocations.forEach((loc: any) => locations.add(loc.city));
      }
    });

    return {
      practice_areas: [...new Set(practiceAreas.data?.map(pa => pa.name) || [])],
      industries: Array.from(industries).sort(),
      jurisdictions: Array.from(jurisdictions).sort(),
      languages: Array.from(languages).sort(),
      locations: Array.from(locations).sort()
    };
  }

  private static async getProfilesByIds(ids: string[]): Promise<LawFirmProfile[]> {
    const { data } = await supabase
      .from('law_firm_profiles')
      .select('*')
      .in('id', ids);
    return (data as any as LawFirmProfile[]) || [];
  }

  private static async getPracticeAreasByIds(ids: string[]): Promise<PracticeArea[]> {
    const { data } = await supabase
      .from('law_firm_practice_areas')
      .select('*')
      .in('law_firm_id', ids);
    return (data as any as PracticeArea[]) || [];
  }

  private static async getLawyersByIds(ids: string[]): Promise<Lawyer[]> {
    const { data } = await supabase
      .from('law_firm_lawyers')
      .select('*')
      .in('law_firm_id', ids);
    return (data as any as Lawyer[]) || [];
  }

  private static async getCaseStudiesByIds(ids: string[]): Promise<CaseStudy[]> {
    const { data } = await supabase
      .from('law_firm_case_studies')
      .select('*')
      .in('law_firm_id', ids);
    return data || [];
  }

  private static async getAwardsByIds(ids: string[]): Promise<Award[]> {
    const { data } = await supabase
      .from('law_firm_awards')
      .select('*')
      .in('law_firm_id', ids);
    return data || [];
  }

  private static async getThoughtLeadershipByIds(ids: string[]): Promise<ThoughtLeadership[]> {
    const { data } = await supabase
      .from('law_firm_thought_leadership')
      .select('*')
      .in('law_firm_id', ids);
    return data || [];
  }

  private static async getMediaByIds(ids: string[]): Promise<LawFirmMedia[]> {
    const { data } = await supabase
      .from('law_firm_media')
      .select('*')
      .in('law_firm_id', ids);
    return data || [];
  }

  private static transformAnbieterToProvider(anbieter: any): Provider {
    return {
      id: anbieter.id,
      name: anbieter.name,
      logo_url: anbieter.logo_url,
      description: anbieter.description,
      size_desc: anbieter.size_desc,
      category: anbieter.category,
      specialties: Array.isArray(anbieter.specialties) 
        ? anbieter.specialties.map((s: string, idx: number) => ({ id: `${anbieter.id}-${idx}`, name: s }))
        : [],
      afa_rate: anbieter.afa_rate || 0,
      mandate_count: anbieter.mandate_count || 0,
      ansprechpartner: anbieter.ansprechpartner,
      invited_count: anbieter.invited_count || 0,
      participated_count: anbieter.participated_count || 0,
      won_count: anbieter.won_count || 0
    };
  }

  private static applyFilters(lawFirms: LawFirmComplete[], filters: LawFirmSearchFilters): LawFirmComplete[] {
    return lawFirms.filter(firm => {
      if (filters.practice_area && !firm.practice_areas.some(pa => pa.name.includes(filters.practice_area!))) {
        return false;
      }
      if (filters.industry && !firm.profile?.industry_focus.includes(filters.industry)) {
        return false;
      }
      if (filters.jurisdiction && !firm.profile?.jurisdictions.includes(filters.jurisdiction)) {
        return false;
      }
      if (filters.language && !firm.profile?.languages.includes(filters.language)) {
        return false;
      }
      if (filters.location && !firm.profile?.office_locations.some(loc => loc.city.includes(filters.location!))) {
        return false;
      }
      if (filters.min_employees && (!firm.profile?.employee_count || firm.profile.employee_count < filters.min_employees)) {
        return false;
      }
      if (filters.max_employees && (!firm.profile?.employee_count || firm.profile.employee_count > filters.max_employees)) {
        return false;
      }
      return true;
    });
  }
}
