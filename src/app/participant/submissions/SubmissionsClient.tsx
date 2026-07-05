'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Submission, ParticipantNote } from '@/types'
import Badge from '@/components/ui/Badge'
import SubmissionForm from './SubmissionForm'

type SubmissionWithNotes = Submission & { notes: ParticipantNote[] }

interface Props {
  userId:             string
  initialSubmissions: SubmissionWithNotes[]
}

const STATUS_VARIANT = { submitted: 'default', reviewed: 'success' } as const
const STATUS_LABEL   = { submitted: 'Submitted', reviewed: 'Reviewed' }

function SubmissionDetail({ sub }: { sub: SubmissionWithNotes }) {
  const [open, setOpen] = useState(false)
  const date = new Date(sub.created_at).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Summary row */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full text-left px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-navy-900 truncate">{sub.title}</p>
          <p className="text-xs text-slate-400 mt-0.5">{date}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Badge variant={STATUS_VARIANT[sub.status]}>{STATUS_LABEL[sub.status]}</Badge>
          <span className="text-slate-400 text-sm">{open ? '▲' : '▼'}</span>
        </div>
      </button>

      {/* Expanded detail */}
      {open && (
        <div className="border-t border-slate-100 px-6 py-5 flex flex-col gap-5">
          {[
            { label: 'Problem', value: sub.problem },
            { label: 'Solution', value: sub.solution },
            { label: 'Target market', value: sub.target_market },
            { label: 'Reflection', value: sub.reflection },
          ].filter(f => f.value).map(f => (
            <div key={f.label}>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{f.label}</p>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{f.value}</p>
            </div>
          ))}

          {/* Visible admin feedback */}
          {sub.notes.length > 0 && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Feedback from admin</p>
              {sub.notes.map(note => (
                <p key={note.id} className="text-sm text-amber-900 leading-relaxed">
                  {note.content}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function SubmissionsClient({ userId, initialSubmissions }: Props) {
  const [submissions, setSubmissions] = useState(initialSubmissions)

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('submissions')
      .select('*')
      .eq('participant_id', userId)
      .order('created_at', { ascending: false })
    const subs = (data as unknown as Submission[]) ?? []

    // fetch visible notes for each submission
    const notesRes = await (supabase
      .from('participant_notes') as any)  // eslint-disable-line @typescript-eslint/no-explicit-any
      .select('*')
      .eq('participant_id', userId)
      .eq('visibility', 'visible_to_participant')
    const allNotes = (notesRes.data as ParticipantNote[]) ?? []

    setSubmissions(
      subs.map(s => ({
        ...s,
        notes: allNotes.filter(n => n.participant_id === s.participant_id),
      }))
    )
  }, [userId])

  return (
    <div className="flex flex-col gap-6">
      <SubmissionForm userId={userId} onSubmitted={refresh} />

      {submissions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-slate-500 font-medium">No submissions yet.</p>
          <p className="text-slate-400 text-sm mt-1">
            Use the form above to submit your first idea or reflection.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {submissions.map(sub => (
            <SubmissionDetail key={sub.id} sub={sub} />
          ))}
        </div>
      )}
    </div>
  )
}
