import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useOrganizationContext } from '@/providers/OrganizationProvider';

export interface EligibleBidder {
  id: string;
  anbieter_id: string;
  anbieter_name: string;
  logo_url?: string;
}

export interface EligibleRFP {
  id: string;
  mandate_title: string;
  rfp_title: string;
  created_at: string;
  invitation_count: number;
  bidders: EligibleBidder[];
}

export function useEligibleRFPs() {
  const { activeOrgId } = useOrganizationContext();
  const [rfps, setRfps] = useState<EligibleRFP[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEligibleRFPs = async () => {
      if (!activeOrgId) {
        setRfps([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Query to find RFPs where ALL invitations have 'submitted' status
        const { data, error: queryError } = await supabase
          .from('rfps')
          .select(`
            id,
            zusammenfassung,
            created_at,
            mandates!rfps_mandate_id_fkey (
              id,
              title,
              organization_id
            ),
            rfp_invitations!inner (
              id,
              status,
              anbieter_id,
              anbieter:anbieter_id (
                id,
                name,
                logo_url
              )
            )
          `)
          .eq('mandates.organization_id', activeOrgId)
          .gte('rfp_invitations.status', 'submitted'); // Only get RFPs with submitted invitations

        if (queryError) throw queryError;

        // Filter RFPs where ALL invitations are submitted
        const eligibleRFPs: EligibleRFP[] = [];
        
        if (data) {
          for (const rfp of data) {
            const invitations = rfp.rfp_invitations || [];
            
            // Must have at least 2 invitations for competitive bidding
            if (invitations.length >= 2) {
              // Check if ALL invitations have 'submitted' status
              const allSubmitted = invitations.every(inv => inv.status === 'submitted');
              
              if (allSubmitted) {
                // Extract bidder details
                const bidders: EligibleBidder[] = invitations.map(inv => ({
                  id: inv.id,
                  anbieter_id: inv.anbieter_id,
                  anbieter_name: inv.anbieter?.name || 'Unknown Provider',
                  logo_url: inv.anbieter?.logo_url
                }));

                eligibleRFPs.push({
                  id: rfp.id,
                  mandate_title: rfp.mandates?.title || 'Unnamed Mandate',
                  rfp_title: rfp.zusammenfassung || `RFP ${rfp.id.slice(-8)}`,
                  created_at: rfp.created_at,
                  invitation_count: invitations.length,
                  bidders
                });
              }
            }
          }
        }

        setRfps(eligibleRFPs);
      } catch (err: any) {
        console.error('Failed to fetch eligible RFPs:', err);
        setError(err.message || 'Failed to load eligible RFPs');
      } finally {
        setLoading(false);
      }
    };

    fetchEligibleRFPs();
  }, [activeOrgId]);

  return { rfps, loading, error };
}