import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { format } from 'date-fns'

export default async function PayoutsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: payouts } = await supabase
    .from('payouts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const upcomingPayouts = payouts?.filter(p => p.status === 'pending' || p.status === 'approved') || []
  const pastPayouts = payouts?.filter(p => p.status === 'paid') || []

  const totalEarned = pastPayouts.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0)
  const pendingAmount = upcomingPayouts.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0)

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

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Payouts</h1>
        <p className="mt-1 text-sm text-gray-500">Track your earnings and upcoming payments</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">Total Earned</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">
                ${totalEarned.toFixed(2)}
              </dd>
            </dl>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">Pending Payouts</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">
                ${pendingAmount.toFixed(2)}
              </dd>
            </dl>
          </div>
        </div>
      </div>

      {upcomingPayouts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Upcoming Payouts</h2>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {upcomingPayouts.map((payout) => (
                <li key={payout.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            ${parseFloat(payout.amount.toString()).toFixed(2)} {payout.currency}
                          </p>
                          {payout.description && (
                            <p className="text-sm text-gray-500">{payout.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {payout.scheduled_date && (
                          <p className="text-sm text-gray-500">
                            Scheduled: {format(new Date(payout.scheduled_date), 'MMM dd, yyyy')}
                          </p>
                        )}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payout.status)}`}>
                          {payout.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Payment History</h2>
        {pastPayouts.length > 0 ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {pastPayouts.map((payout) => (
                <li key={payout.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            ${parseFloat(payout.amount.toString()).toFixed(2)} {payout.currency}
                          </p>
                          {payout.description && (
                            <p className="text-sm text-gray-500">{payout.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {payout.paid_date && (
                          <p className="text-sm text-gray-500">
                            Paid: {format(new Date(payout.paid_date), 'MMM dd, yyyy')}
                          </p>
                        )}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payout.status)}`}>
                          {payout.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg p-6 text-center">
            <p className="text-gray-500">No payment history available.</p>
          </div>
        )}
      </div>
    </div>
  )
}




