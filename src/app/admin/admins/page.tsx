import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { Profile } from '@/types'
import AdminsAdmin from './AdminsAdmin'

export default async function AdminAdminsPage() {
  const currentAdmin = await requireAdmin()
  const supabase = createClient()

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'admin')
    .order('full_name')

  const admins = (data ?? []) as Profile[]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Admin Management</h1>
        <p className="text-slate-500 text-sm mt-1">
          The first admins have their role set directly in the database. Use this page to add future leaders.
        </p>
      </div>
      <AdminsAdmin admins={admins} currentAdminId={currentAdmin.id} />
      {/* Note: first admins (Ram, Kenzo) have their role set manually in the database.
          New admins are added through this UI — never hardcoded. */}
    </div>
  )
}
