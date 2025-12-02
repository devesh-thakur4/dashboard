'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { format, parseISO } from 'date-fns'

interface AnalyticsData {
  date: string
  engagement: number
  reach: number
  views: number
  likes?: number
  comments?: number
  shares?: number
}

interface AnalyticsChartProps {
  data: AnalyticsData[]
  platform: 'instagram' | 'tiktok'
}

export default function AnalyticsChart({ data, platform }: AnalyticsChartProps) {
  const chartData = data.map(item => ({
    date: format(parseISO(item.date), 'MMM dd'),
    engagement: item.engagement || 0,
    reach: item.reach || 0,
    views: item.views || 0,
    likes: item.likes || 0,
    comments: item.comments || 0,
    shares: item.shares || 0,
  }))

  return (
    <div className="space-y-6">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="engagement" stroke="#8b5cf6" name="Engagement" />
          <Line type="monotone" dataKey="reach" stroke="#3b82f6" name="Reach" />
          <Line type="monotone" dataKey="views" stroke="#10b981" name="Views" />
        </LineChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500">Total Engagement</p>
          <p className="text-2xl font-semibold text-gray-900">
            {data.reduce((sum, item) => sum + (item.engagement || 0), 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500">Total Reach</p>
          <p className="text-2xl font-semibold text-gray-900">
            {data.reduce((sum, item) => sum + (item.reach || 0), 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500">Total Views</p>
          <p className="text-2xl font-semibold text-gray-900">
            {data.reduce((sum, item) => sum + (item.views || 0), 0).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  )
}




