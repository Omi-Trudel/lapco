import { supabase } from "@/integrations/supabase/client";

/**
 * Service for comparing bid hourly rates against negotiated rate cards
 * Critical compliance feature for Aufwand/Cap billing types
 */
export class RateCardComparisonService {
  /**
   * Fetch rate card for a specific anbieter
   */
  static async fetchRateCardForAnbieter(
    anbieterId: string,
    matterType: string,
    jurisdiction: string,
    organizationId?: string
  ): Promise<Map<string, number>> {
    const rateCardMap = new Map<string, number>();

    try {
      const query = supabase
        .from('anbieter_rate_cards')
        .select('seniority_level, hourly_rate')
        .eq('anbieter_id', anbieterId)
        .eq('matter_type', matterType)
        .eq('jurisdiction', jurisdiction as any);

      // Prioritize organization-specific rate cards
      if (organizationId) {
        query.eq('organization_id', organizationId);
      }

      const { data, error } = await query;

      if (error) {
        console.warn('[RateCardComparisonService] fetch error', error);
        return rateCardMap;
      }

      (data || []).forEach(card => {
        if (card.seniority_level && card.hourly_rate !== null) {
          rateCardMap.set(card.seniority_level, card.hourly_rate);
        }
      });

      console.log('[RateCardComparisonService] rate card loaded', {
        anbieterId,
        matterType,
        jurisdiction,
        levels: Array.from(rateCardMap.keys())
      });

      return rateCardMap;
    } catch (error) {
      console.error('[RateCardComparisonService] fetch exception', error);
      return rateCardMap;
    }
  }

  /**
   * Compare bid rate with rate card
   * Returns: 'exact' | 'under' | 'over'
   */
  static compareRateWithCard(
    bidRate: number | null | undefined,
    cardRate: number | null | undefined
  ): 'exact' | 'under' | 'over' | null {
    if (bidRate == null || cardRate == null) return null;
    
    const bid = Number(bidRate);
    const card = Number(cardRate);
    
    if (isNaN(bid) || isNaN(card)) return null;
    
    if (bid === card) return 'exact';
    if (bid < card) return 'under';
    return 'over';
  }

  /**
   * Get Tailwind CSS color classes for comparison result
   */
  static getRateComparisonColor(comparisonResult: 'exact' | 'under' | 'over' | null): string {
    switch (comparisonResult) {
      case 'under':
        return 'text-success'; // Green for savings
      case 'over':
        return 'text-destructive'; // Red for overage (compliance issue)
      case 'exact':
      default:
        return 'text-foreground'; // Black for exact match or no comparison
    }
  }

  /**
   * Analyze all hourly rates for a work package against rate card
   */
  static analyzeWorkPackageRates(
    bidRates: Record<string, number>,
    rateCard: Map<string, number>
  ): Record<string, {
    bidRate: number;
    cardRate: number | null;
    comparison: 'exact' | 'under' | 'over' | null;
    color: string;
  }> {
    const analysis: Record<string, any> = {};

    Object.entries(bidRates).forEach(([seniorityLevel, bidRate]) => {
      const cardRate = rateCard.get(seniorityLevel) || null;
      const comparison = this.compareRateWithCard(bidRate, cardRate);
      const color = this.getRateComparisonColor(comparison);

      analysis[seniorityLevel] = {
        bidRate,
        cardRate,
        comparison,
        color
      };
    });

    return analysis;
  }
}
