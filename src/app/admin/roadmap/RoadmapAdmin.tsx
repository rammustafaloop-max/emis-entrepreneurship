/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { RoadmapItem, RoadmapStatus, Profile } from '@/types'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'

interface Props {
  items: RoadmapItem[]
  adminProfile: Profile
}

interface FormState {
  title: string
  description: string
  status: RoadmapStatus
  target_date: string
}

const empty: FormState = { title: '', description: '', status: 'upcoming', target_date: '' }

const statusBadge: Record<RoadmapStatus, 'default' | 'warning' | 'success'> = {
  upcoming: 'default', in_progress: 'warning', completed: 'success',
}

const statusLabel: Record<RoadmapStatus, string> = {
  upcoming: 'Upcoming', in_progress: 'In progress', completed: 'Completed',
}

const selectClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:outline-none focus:border-navy-600 focus:ring-2 focus:ring-navy-200'

export default function RoadmapAdmin({ items: initial, adminProfile }: Props) {
  const router = useRouter()
  const [items, setItems] = useState([...initial].sort((a, b) => a.order_index - b.order_index))
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<RoadmapItem | null>(null)
  const [form, setForm] = useState<FormState>(empty)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  function openCreate() {
    setEditItem(null)
    setForm({ ...empty })
    setModalOpen(true)
  }

  function openEdit(item: RoadmapItem) {
    setEditItem(item)
    setForm({
      title: item.title,
      description: item.description ?? '',
      status: item.status,
      target_date: item.target_date ?? '',
    })
    setModalOpen(true)
  }

  async function handleSave() {
    if (!form.title.trim()) return
    setSaving(true)
    setError('')
    const supabase = createClient()

    if (editItem) {
      const { error: err } = await (supabase.from('roadmap_items') as any).update({
        title: form.title.trim(),
        description: form.description.trim() || null,
        status: form.status,
        target_date: form.target_date || null,
        updated_at: new Date().toISOString(),
      }).eq('id', editItem.id)
      if (err) { setError('Failed to save.'); setSaving(false); return }
      setItems(prev => prev.map(i =>
        i.id === editItem.id
          ? { ...i, title: form.title.trim(), description: form.description.trim() || null, status: form.status, target_date: form.target_date || null }
          : i
      ))
    } else {
      const maxIdx = items.reduce((m, i) => Math.max(m, i.order_index), -1)
      const { data, error: err } = await (supabase.from('roadmap_items') as any)
        .insert({
          title: form.title.trim(),
          description: form.description.trim() || null,
          status: form.status,
          target_date: form.target_date || null,
          order_index: maxIdx + 1,
          created_by: adminProfile.id,
        })
        .select('*')
        .single()
      if (err) { setError('Failed to create.'); setSaving(false); return }
      setItems(prev => [...prev, data as RoadmapItem])
    }

    setSaving(false)
    setModalOpen(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (deletingId !== id) { setDeletingId(id); return }
    const supabase = createClient()
    await (supabase.from('roadmap_items') as any).delete().eq('id', id)
    setItems(prev => prev.filter(i => i.id !== id))
    setDeletingId(null)
    router.refresh()
  }

  async function moveItem(item: RoadmapItem, direction: 'up' | 'down') {
    const sorted = [...items].sort((a, b) => a.order_index - b.order_index)
    const idx = sorted.findIndex(i => i.id === item.id)
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= sorted.length) return

    const other = sorted[swapIdx]
    const supabase = createClient()
    await (supabase.from('roadmap_items') as any).update({ order_index: other.order_index }).eq('id', item.id)
    await (supabase.from('roadmap_items') as any).update({ order_index: item.order_index }).eq('id', other.id)

    setItems(prev =>
      prev.map(i => {
        if (i.id === item.id) return { ...i, order_index: other.order_index }
        if (i.id === other.id) return { ...i, order_index: item.order_index }
        return i
      }).sort((a, b) => a.order_index - b.order_index)
    )
    router.refresh()
  }

  const sorted = [...items].sort((a, b) => a.order_index - b.order_index)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>New item</Button>
      </div>

      {sorted.length === 0 ? (
        <Card><p className="text-slate-400 text-sm text-center py-8">No roadmap items yet.</p></Card>
      ) : (
        sorted.map((item, idx) => (
          <Card key={item.id} padded={false} className="p-4">
            <div className="flex items-start gap-3">
              {/* Reorder controls */}
              <div className="flex flex-col gap-1 shrink-0 pt-0.5">
                <button
                  onClick={() => moveItem(item, 'up')}
                  disabled={idx === 0}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                  aria-label="Move up"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </button>
                <button
                  onClick={() => moveItem(item, 'down')}
                  disabled={idx === sorted.length - 1}
                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                  aria-label="Move down"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <h3 className="font-semibold text-navy-900">{item.title}</h3>
                  <Badge variant={statusBadge[item.status]}>{statusLabel[item.status]}</Badge>
                </div>
                {item.description && <p className="text-sm text-slate-600">{item.description}</p>}
                {item.target_date && <p className="text-xs text-slate-400 mt-0.5">Target: {item.target_date}</p>}
              </div>

              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>Edit</Button>
                <Button size="sm" variant={deletingId === item.id ? 'danger' : 'ghost'} onClick={() => handleDelete(item.id)}>
                  {deletingId === item.id ? 'Confirm?' : 'Delete'}
                </Button>
              </div>
            </div>
          </Card>
        ))
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit roadmap item' : 'New roadmap item'}>
        <div className="flex flex-col gap-4">
          <Input id="rm-title" label="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          <Textarea id="rm-desc" label="Description (optional)" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-navy-800">Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as RoadmapStatus }))} className={selectClass}>
              <option value="upcoming">Upcoming</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <Input id="rm-date" label="Target date (optional)" type="date" value={form.target_date} onChange={e => setForm(f => ({ ...f, target_date: e.target.value }))} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.title.trim()}>
              {saving ? 'Saving…' : editItem ? 'Save changes' : 'Add item'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
