'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'

interface Payout {
  id: string
  user_id: string
  amount: number
  currency: string
  status: string
  scheduled_date: string | null
  paid_date: string | null
  description: string | null
  created_at: string
  profiles: {
    email: string | null
    full_name: string | null
  } | null
}

interface PayoutManagementProps {
  adminId: string
}

export default function PayoutManagement({ adminId }: PayoutManagementProps) {
  const [payouts, setPayouts] = useState<Payout[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [creators, setCreators] = useState<{ id: string; email: string | null; full_name: string | null }[]>([])
  const [newPayout, setNewPayout] = useState({
    user_id: '',
    amount: '',
    currency: 'USD',
    description: '',
    scheduled_date: '',
    status: 'pending',
  })
  const supabase = createClient()

  useEffect(() => {
    loadPayouts()
    loadCreators()
  }, [])

  const loadCreators = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .eq('role', 'creator')

    setCreators(data || [])
  }

  const loadPayouts = async () => {
    const { data } = await supabase
      .from('payouts')
      .select(`
        *,
        profiles:user_id (
          email,
          full_name
        )
      `)
      .order('created_at', { ascending: false })

    setPayouts(data || [])
    setLoading(false)
  }

  const handleAddPayout = async (e: React.FormEvent) => {
    e.preventDefault()

    const { error } = await supabase
      .from('payouts')
      .insert({
        ...newPayout,
        amount: parseFloat(newPayout.amount),
        created_by: adminId,
      })

    if (error) {
      alert('Error creating payout: ' + error.message)
    } else {
      setShowAddForm(false)
      setNewPayout({
        user_id: '',
        amount: '',
        currency: 'USD',
        description: '',
        scheduled_date: '',
        status: 'pending',
      })
      loadPayouts()
    }
  }

  const handleUpdateStatus = async (payoutId: string, newStatus: string) => {
    const updateData: any = { status: newStatus }
    
    if (newStatus === 'paid') {
      updateData.paid_date = new Date().toISOString().split('T')[0]
    }

    const { error } = await supabase
      .from('payouts')
      .update(updateData)
      .eq('id', payoutId)

    if (error) {
      alert('Error updating payout: ' + error.message)
    } else {
      loadPayouts()
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800'
      case 'approved':
        return 'bg-blue-100 text-blue-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return <div className="text-gray-500">Loading payouts...</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">All Payouts</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
        >
          Create Payout
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Payout</h3>
          <form onSubmit={handleAddPayout} className="space-y-4">
            <div>
              <label htmlFor="creator" className="block text-sm font-medium text-gray-700">
                Creator
              </label>
              <select
                id="creator"
                value={newPayout.user_id}
                onChange={(e) => setNewPayout({ ...newPayout, user_id: e.target.value })}
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Select a creator</option>
                {creators.map((creator) => (
                  <option key={creator.id} value={creator.id}>
                    {creator.full_name || creator.email}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
                  Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="amount"
                  value={newPayout.amount}
                  onChange={(e) => setNewPayout({ ...newPayout, amount: e.target.value })}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
                  Currency
                </label>
                <select
                  id="currency"
                  value={newPayout.currency}
                  onChange={(e) => setNewPayout({ ...newPayout, currency: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <input
                type="text"
                id="description"
                value={newPayout.description}
                onChange={(e) => setNewPayout({ ...newPayout, description: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="scheduled_date" className="block text-sm font-medium text-gray-700">
                Scheduled Date
              </label>
              <input
                type="date"
                id="scheduled_date"
                value={newPayout.scheduled_date}
                onChange={(e) => setNewPayout({ ...newPayout, scheduled_date: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
              >
                Create Payout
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
          {payouts.map((payout) => (
            <li key={payout.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      ${parseFloat(payout.amount.toString()).toFixed(2)} {payout.currency}
                    </p>
                    <p className="text-sm text-gray-500">
                      {payout.profiles?.full_name || payout.profiles?.email || 'Unknown creator'}
                    </p>
                    {payout.description && (
                      <p className="text-sm text-gray-500">{payout.description}</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      {payout.scheduled_date && (
                        <p className="text-sm text-gray-500">
                          Scheduled: {format(new Date(payout.scheduled_date), 'MMM dd, yyyy')}
                        </p>
                      )}
                      {payout.paid_date && (
                        <p className="text-sm text-gray-500">
                          Paid: {format(new Date(payout.paid_date), 'MMM dd, yyyy')}
                        </p>
                      )}
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payout.status)}`}>
                      {payout.status}
                    </span>
                    {payout.status === 'pending' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleUpdateStatus(payout.id, 'approved')}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(payout.id, 'paid')}
                          className="text-sm text-green-600 hover:text-green-700"
                        >
                          Mark Paid
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(payout.id, 'cancelled')}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                    {payout.status === 'approved' && (
                      <button
                        onClick={() => handleUpdateStatus(payout.id, 'paid')}
                        className="text-sm text-green-600 hover:text-green-700"
                      >
                        Mark Paid
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {payouts.length === 0 && (
          <div className="px-4 py-6 text-center text-gray-500">
            No payouts found.
          </div>
        )}
      </div>
    </div>
  )
}




