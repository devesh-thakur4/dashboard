'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface SocialAccount {
  id: string
  platform: 'instagram' | 'tiktok'
  username: string | null
  is_active: boolean
  connected_at: string
}

interface SocialAccountsProps {
  userId: string
}

export default function SocialAccounts({ userId }: SocialAccountsProps) {
  const [accounts, setAccounts] = useState<SocialAccount[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadAccounts()
  }, [userId])

  const loadAccounts = async () => {
    const { data } = await supabase
      .from('social_accounts')
      .select('*')
      .eq('user_id', userId)
      .order('connected_at', { ascending: false })

    setAccounts(data || [])
    setLoading(false)
  }

  const handleConnect = (platform: 'instagram' | 'tiktok') => {
    window.location.href = `/api/auth/${platform}/connect`
  }

  const handleDisconnect = async (accountId: string) => {
    const { error } = await supabase
      .from('social_accounts')
      .update({ is_active: false })
      .eq('id', accountId)

    if (!error) {
      loadAccounts()
    }
  }

  if (loading) {
    return <div className="text-gray-500">Loading accounts...</div>
  }

  const instagramAccount = accounts.find(a => a.platform === 'instagram' && a.is_active)
  const tiktokAccount = accounts.find(a => a.platform === 'tiktok' && a.is_active)

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Connected Accounts</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-pink-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Instagram</p>
                {instagramAccount ? (
                  <p className="text-sm text-gray-500">@{instagramAccount.username || 'Connected'}</p>
                ) : (
                  <p className="text-sm text-gray-500">Not connected</p>
                )}
              </div>
            </div>
            {instagramAccount ? (
              <button
                onClick={() => handleDisconnect(instagramAccount.id)}
                className="text-sm text-red-600 hover:text-red-700"
              >
                Disconnect
              </button>
            ) : (
              <button
                onClick={() => handleConnect('instagram')}
                className="px-4 py-2 bg-pink-600 text-white text-sm font-medium rounded-md hover:bg-pink-700"
              >
                Connect
              </button>
            )}
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-black" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">TikTok</p>
                {tiktokAccount ? (
                  <p className="text-sm text-gray-500">@{tiktokAccount.username || 'Connected'}</p>
                ) : (
                  <p className="text-sm text-gray-500">Not connected</p>
                )}
              </div>
            </div>
            {tiktokAccount ? (
              <button
                onClick={() => handleDisconnect(tiktokAccount.id)}
                className="text-sm text-red-600 hover:text-red-700"
              >
                Disconnect
              </button>
            ) : (
              <button
                onClick={() => handleConnect('tiktok')}
                className="px-4 py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800"
              >
                Connect
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}




