/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { HandoverNote, Profile } from '@/types'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'
import Modal from '@/components/ui/Modal'

interface HandoverNoteWithAuthor extends HandoverNote {
  author: Pick<Profile, 'full_name'>
}

interface Props {
  notes: HandoverNoteWithAuthor[]
  adminProfile: Profile
}

export default function HandoverAdmin({ notes: initial, adminProfile }: Props) {
  const router = useRouter()
  const [notes, setNotes] = useState(initial)
  const [modalOpen, setModalOpen] = useState(false)
  const [editNote, setEditNote] = useState<HandoverNoteWithAuthor | null>(null)
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  function openCreate() {
    setEditNote(null)
    setContent('')
    setModalOpen(true)
  }

  function openEdit(note: HandoverNoteWithAuthor) {
    setEditNote(note)
    setContent(note.content)
    setModalOpen(true)
  }

  async function handleSave() {
    if (!content.trim()) return
    setSaving(true)
    setError('')
    const supabase = createClient()
    const now = new Date().toISOString()

    if (editNote) {
      const { error: err } = await (supabase.from('handover_notes') as any) // eslint-disable-line @typescript-eslint/no-explicit-any
        .update({ content: content.trim(), updated_at: now })
        .eq('id', editNote.id)
      if (err) { setError('Failed to save.'); setSaving(false); return }
      setNotes(prev => prev.map(n => n.id === editNote.id ? { ...n, content: content.trim(), updated_at: now } : n))
    } else {
      const { data, error: err } = await (supabase.from('handover_notes') as any) // eslint-disable-line @typescript-eslint/no-explicit-any
        .insert({ content: content.trim(), author_id: adminProfile.id })
        .select('*, author:profiles!author_id(full_name)')
        .single()
      if (err) { setError('Failed to save.'); setSaving(false); return }
      setNotes(prev => [data as HandoverNoteWithAuthor, ...prev])
    }

    setSaving(false)
    setModalOpen(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (deletingId !== id) { setDeletingId(id); return }
    const supabase = createClient()
    await (supabase.from('handover_notes') as any).delete().eq('id', id)
    setNotes(prev => prev.filter(n => n.id !== id))
    setDeletingId(null)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>New note</Button>
      </div>

      {notes.length === 0 ? (
        <Card>
          <p className="text-slate-400 text-sm text-center py-8">
            No handover notes yet. Add the first one for the incoming team.
          </p>
        </Card>
      ) : (
        notes.map(note => (
          <Card key={note.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{note.content}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                {note.author_id === adminProfile.id && (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => openEdit(note)}>Edit</Button>
                    <Button
                      size="sm"
                      variant={deletingId === note.id ? 'danger' : 'ghost'}
                      onClick={() => handleDelete(note.id)}
                    >
                      {deletingId === note.id ? 'Confirm?' : 'Delete'}
                    </Button>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>by {note.author.full_name}</span>
              <span>
                {note.updated_at !== note.created_at
                  ? `Updated ${new Date(note.updated_at).toLocaleDateString()}`
                  : new Date(note.created_at).toLocaleDateString()}
              </span>
            </div>
          </Card>
        ))
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editNote ? 'Edit note' : 'New handover note'} className="max-w-2xl">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-500">
            Write anything the incoming leaders should know: processes, contacts, lessons learned, watch-outs.
          </p>
          <Textarea
            id="handover-content"
            label="Note"
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={8}
            placeholder="Write for your successors…"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !content.trim()}>
              {saving ? 'Saving…' : editNote ? 'Save changes' : 'Save note'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
