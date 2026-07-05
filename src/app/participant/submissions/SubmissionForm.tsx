'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'

interface Props {
  userId: string
  onSubmitted: () => void
}

export default function SubmissionForm({ userId, onSubmitted }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [title, setTitle]             = useState('')
  const [problem, setProblem]         = useState('')
  const [solution, setSolution]       = useState('')
  const [targetMarket, setTargetMarket] = useState('')
  const [reflection, setReflection]   = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const payload = {
      participant_id: userId,
      title: title.trim(),
      problem:       problem.trim()       || null,
      solution:      solution.trim()      || null,
      target_market: targetMarket.trim()  || null,
      reflection:    reflection.trim()    || null,
    }
    const { error: err } = await (supabase.from('submissions') as any).insert(payload) // eslint-disable-line @typescript-eslint/no-explicit-any
    if (err) {
      setError('Failed to submit — please try again.')
      setLoading(false)
      return
    }
    setTitle(''); setProblem(''); setSolution(''); setTargetMarket(''); setReflection('')
    setOpen(false)
    setLoading(false)
    onSubmitted()
  }

  if (!open) {
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        + New submission
      </Button>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-bold text-navy-900 text-lg">New Submission</h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-slate-400 hover:text-slate-600 text-sm"
        >
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          id="title"
          label="Title *"
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Name your idea or reflection"
          required
        />
        <Textarea
          id="problem"
          label="What problem are you solving?"
          value={problem}
          onChange={e => setProblem(e.target.value)}
          placeholder="Describe the problem or need you've identified…"
          rows={3}
        />
        <Textarea
          id="solution"
          label="What's your proposed solution?"
          value={solution}
          onChange={e => setSolution(e.target.value)}
          placeholder="How would you address this problem?…"
          rows={3}
        />
        <Textarea
          id="targetMarket"
          label="Who is this for?"
          value={targetMarket}
          onChange={e => setTargetMarket(e.target.value)}
          placeholder="Describe your target users or customers…"
          rows={2}
        />
        <Textarea
          id="reflection"
          label="What have you learned so far?"
          value={reflection}
          onChange={e => setReflection(e.target.value)}
          placeholder="Any insights, pivots, or lessons from working on this…"
          rows={3}
        />
        {/* Future: file upload support can attach here (v2) */}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Submitting…' : 'Submit'}
          </Button>
        </div>
      </form>
    </div>
  )
}
