import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface TimesheetItem {
  timesheet_code: string
  entry_date: string
  lawyer_name: string
  seniority_level: string
  narrative: string
  hours_worked: number
  hourly_rate: number
}

interface ImportRequest {
  mandate_id: string
  anbieter_id: string
  source_file_name: string
  items: TimesheetItem[]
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

    const requestData: ImportRequest = await req.json()
    const { mandate_id, anbieter_id, source_file_name, items } = requestData

    console.log(`📥 Starting import for mandate ${mandate_id}: ${items?.length || 0} items`)

    // Validation
    if (!mandate_id || !anbieter_id || !items || items.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Missing required fields: mandate_id, anbieter_id, or items' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Verify mandate exists
    const { data: mandate, error: mandateError } = await supabaseClient
      .from('mandates')
      .select('id, title')
      .eq('id', mandate_id)
      .single()

    if (mandateError || !mandate) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Mandate ${mandate_id} not found` 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      )
    }

    // Get all work packages with their timesheet codes
    const { data: workPackages, error: wpError } = await supabaseClient
      .from('mandate_work_packages')
      .select('id, timesheet_code')
      .eq('mandate_id', mandate_id)

    if (wpError) {
      console.error('Error fetching work packages:', wpError)
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Failed to fetch work packages' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    // Create lookup map for timesheet codes
    const timesheetCodeMap = new Map(
      (workPackages || [])
        .filter(wp => wp.timesheet_code)
        .map(wp => [wp.timesheet_code, wp.id])
    )

    console.log(`📋 Found ${timesheetCodeMap.size} work packages with timesheet codes`)

    // Create import batch
    const totalAmount = items.reduce((sum, item) => sum + (item.hours_worked * item.hourly_rate), 0)
    
    const { data: batch, error: batchError } = await supabaseClient
      .from('timesheet_import_batches')
      .insert({
        mandate_id,
        anbieter_id,
        import_date: new Date().toISOString(),
        source_file_name: source_file_name || 'API Import',
        total_items: items.length,
        total_billing_amount: totalAmount,
        status: 'pending'
      })
      .select()
      .single()

    if (batchError || !batch) {
      console.error('Error creating import batch:', batchError)
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Failed to create import batch' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    console.log(`📦 Created batch ${batch.id}`)

    // Process items in batches of 500
    const BATCH_SIZE = 500
    const errors: string[] = []
    const workPackagesUpdated = new Set<string>()
    let successfulItems = 0

    for (let i = 0; i < items.length; i += BATCH_SIZE) {
      const batchItems = items.slice(i, i + BATCH_SIZE)
      
      const itemsToInsert = batchItems.map(item => {
        const work_package_id = timesheetCodeMap.get(item.timesheet_code)
        
        if (!work_package_id) {
          errors.push(`Timesheet code "${item.timesheet_code}" not found in mandate work packages`)
          return null
        }

        workPackagesUpdated.add(work_package_id)

        return {
          mandate_id,
          anbieter_id,
          work_package_id,
          timesheet_code: item.timesheet_code,
          entry_date: item.entry_date,
          lawyer_name: item.lawyer_name,
          seniority_level: item.seniority_level,
          narrative: item.narrative,
          hours_worked: item.hours_worked,
          hourly_rate: item.hourly_rate,
          billing_amount: item.hours_worked * item.hourly_rate,
          currency: 'EUR',
          import_batch_id: batch.id,
          imported_at: new Date().toISOString()
        }
      }).filter(item => item !== null)

      if (itemsToInsert.length > 0) {
        const { error: insertError } = await supabaseClient
          .from('timesheet_items')
          .insert(itemsToInsert)

        if (insertError) {
          console.error('Error inserting timesheet items:', insertError)
          errors.push(`Batch insert failed: ${insertError.message}`)
        } else {
          successfulItems += itemsToInsert.length
          console.log(`✅ Inserted ${itemsToInsert.length} items (batch ${i / BATCH_SIZE + 1})`)
        }
      }
    }

    // Update batch status
    const finalStatus = errors.length === 0 ? 'completed' : 
                       successfulItems > 0 ? 'partial' : 'failed'

    await supabaseClient
      .from('timesheet_import_batches')
      .update({
        status: finalStatus,
        error_log: errors.length > 0 ? { errors } : null
      })
      .eq('id', batch.id)

    // Trigger WIP update for affected work packages
    console.log(`🔄 Triggering WIP updates for ${workPackagesUpdated.size} work packages`)
    
    // The database trigger will automatically update WIP totals
    // But we can also manually trigger the RPC for consistency
    try {
      await supabaseClient.rpc('update_mandate_wip_totals', {
        _mandate_id: mandate_id
      })
      console.log('✅ WIP totals updated')
    } catch (rpcError) {
      console.warn('WIP update RPC warning (may not exist):', rpcError)
      // Don't fail the import if RPC doesn't exist - trigger will handle it
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        batch_id: batch.id,
        total_items: items.length,
        successful_items: successfulItems,
        failed_items: items.length - successfulItems,
        total_amount: totalAmount,
        work_packages_updated: Array.from(workPackagesUpdated),
        errors: errors.length > 0 ? errors : undefined,
        status: finalStatus
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
