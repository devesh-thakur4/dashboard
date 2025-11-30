import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get all active social accounts
    const { data: accounts, error: accountsError } = await supabaseClient
      .from('social_accounts')
      .select('*')
      .eq('is_active', true)

    if (accountsError) {
      throw accountsError
    }

    if (!accounts || accounts.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No active accounts to sync' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      )
    }

    const today = new Date().toISOString().split('T')[0]
    const results = []

    for (const account of accounts) {
      try {
        let insights: { engagement: number; reach: number; views: number }

        if (account.platform === 'instagram') {
          // Import Instagram API functions
          const instagramModule = await import('https://raw.githubusercontent.com/your-repo/instagram-api/main/mod.ts')
          insights = await instagramModule.fetchInstagramInsights(
            account.access_token,
            account.platform_user_id
          )
        } else if (account.platform === 'tiktok') {
          // Import TikTok API functions
          const tiktokModule = await import('https://raw.githubusercontent.com/your-repo/tiktok-api/main/mod.ts')
          insights = await tiktokModule.fetchTikTokInsights(account.access_token)
        } else {
          continue
        }

        // Upsert analytics data
        const { error: upsertError } = await supabaseClient
          .from('analytics_data')
          .upsert({
            user_id: account.user_id,
            social_account_id: account.id,
            platform: account.platform,
            date: today,
            engagement: insights.engagement,
            reach: insights.reach,
            views: insights.views,
          }, {
            onConflict: 'user_id,social_account_id,platform,date'
          })

        if (upsertError) {
          console.error(`Error upserting analytics for account ${account.id}:`, upsertError)
        } else {
          results.push({ account_id: account.id, platform: account.platform, status: 'success' })
        }
      } catch (error) {
        console.error(`Error syncing account ${account.id}:`, error)
        results.push({ account_id: account.id, platform: account.platform, status: 'error', error: error.message })
      }
    }

    return new Response(
      JSON.stringify({ message: 'Sync completed', results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})

