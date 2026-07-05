import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { Submission, Profile } from '@/types'
import SubmissionsAdmin from './SubmissionsAdmin'

interface SubmissionWithParticipant extends Omit<Submission, 'participant'> {
  participant: Pick<Profile, 'full_name' | 'class_or_grade' | 'cohort_year'>
}

export default async function AdminSubmissionsPage() {
  await requireAdmin()
  const supabase = createClient()

  const { data } = await supabase
    .from('submissions')
    .select('*, participant:profiles!participant_id(full_name, class_or_grade, cohort_year)')
    .order('created_at', { ascending: false })

  const submissions = (data ?? []) as unknown as SubmissionWithParticipant[]

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-navy-900">Submissions</h1>
      <SubmissionsAdmin submissions={submissions} />
    </div>
  )
}
