import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    console.log('🔄 Starting daily WIP sync...')

    // Get all active mandates with status 'rfpd' (RFP'd/Active)
    const { data: mandates, error: mandatesError } = await supabaseClient
      .from('mandates')
      .select('id, title')
      .eq('status', 'rfpd')

    if (mandatesError) {
      console.error('Error fetching mandates:', mandatesError)
      return new Response(
        JSON.stringify({ 
          success: false,
          error: mandatesError.message 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    console.log(`📋 Found ${mandates?.length || 0} active mandates to sync`)

    const results = []
    let successCount = 0
    let failCount = 0

    for (const mandate of mandates || []) {
      try {
        console.log(`⚙️ Processing mandate: ${mandate.title} (${mandate.id})`)
        
        const { data, error: rpcError } = await supabaseClient.rpc('update_mandate_wip_totals', {
          _mandate_id: mandate.id
        })

        if (rpcError) {
          console.error(`❌ Error updating mandate ${mandate.id}:`, rpcError)
          failCount++
          results.push({
            mandate_id: mandate.id,
            mandate_title: mandate.title,
            success: false,
            error: rpcError.message
          })
        } else {
          console.log(`✅ Successfully updated mandate ${mandate.id}`)
          successCount++
          results.push({
            mandate_id: mandate.id,
            mandate_title: mandate.title,
            success: true
          })
        }
      } catch (error) {
        console.error(`❌ Unexpected error for mandate ${mandate.id}:`, error)
        failCount++
        results.push({
          mandate_id: mandate.id,
          mandate_title: mandate.title,
          success: false,
          error: error.message
        })
      }
    }

    console.log(`✨ Daily WIP sync completed: ${successCount} successful, ${failCount} failed`)

    return new Response(
      JSON.stringify({
        success: true,
        timestamp: new Date().toISOString(),
        processed: results.length,
        successful: successCount,
        failed: failCount,
        details: results
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('❌ Fatal error in daily WIP sync:', error)
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
