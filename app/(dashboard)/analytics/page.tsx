import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AnalyticsChart from '@/components/dashboard/AnalyticsChart'

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get analytics data for last 30 days
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const { data: analytics } = await supabase
    .from('analytics_data')
    .select(`
      *,
      social_accounts (
        platform,
        username
      )
    `)
    .eq('user_id', user.id)
    .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
    .order('date', { ascending: true })

  // Group by platform
  const instagramData = analytics?.filter(a => a.social_accounts?.platform === 'instagram') || []
  const tiktokData = analytics?.filter(a => a.social_accounts?.platform === 'tiktok') || []

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-1 text-sm text-gray-500">Detailed performance insights and trends</p>
      </div>

      <div className="space-y-6">
        {instagramData.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Instagram Analytics</h2>
            <AnalyticsChart data={instagramData} platform="instagram" />
          </div>
        )}

        {tiktokData.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">TikTok Analytics</h2>
            <AnalyticsChart data={tiktokData} platform="tiktok" />
          </div>
        )}

        {analytics?.length === 0 && (
          <div className="bg-white shadow rounded-lg p-6 text-center">
            <p className="text-gray-500">No analytics data available. Connect your social accounts to start tracking.</p>
          </div>
        )}
      </div>
    </div>
  )
}




