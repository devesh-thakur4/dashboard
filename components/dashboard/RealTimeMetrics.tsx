'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface RealTimeMetricsProps {
  userId: string
}

export default function RealTimeMetrics({ userId }: RealTimeMetricsProps) {
  const [metrics, setMetrics] = useState({
    engagement: 0,
    reach: 0,
    views: 0,
  })

  useEffect(() => {
    const supabase = createClient()

    // Subscribe to real-time changes in analytics_data
    const channel = supabase
      .channel('analytics-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'analytics_data',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          // Reload metrics when data changes
          loadLatestMetrics()
        }
      )
      .subscribe()

    loadLatestMetrics()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  const loadLatestMetrics = async () => {
    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]

    const { data } = await supabase
      .from('analytics_data')
      .select('engagement, reach, views')
      .eq('user_id', userId)
      .eq('date', today)

    if (data && data.length > 0) {
      const totals = data.reduce(
        (acc, item) => ({
          engagement: acc.engagement + (item.engagement || 0),
          reach: acc.reach + (item.reach || 0),
          views: acc.views + (item.views || 0),
        }),
        { engagement: 0, reach: 0, views: 0 }
      )
      setMetrics(totals)
    }
  }

  return (
    <div className="text-sm text-gray-500">
      <span className="inline-flex items-center">
        <span className="relative flex h-2 w-2 mr-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
        Live updates enabled
      </span>
    </div>
  )
}




