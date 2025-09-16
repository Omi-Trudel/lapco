export interface Specialty {
  id: string;
  name: string;
  category?: string;
}

export interface Provider {
  id: string;
  name: string;
  logo_url?: string;
  description?: string;
  size_desc?: string;
  category?: any;
  specialties: Specialty[];
  afa_rate: number;
  mandate_count: number;
  ansprechpartner?: string;
  invited_count?: number;
  participated_count?: number;
  won_count?: number;
}

export interface Rating {
  id: string;
  anbieter_id: string;
  category: string;
  stars: number;
  comment?: string;
}

export interface Benchmark {
  category: string;
  average_stars: number;
  peer_group_avg?: number;
}

export interface RatingCriteria {
  name: string;
  weight: number;
  is_active: boolean;
}