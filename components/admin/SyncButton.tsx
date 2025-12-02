'use client'

import { useState } from 'react'

export default function SyncButton() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const handleSync = async () => {
    setLoading(true)
    setMessage(null)

    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
      })

      const data = await response.json()

      if (response.ok) {
        setMessage(`Sync completed: ${data.results?.length || 0} accounts processed`)
      } else {
        setMessage(`Error: ${data.error || 'Failed to sync'}`)
      }
    } catch (error: any) {
      setMessage(`Error: ${error.message}`)
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(null), 5000)
    }
  }

  return (
    <div className="flex items-center space-x-3">
      {message && (
        <span className={`text-sm ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
          {message}
        </span>
      )}
      <button
        onClick={handleSync}
        disabled={loading}
        className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Syncing...' : 'Sync Social Data'}
      </button>
    </div>
  )
}




