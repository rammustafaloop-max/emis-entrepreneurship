import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth'
import { Profile } from '@/types'
import { Card } from '@/components/ui/Card'
import ProfileForm from './ProfileForm'

export default async function ParticipantProfilePage() {
  const session = await requireAuth()
  const supabase = createClient()

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single()

  const profile = data as Profile | null

  if (!profile) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Could not load your profile. Please refresh the page.</p>
      </div>
    )
  }

  return (
    <div className="max-w-xl flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 mb-1">Profile</h1>
        <p className="text-slate-500 text-sm">Update your name, bio, and profile picture.</p>
      </div>
      <Card>
        <ProfileForm profile={profile} />
      </Card>
      {/* Future: team_id and team membership display can go here (v2) */}
    </div>
  )
}
