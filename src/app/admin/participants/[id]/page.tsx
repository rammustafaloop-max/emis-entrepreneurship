import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { Profile, Submission, ParticipantNote } from '@/types'
import ParticipantDetail from './ParticipantDetail'

interface NoteWithAdmin extends ParticipantNote {
  admin: { full_name: string }
}

export default async function AdminParticipantDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const adminProfile = await requireAdmin()
  const supabase = createClient()

  const [{ data: profile }, { data: submissions }, { data: notes }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', params.id).single(),
    supabase.from('submissions').select('*').eq('participant_id', params.id).order('created_at', { ascending: false }),
    supabase
      .from('participant_notes')
      .select('*, admin:profiles!admin_id(full_name)')
      .eq('participant_id', params.id)
      .order('created_at', { ascending: false }),
  ])

  if (!profile) notFound()

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/participants" className="hover:text-navy-700">Participants</Link>
        <span>/</span>
        <span className="text-navy-900 font-medium">{(profile as Profile).full_name}</span>
      </div>

      <ParticipantDetail
        profile={profile as Profile}
        submissions={(submissions ?? []) as Submission[]}
        notes={(notes ?? []) as NoteWithAdmin[]}
        adminId={adminProfile.id}
      />
    </div>
  )
}
