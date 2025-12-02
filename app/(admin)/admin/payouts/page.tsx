import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PayoutManagement from '@/components/admin/PayoutManagement'

export default async function AdminPayoutsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Payouts</h1>
        <p className="mt-1 text-sm text-gray-500">Create and manage creator payouts</p>
      </div>
      <PayoutManagement adminId={user.id} />
    </div>
  )
}




