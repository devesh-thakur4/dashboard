import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { fetchInstagramInsights } from '@/lib/api/instagram'
import { fetchTikTokInsights } from '@/lib/api/tiktok'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if user is admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    // Get all active social accounts
    const { data: accounts, error: accountsError } = await supabase
      .from('social_accounts')
      .select('*')
      .eq('is_active', true)

    if (accountsError) {
      throw accountsError
    }

    if (!accounts || accounts.length === 0) {
      return NextResponse.json({ message: 'No active accounts to sync' })
    }

    const today = new Date().toISOString().split('T')[0]
    const results = []

    for (const account of accounts) {
      try {
        let insights: { engagement: number; reach: number; views: number }

        if (account.platform === 'instagram') {
          insights = await fetchInstagramInsights(account.access_token, account.platform_user_id)
        } else if (account.platform === 'tiktok') {
          insights = await fetchTikTokInsights(account.access_token)
        } else {
          continue
        }

        // Upsert analytics data
        const { error: upsertError } = await supabase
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
          results.push({ account_id: account.id, platform: account.platform, status: 'error' })
        } else {
          results.push({ account_id: account.id, platform: account.platform, status: 'success' })
        }
      } catch (error: any) {
        console.error(`Error syncing account ${account.id}:`, error)
        results.push({ account_id: account.id, platform: account.platform, status: 'error', error: error.message })
      }
    }

    return NextResponse.json({ message: 'Sync completed', results })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}




