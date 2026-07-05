/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Submission, Profile, SubmissionStatus } from '@/types'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Input from '@/components/ui/Input'

interface SubmissionWithParticipant extends Omit<Submission, 'participant'> {
  participant: Pick<Profile, 'full_name' | 'class_or_grade' | 'cohort_year'>
}

interface Props {
  submissions: SubmissionWithParticipant[]
}

const statusVariant: Record<SubmissionStatus, 'warning' | 'success'> = {
  submitted: 'warning',
  reviewed: 'success',
}

export default function SubmissionsAdmin({ submissions: initial }: Props) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const filtered = query.trim()
    ? items.filter(s =>
        s.title.toLowerCase().includes(query.toLowerCase()) ||
        s.participant.full_name.toLowerCase().includes(query.toLowerCase())
      )
    : items

  // Future: send an email notification to the participant when their submission is marked reviewed (v2)
  async function handleToggleStatus(s: SubmissionWithParticipant) {
    setTogglingId(s.id)
    const newStatus: SubmissionStatus = s.status === 'submitted' ? 'reviewed' : 'submitted'
    const supabase = createClient()
    const { error } = await (supabase.from('submissions') as any) // eslint-disable-line @typescript-eslint/no-explicit-any
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', s.id)
    if (!error) {
      setItems(prev => prev.map(i => i.id === s.id ? { ...i, status: newStatus } : i))
      router.refresh()
    }
    setTogglingId(null)
  }

  const reviewed = filtered.filter(s => s.status === 'reviewed').length

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Input
          id="sub-search"
          placeholder="Search by title or participant…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="max-w-sm"
        />
        <p className="text-sm text-slate-500">
          {reviewed} / {filtered.length} reviewed
        </p>
      </div>

      {filtered.length === 0 ? (
        <Card><p className="text-slate-400 text-sm text-center py-8">No submissions match.</p></Card>
      ) : (
        filtered.map(s => (
          <Card key={s.id} padded={false} className="overflow-hidden">
            <div
              className="p-4 flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
              onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <h3 className="font-semibold text-navy-900">{s.title}</h3>
                  <Badge variant={statusVariant[s.status]}>{s.status}</Badge>
                </div>
                <p className="text-xs text-slate-500">
                  <Link
                    href={`/admin/participants/${s.participant_id}`}
                    className="hover:text-navy-700"
                    onClick={e => e.stopPropagation()}
                  >
                    {s.participant.full_name}
                  </Link>
                  {s.participant.class_or_grade ? ` · ${s.participant.class_or_grade}` : ''}
                  {' · '}{new Date(s.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant={s.status === 'reviewed' ? 'ghost' : 'secondary'}
                  disabled={togglingId === s.id}
                  onClick={e => { e.stopPropagation(); handleToggleStatus(s) }}
                >
                  {togglingId === s.id ? '…' : s.status === 'reviewed' ? 'Unmark' : 'Mark reviewed'}
                </Button>
                <svg
                  className={`w-4 h-4 text-slate-400 transition-transform ${expandedId === s.id ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {expandedId === s.id && (
              <div className="px-4 pb-4 pt-0 border-t border-slate-100 flex flex-col gap-3">
                {s.problem && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-0.5">Problem</p>
                    <p className="text-sm text-slate-700">{s.problem}</p>
                  </div>
                )}
                {s.solution && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-0.5">Solution</p>
                    <p className="text-sm text-slate-700">{s.solution}</p>
                  </div>
                )}
                {s.target_market && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-0.5">Target market</p>
                    <p className="text-sm text-slate-700">{s.target_market}</p>
                  </div>
                )}
                {s.reflection && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-0.5">Reflection</p>
                    <p className="text-sm text-slate-700">{s.reflection}</p>
                  </div>
                )}
              </div>
            )}
          </Card>
        ))
      )}
    </div>
  )
}
