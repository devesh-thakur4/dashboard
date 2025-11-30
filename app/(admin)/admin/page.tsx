import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import SyncButton from '@/components/admin/SyncButton'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if user is admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  // Get stats
  const { count: creatorCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'creator')

  const { count: payoutCount } = await supabase
    .from('payouts')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')

  const { data: totalPayouts } = await supabase
    .from('payouts')
    .select('amount')
    .eq('status', 'paid')

  const totalPaid = totalPayouts?.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0) || 0

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">Manage creators and payouts</p>
        </div>
        <SyncButton />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">Total Creators</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">{creatorCount || 0}</dd>
            </dl>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">Pending Payouts</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">{payoutCount || 0}</dd>
            </dl>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">Total Paid</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">${totalPaid.toFixed(2)}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Link href="/admin/creators" className="block">
          <div className="bg-white overflow-hidden shadow rounded-lg p-6 hover:shadow-lg transition-shadow">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Manage Creators</h2>
            <p className="text-sm text-gray-500">View, add, and edit creator accounts</p>
          </div>
        </Link>
        <Link href="/admin/payouts" className="block">
          <div className="bg-white overflow-hidden shadow rounded-lg p-6 hover:shadow-lg transition-shadow">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Manage Payouts</h2>
            <p className="text-sm text-gray-500">Create and manage creator payouts</p>
          </div>
        </Link>
      </div>
    </div>
  )
}

