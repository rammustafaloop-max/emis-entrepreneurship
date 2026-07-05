/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Announcement, Profile } from '@/types'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'

interface AnnouncementWithAuthor extends Omit<Announcement, 'author'> {
  author: { full_name: string }
}

interface Props {
  announcements: AnnouncementWithAuthor[]
  adminProfile: Profile
}

interface FormState {
  title: string
  content: string
  is_public: boolean
  is_pinned: boolean
}

const empty: FormState = { title: '', content: '', is_public: true, is_pinned: false }

export default function AnnouncementsAdmin({ announcements: initial, adminProfile }: Props) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<AnnouncementWithAuthor | null>(null)
  const [form, setForm] = useState<FormState>(empty)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  function openCreate() {
    setEditItem(null)
    setForm(empty)
    setModalOpen(true)
  }

  function openEdit(item: AnnouncementWithAuthor) {
    setEditItem(item)
    setForm({ title: item.title, content: item.content, is_public: item.is_public, is_pinned: item.is_pinned })
    setModalOpen(true)
  }

  async function handleSave() {
    if (!form.title.trim() || !form.content.trim()) return
    setSaving(true)
    setError('')
    const supabase = createClient()

    if (editItem) {
      const { error: err } = await (supabase.from('announcements') as any).update({
        title: form.title.trim(),
        content: form.content.trim(),
        is_public: form.is_public,
        is_pinned: form.is_pinned,
        updated_at: new Date().toISOString(),
      }).eq('id', editItem.id)
      if (err) { setError('Failed to save.'); setSaving(false); return }
      setItems(prev => prev.map(i =>
        i.id === editItem.id
          ? { ...i, title: form.title.trim(), content: form.content.trim(), is_public: form.is_public, is_pinned: form.is_pinned }
          : i
      ))
    } else {
      const { data, error: err } = await (supabase.from('announcements') as any)
        .insert({
          title: form.title.trim(),
          content: form.content.trim(),
          is_public: form.is_public,
          is_pinned: form.is_pinned,
          author_id: adminProfile.id,
        })
        .select('*, author:profiles(full_name)')
        .single()
      if (err) { setError('Failed to create.'); setSaving(false); return }
      setItems(prev => [data as AnnouncementWithAuthor, ...prev])
    }

    setSaving(false)
    setModalOpen(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (deletingId !== id) { setDeletingId(id); return }
    const supabase = createClient()
    await (supabase.from('announcements') as any).delete().eq('id', id)
    setItems(prev => prev.filter(i => i.id !== id))
    setDeletingId(null)
    router.refresh()
  }

  async function handleTogglePin(item: AnnouncementWithAuthor) {
    const supabase = createClient()
    const newVal = !item.is_pinned
    await (supabase.from('announcements') as any).update({ is_pinned: newVal }).eq('id', item.id)
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, is_pinned: newVal } : i))
    router.refresh()
  }

  const pinned = items.filter(i => i.is_pinned)
  const unpinned = items.filter(i => !i.is_pinned)
  const sorted = [...pinned, ...unpinned]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>New announcement</Button>
      </div>

      {sorted.length === 0 ? (
        <Card><p className="text-slate-400 text-sm text-center py-8">No announcements yet.</p></Card>
      ) : (
        sorted.map(item => (
          <Card key={item.id} padded={false} className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="font-semibold text-navy-900">{item.title}</h3>
                  {item.is_pinned && <Badge variant="warning">Pinned</Badge>}
                  {!item.is_public && <Badge variant="default">Members only</Badge>}
                </div>
                <p className="text-sm text-slate-600 line-clamp-2">{item.content}</p>
                <p className="text-xs text-slate-400 mt-1">
                  by {item.author.full_name} · {new Date(item.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-1 shrink-0 flex-wrap justify-end">
                <Button size="sm" variant="ghost" onClick={() => handleTogglePin(item)}>
                  {item.is_pinned ? 'Unpin' : 'Pin'}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>Edit</Button>
                <Button
                  size="sm"
                  variant={deletingId === item.id ? 'danger' : 'ghost'}
                  onClick={() => handleDelete(item.id)}
                >
                  {deletingId === item.id ? 'Confirm?' : 'Delete'}
                </Button>
              </div>
            </div>
          </Card>
        ))
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit announcement' : 'New announcement'} className="max-w-2xl">
        <div className="flex flex-col gap-4">
          <Input
            id="ann-title"
            label="Title"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            required
          />
          <Textarea
            id="ann-content"
            label="Content"
            value={form.content}
            onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
            rows={5}
            required
          />
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-navy-800">
              <input
                type="checkbox"
                checked={form.is_public}
                onChange={e => setForm(f => ({ ...f, is_public: e.target.checked }))}
                className="rounded border-slate-300 text-navy-700"
              />
              Public (visible to guests)
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-navy-800">
              <input
                type="checkbox"
                checked={form.is_pinned}
                onChange={e => setForm(f => ({ ...f, is_pinned: e.target.checked }))}
                className="rounded border-slate-300 text-navy-700"
              />
              Pinned
            </label>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.title.trim() || !form.content.trim()}>
              {saving ? 'Saving…' : editItem ? 'Save changes' : 'Publish'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
