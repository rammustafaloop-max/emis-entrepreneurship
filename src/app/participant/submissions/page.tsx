import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth'
import { Submission, ParticipantNote } from '@/types'
import SubmissionsClient from './SubmissionsClient'

export default async function ParticipantSubmissionsPage() {
  const session = await requireAuth()
  const supabase = createClient()
  const userId = session.user.id

  const [submissionsRes, notesRes] = await Promise.all([
    supabase
      .from('submissions')
      .select('*')
      .eq('participant_id', userId)
      .order('created_at', { ascending: false }),
    (supabase.from('participant_notes') as any)  // eslint-disable-line @typescript-eslint/no-explicit-any
      .select('*')
      .eq('participant_id', userId)
      .eq('visibility', 'visible_to_participant'),
  ])

  const submissions = (submissionsRes.data as unknown as Submission[]) ?? []
  const allNotes    = (notesRes.data   as unknown as ParticipantNote[]) ?? []

  const submissionsWithNotes = submissions.map(s => ({
    ...s,
    notes: allNotes.filter((n: ParticipantNote) => n.participant_id === s.participant_id),
  }))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 mb-1">Submissions</h1>
        <p className="text-slate-500 text-sm">
          Submit your ideas and reflections here. Admins will review them and may leave feedback.
        </p>
      </div>
      <SubmissionsClient userId={userId} initialSubmissions={submissionsWithNotes} />
    </div>
  )
}
