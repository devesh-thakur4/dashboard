'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Creator {
  id: string
  email: string | null
  full_name: string | null
  role: string
  created_at: string
}

export default function CreatorManagement() {
  const [creators, setCreators] = useState<Creator[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newCreatorEmail, setNewCreatorEmail] = useState('')
  const [newCreatorPassword, setNewCreatorPassword] = useState('')
  const [newCreatorName, setNewCreatorName] = useState('')
  const supabase = createClient()

  useEffect(() => {
    loadCreators()
  }, [])

  const loadCreators = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'creator')
      .order('created_at', { ascending: false })

    setCreators(data || [])
    setLoading(false)
  }

  const handleAddCreator = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/admin/create-creator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: newCreatorEmail,
          password: newCreatorPassword,
          full_name: newCreatorName,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setShowAddForm(false)
        setNewCreatorEmail('')
        setNewCreatorPassword('')
        setNewCreatorName('')
        loadCreators()
      } else {
        alert('Error creating creator: ' + (data.error || 'Unknown error'))
      }
    } catch (error: any) {
      alert('Error creating creator: ' + error.message)
    }
  }

  if (loading) {
    return <div className="text-gray-500">Loading creators...</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">All Creators</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
        >
          Add Creator
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Creator</h3>
          <form onSubmit={handleAddCreator} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={newCreatorEmail}
                onChange={(e) => setNewCreatorEmail(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={newCreatorPassword}
                onChange={(e) => setNewCreatorPassword(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                value={newCreatorName}
                onChange={(e) => setNewCreatorName(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
              >
                Create Creator
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {creators.map((creator) => (
            <li key={creator.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {creator.full_name || 'No name'}
                    </p>
                    <p className="text-sm text-gray-500">{creator.email}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    Joined {new Date(creator.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {creators.length === 0 && (
          <div className="px-4 py-6 text-center text-gray-500">
            No creators found.
          </div>
        )}
      </div>
    </div>
  )
}

