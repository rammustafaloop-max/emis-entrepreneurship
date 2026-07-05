import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { HandoverNote, Profile } from '@/types'
import HandoverAdmin from './HandoverAdmin'

interface HandoverNoteWithAuthor extends HandoverNote {
  author: Pick<Profile, 'full_name'>
}

export default async function AdminHandoverNotesPage() {
  const adminProfile = await requireAdmin()
  const supabase = createClient()

  const { data } = await supabase
    .from('handover_notes')
    .select('*, author:profiles!author_id(full_name)')
    .order('updated_at', { ascending: false })

  const notes = (data ?? []) as unknown as HandoverNoteWithAuthor[]

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Handover Notes</h1>
        <p className="text-slate-500 text-sm mt-1">
          Private notes for the incoming leadership team. Only admins can read or write these.
        </p>
      </div>
      <HandoverAdmin notes={notes} adminProfile={adminProfile as Profile} />
      {/* Note: only admins can see this page; middleware enforces admin role */}
    </div>
  )
}
