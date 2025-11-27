import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type {
  LawFirmProfile,
  PracticeArea,
  Lawyer,
  CaseStudy,
  Award,
  ThoughtLeadership,
  OfficeLocation,
} from "@/types/lawFirm";

export interface CreateLawFirmData {
  // Basic info from anbieter table
  name: string;
  logo_url?: string;
  description?: string;
  size_desc?: string;
  category?: string;
  ansprechpartner?: string;
  afa_rate?: number;
  mandate_count?: number;
  specialties?: any[];
  
  // Extended profile data
  profile?: Partial<LawFirmProfile>;
}

export interface PracticeAreaInput {
  name: string;
  description: string;
  key_services?: string[];
  is_featured?: boolean;
  display_order?: number;
}

export interface LawyerInput {
  name: string;
  title: string;
  seniority_level?: string;
  years_experience?: number;
  email?: string;
  phone?: string;
  photo_url?: string;
  bio?: string;
  practice_areas?: string[];
  bar_admissions?: string[];
  languages?: string[];
  hourly_rate?: number;
  is_featured?: boolean;
  display_order?: number;
}

export interface CaseStudyInput {
  title: string;
  industry: string;
  practice_area?: string;
  year: number;
  client_name?: string;
  description?: string;
  challenge?: string;
  solution?: string;
  outcome?: string;
  deal_value?: number;
  team_members?: string[];
  is_featured?: boolean;
}

export interface AwardInput {
  award_name: string;
  awarding_body: string;
  category: string;
  year: number;
  rank?: string;
  description?: string;
}

export interface ThoughtLeadershipInput {
  type: 'article' | 'whitepaper' | 'webinar' | 'podcast' | 'event';
  title: string;
  description?: string;
  authors?: string[];
  published_date?: string;
  url?: string;
  file_url?: string;
  thumbnail_url?: string;
  tags?: string[];
}

export class LawFirmCrudService {
  // ==================== PROFILE OPERATIONS ====================
  
  static async createLawFirm(data: CreateLawFirmData): Promise<string> {
    try {
      // Create basic provider in anbieter table
      const { data: anbieter, error: anbieterError } = await supabase
        .from('anbieter')
        .insert({
          name: data.name,
          logo_url: data.logo_url,
          description: data.description,
          size_desc: data.size_desc,
          category: data.category as any,
          ansprechpartner: data.ansprechpartner,
          afa_rate: data.afa_rate || 0,
          mandate_count: data.mandate_count || 0,
          specialties: data.specialties || [],
        })
        .select()
        .single();

      if (anbieterError) throw anbieterError;

      // Create extended profile if provided
      if (data.profile && Object.keys(data.profile).length > 0) {
        const { error: profileError } = await supabase
          .from('anbieter_profiles')
          .insert({
            anbieter_id: anbieter.id,
            profile_content: JSON.stringify({
              slogan: data.profile.slogan,
              founded_year: data.profile.founded_year,
              employee_count: data.profile.employee_count,
              website_url: data.profile.website_url,
              office_locations: data.profile.office_locations,
              languages: data.profile.languages,
              jurisdictions: data.profile.jurisdictions,
              industry_focus: data.profile.industry_focus,
              social_media: data.profile.social_media,
              certifications: data.profile.certifications,
            }),
          });

        if (profileError) throw profileError;
      }

      toast.success("Kanzlei erfolgreich erstellt");
      return anbieter.id;
    } catch (error: any) {
      console.error("Error creating law firm:", error);
      toast.error("Fehler beim Erstellen der Kanzlei: " + error.message);
      throw error;
    }
  }

  static async updateLawFirm(id: string, data: CreateLawFirmData): Promise<void> {
    try {
      // Update basic provider
      const { error: anbieterError } = await supabase
        .from('anbieter')
        .update({
          name: data.name,
          logo_url: data.logo_url,
          description: data.description,
          size_desc: data.size_desc,
          category: data.category as any,
          ansprechpartner: data.ansprechpartner,
          afa_rate: data.afa_rate,
          mandate_count: data.mandate_count,
          specialties: data.specialties,
        })
        .eq('id', id);

      if (anbieterError) throw anbieterError;

      // Update or create profile
      if (data.profile && Object.keys(data.profile).length > 0) {
        const { data: existingProfile } = await supabase
          .from('anbieter_profiles')
          .select('id')
          .eq('anbieter_id', id)
          .single();

        const profileContent = JSON.stringify({
          slogan: data.profile.slogan,
          founded_year: data.profile.founded_year,
          employee_count: data.profile.employee_count,
          website_url: data.profile.website_url,
          office_locations: data.profile.office_locations,
          languages: data.profile.languages,
          jurisdictions: data.profile.jurisdictions,
          industry_focus: data.profile.industry_focus,
          social_media: data.profile.social_media,
          certifications: data.profile.certifications,
        });

        if (existingProfile) {
          const { error: profileError } = await supabase
            .from('anbieter_profiles')
            .update({ profile_content: profileContent })
            .eq('anbieter_id', id);

          if (profileError) throw profileError;
        } else {
          const { error: profileError } = await supabase
            .from('anbieter_profiles')
            .insert({
              anbieter_id: id,
              profile_content: profileContent,
            });

          if (profileError) throw profileError;
        }
      }

      toast.success("Kanzlei erfolgreich aktualisiert");
    } catch (error: any) {
      console.error("Error updating law firm:", error);
      toast.error("Fehler beim Aktualisieren: " + error.message);
      throw error;
    }
  }

  static async deleteLawFirm(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('anbieter')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success("Kanzlei erfolgreich gelöscht");
    } catch (error: any) {
      console.error("Error deleting law firm:", error);
      toast.error("Fehler beim Löschen: " + error.message);
      throw error;
    }
  }

  // ==================== PRACTICE AREAS ====================

  static async addPracticeArea(firmId: string, data: PracticeAreaInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_practice_areas')
        .insert({
          law_firm_id: firmId,
          name: data.name,
          description: data.description,
          key_services: data.key_services || [],
          is_featured: data.is_featured || false,
          display_order: data.display_order || 0,
        });

      if (error) throw error;
      toast.success("Praxisbereich hinzugefügt");
    } catch (error: any) {
      console.error("Error adding practice area:", error);
      toast.error("Fehler beim Hinzufügen: " + error.message);
      throw error;
    }
  }

  static async updatePracticeArea(id: string, data: PracticeAreaInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_practice_areas')
        .update({
          name: data.name,
          description: data.description,
          key_services: data.key_services,
          is_featured: data.is_featured,
          display_order: data.display_order,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success("Praxisbereich aktualisiert");
    } catch (error: any) {
      console.error("Error updating practice area:", error);
      toast.error("Fehler beim Aktualisieren: " + error.message);
      throw error;
    }
  }

  static async deletePracticeArea(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_practice_areas')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success("Praxisbereich gelöscht");
    } catch (error: any) {
      console.error("Error deleting practice area:", error);
      toast.error("Fehler beim Löschen: " + error.message);
      throw error;
    }
  }

  // ==================== LAWYERS ====================

  static async addLawyer(firmId: string, data: LawyerInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_lawyers')
        .insert({
          law_firm_id: firmId,
          first_name: data.name.split(' ')[0] || data.name,
          last_name: data.name.split(' ').slice(1).join(' ') || '',
          title: data.title,
          seniority_level: data.seniority_level as any,
          years_experience: data.years_experience,
          email: data.email,
          phone: data.phone,
          photo_url: data.photo_url,
          bio: data.bio,
          practice_areas: data.practice_areas || [],
          bar_admissions: data.bar_admissions || [],
          languages: data.languages || [],
          hourly_rate: data.hourly_rate,
          is_featured: data.is_featured || false,
          display_order: data.display_order || 0,
        });

      if (error) throw error;
      toast.success("Anwalt hinzugefügt");
    } catch (error: any) {
      console.error("Error adding lawyer:", error);
      toast.error("Fehler beim Hinzufügen: " + error.message);
      throw error;
    }
  }

  static async updateLawyer(id: string, data: LawyerInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_lawyers')
        .update({
          first_name: data.name.split(' ')[0] || data.name,
          last_name: data.name.split(' ').slice(1).join(' ') || '',
          title: data.title,
          seniority_level: data.seniority_level as any,
          years_experience: data.years_experience,
          email: data.email,
          phone: data.phone,
          photo_url: data.photo_url,
          bio: data.bio,
          practice_areas: data.practice_areas,
          bar_admissions: data.bar_admissions,
          languages: data.languages,
          hourly_rate: data.hourly_rate,
          is_featured: data.is_featured,
          display_order: data.display_order,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success("Anwalt aktualisiert");
    } catch (error: any) {
      console.error("Error updating lawyer:", error);
      toast.error("Fehler beim Aktualisieren: " + error.message);
      throw error;
    }
  }

  static async deleteLawyer(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_lawyers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success("Anwalt gelöscht");
    } catch (error: any) {
      console.error("Error deleting lawyer:", error);
      toast.error("Fehler beim Löschen: " + error.message);
      throw error;
    }
  }

  // ==================== CASE STUDIES ====================

  static async addCaseStudy(firmId: string, data: CaseStudyInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_case_studies')
        .insert({
          law_firm_id: firmId,
          title: data.title,
          industry: data.industry,
          practice_area: data.practice_area,
          year: data.year,
          client_name: data.client_name,
          description: data.description,
          challenge: data.challenge,
          solution: data.solution,
          outcome: data.outcome,
          deal_value: data.deal_value,
          team_members: data.team_members || [],
          is_featured: data.is_featured || false,
        });

      if (error) throw error;
      toast.success("Referenz hinzugefügt");
    } catch (error: any) {
      console.error("Error adding case study:", error);
      toast.error("Fehler beim Hinzufügen: " + error.message);
      throw error;
    }
  }

  static async updateCaseStudy(id: string, data: CaseStudyInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_case_studies')
        .update({
          title: data.title,
          industry: data.industry,
          practice_area: data.practice_area,
          year: data.year,
          client_name: data.client_name,
          description: data.description,
          challenge: data.challenge,
          solution: data.solution,
          outcome: data.outcome,
          deal_value: data.deal_value,
          team_members: data.team_members,
          is_featured: data.is_featured,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success("Referenz aktualisiert");
    } catch (error: any) {
      console.error("Error updating case study:", error);
      toast.error("Fehler beim Aktualisieren: " + error.message);
      throw error;
    }
  }

  static async deleteCaseStudy(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_case_studies')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success("Referenz gelöscht");
    } catch (error: any) {
      console.error("Error deleting case study:", error);
      toast.error("Fehler beim Löschen: " + error.message);
      throw error;
    }
  }

  // ==================== AWARDS ====================

  static async addAward(firmId: string, data: AwardInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_awards')
        .insert({
          law_firm_id: firmId,
          award_name: data.award_name,
          awarding_body: data.awarding_body,
          category: data.category,
          year: data.year,
          rank: data.rank,
          description: data.description,
        });

      if (error) throw error;
      toast.success("Auszeichnung hinzugefügt");
    } catch (error: any) {
      console.error("Error adding award:", error);
      toast.error("Fehler beim Hinzufügen: " + error.message);
      throw error;
    }
  }

  static async updateAward(id: string, data: AwardInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_awards')
        .update({
          award_name: data.award_name,
          awarding_body: data.awarding_body,
          category: data.category,
          year: data.year,
          rank: data.rank,
          description: data.description,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success("Auszeichnung aktualisiert");
    } catch (error: any) {
      console.error("Error updating award:", error);
      toast.error("Fehler beim Aktualisieren: " + error.message);
      throw error;
    }
  }

  static async deleteAward(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_awards')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success("Auszeichnung gelöscht");
    } catch (error: any) {
      console.error("Error deleting award:", error);
      toast.error("Fehler beim Löschen: " + error.message);
      throw error;
    }
  }

  // ==================== THOUGHT LEADERSHIP ====================

  static async addThoughtLeadership(firmId: string, data: ThoughtLeadershipInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_thought_leadership')
        .insert({
          law_firm_id: firmId,
          type: data.type,
          title: data.title,
          description: data.description,
          authors: data.authors || [],
          published_date: data.published_date || new Date().toISOString(),
          url: data.url,
          file_url: data.file_url,
          thumbnail_url: data.thumbnail_url,
          tags: data.tags || [],
        });

      if (error) throw error;
      toast.success("Thought Leadership hinzugefügt");
    } catch (error: any) {
      console.error("Error adding thought leadership:", error);
      toast.error("Fehler beim Hinzufügen: " + error.message);
      throw error;
    }
  }

  static async updateThoughtLeadership(id: string, data: ThoughtLeadershipInput): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_thought_leadership')
        .update({
          type: data.type,
          title: data.title,
          description: data.description,
          authors: data.authors,
          published_date: data.published_date,
          url: data.url,
          file_url: data.file_url,
          thumbnail_url: data.thumbnail_url,
          tags: data.tags,
        })
        .eq('id', id);

      if (error) throw error;
      toast.success("Thought Leadership aktualisiert");
    } catch (error: any) {
      console.error("Error updating thought leadership:", error);
      toast.error("Fehler beim Aktualisieren: " + error.message);
      throw error;
    }
  }

  static async deleteThoughtLeadership(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('law_firm_thought_leadership')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success("Thought Leadership gelöscht");
    } catch (error: any) {
      console.error("Error deleting thought leadership:", error);
      toast.error("Fehler beim Löschen: " + error.message);
      throw error;
    }
  }
}
