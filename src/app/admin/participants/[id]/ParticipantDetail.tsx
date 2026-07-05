/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Profile, Submission, ParticipantNote } from '@/types'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Textarea from '@/components/ui/Textarea'
import Modal from '@/components/ui/Modal'

interface NoteWithAdmin extends ParticipantNote {
  admin: { full_name: string }
}

interface Props {
  profile: Profile
  submissions: Submission[]
  notes: NoteWithAdmin[]
  adminId: string
}

const statusVariant: Record<string, 'default' | 'success' | 'warning'> = {
  submitted: 'warning',
  reviewed: 'success',
}

export default function ParticipantDetail({ profile, submissions, notes: initialNotes, adminId }: Props) {
  const router = useRouter()
  const [notes, setNotes] = useState(initialNotes)
  const [modalOpen, setModalOpen] = useState(false)
  const [editNote, setEditNote] = useState<NoteWithAdmin | null>(null)
  const [content, setContent] = useState('')
  const [visibility, setVisibility] = useState<'private' | 'visible_to_participant'>('private')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'submissions' | 'notes'>('submissions')

  function openCreate() {
    setEditNote(null)
    setContent('')
    setVisibility('private')
    setModalOpen(true)
  }

  function openEdit(note: NoteWithAdmin) {
    setEditNote(note)
    setContent(note.content)
    setVisibility(note.visibility)
    setModalOpen(true)
  }

  async function handleSave() {
    if (!content.trim()) return
    setSaving(true)
    setError('')
    const supabase = createClient()

    if (editNote) {
      const { error: err } = await (supabase.from('participant_notes') as any).update({
        content: content.trim(),
        visibility,
      }).eq('id', editNote.id)
      if (err) { setError('Failed to save.'); setSaving(false); return }
      setNotes(prev => prev.map(n =>
        n.id === editNote.id ? { ...n, content: content.trim(), visibility } : n
      ))
    } else {
      const { data, error: err } = await (supabase.from('participant_notes') as any).insert({
        participant_id: profile.id,
        admin_id: adminId,
        content: content.trim(),
        visibility,
      }).select('*, admin:profiles!admin_id(full_name)').single()
      if (err) { setError('Failed to save.'); setSaving(false); return }
      setNotes(prev => [data as NoteWithAdmin, ...prev])
    }

    setSaving(false)
    setModalOpen(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (deletingId !== id) { setDeletingId(id); return }
    const supabase = createClient()
    await (supabase.from('participant_notes') as any).delete().eq('id', id)
    setNotes(prev => prev.filter(n => n.id !== id))
    setDeletingId(null)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Profile header */}
      <Card className="flex items-center gap-5">
        {profile.profile_picture_url ? (
          <Image
            src={profile.profile_picture_url}
            alt={profile.full_name}
            width={64}
            height={64}
            className="w-16 h-16 rounded-2xl object-cover bg-slate-100 shrink-0"
            unoptimized
          />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-navy-100 flex items-center justify-center text-2xl font-bold text-navy-700 shrink-0">
            {profile.full_name[0]}
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold text-navy-900">{profile.full_name}</h1>
            {profile.role === 'admin' && <Badge variant="info">Admin</Badge>}
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            {profile.class_or_grade ?? '—'} · Cohort {profile.cohort_year} · Joined {new Date(profile.created_at).toLocaleDateString()}
          </p>
          {profile.bio && <p className="text-sm text-slate-600 mt-2">{profile.bio}</p>}
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {(['submissions', 'notes'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium transition-colors -mb-px border-b-2 ${
              tab === t
                ? 'border-navy-900 text-navy-900'
                : 'border-transparent text-slate-500 hover:text-navy-700'
            }`}
          >
            {t === 'submissions' ? `Submissions (${submissions.length})` : `Notes (${notes.length})`}
          </button>
        ))}
      </div>

      {/* Submissions tab */}
      {tab === 'submissions' && (
        <div className="flex flex-col gap-3">
          {submissions.length === 0 ? (
            <Card><p className="text-slate-400 text-sm text-center py-4">No submissions yet.</p></Card>
          ) : (
            submissions.map(s => (
              <Card key={s.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-navy-900">{s.title}</h3>
                  <Badge variant={statusVariant[s.status] ?? 'default'}>{s.status}</Badge>
                </div>
                {s.problem && (
                  <div><p className="text-xs font-medium text-slate-500 mb-0.5">Problem</p><p className="text-sm text-slate-700">{s.problem}</p></div>
                )}
                {s.solution && (
                  <div><p className="text-xs font-medium text-slate-500 mb-0.5">Solution</p><p className="text-sm text-slate-700">{s.solution}</p></div>
                )}
                {s.target_market && (
                  <div><p className="text-xs font-medium text-slate-500 mb-0.5">Target market</p><p className="text-sm text-slate-700">{s.target_market}</p></div>
                )}
                {s.reflection && (
                  <div><p className="text-xs font-medium text-slate-500 mb-0.5">Reflection</p><p className="text-sm text-slate-700">{s.reflection}</p></div>
                )}
                <p className="text-xs text-slate-400">{new Date(s.created_at).toLocaleDateString()}</p>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Notes tab */}
      {tab === 'notes' && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={openCreate}>Add note</Button>
          </div>
          {notes.length === 0 ? (
            <Card><p className="text-slate-400 text-sm text-center py-4">No notes yet.</p></Card>
          ) : (
            notes.map(note => (
              <Card key={note.id} className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-slate-700 flex-1">{note.content}</p>
                  <div className="flex gap-1 shrink-0">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(note)}>Edit</Button>
                    <Button
                      size="sm"
                      variant={deletingId === note.id ? 'danger' : 'ghost'}
                      onClick={() => handleDelete(note.id)}
                    >
                      {deletingId === note.id ? 'Confirm?' : 'Delete'}
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={note.visibility === 'visible_to_participant' ? 'info' : 'default'}>
                    {note.visibility === 'visible_to_participant' ? 'Visible to participant' : 'Private'}
                  </Badge>
                  <span className="text-xs text-slate-400">by {note.admin.full_name} · {new Date(note.created_at).toLocaleDateString()}</span>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Note modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editNote ? 'Edit note' : 'Add note'}>
        <div className="flex flex-col gap-4">
          <Textarea
            id="note-content"
            label="Note"
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={4}
            placeholder="Write your note here…"
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-navy-800">Visibility</label>
            <select
              value={visibility}
              onChange={e => setVisibility(e.target.value as typeof visibility)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:outline-none focus:border-navy-600 focus:ring-2 focus:ring-navy-200"
            >
              <option value="private">Private (admins only)</option>
              <option value="visible_to_participant">Visible to participant</option>
            </select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !content.trim()}>
              {saving ? 'Saving…' : 'Save note'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
