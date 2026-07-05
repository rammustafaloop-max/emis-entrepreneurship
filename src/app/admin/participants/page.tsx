import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { Profile } from '@/types'
import ParticipantsList from './ParticipantsList'

export default async function AdminParticipantsPage() {
  await requireAdmin()
  const supabase = createClient()

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .order('full_name')

  const profiles = (data ?? []) as Profile[]

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-navy-900">Participants</h1>
      <ParticipantsList profiles={profiles} />
      {/* Future: points/badges column can plug in here (v2) */}
    </div>
  )
}
