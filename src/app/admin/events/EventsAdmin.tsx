/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Event, EventType, Profile } from '@/types'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'

interface Props {
  events: Event[]
  adminProfile: Profile
}

interface FormState {
  title: string
  event_type: EventType
  event_date: string
  event_time: string
  location: string
  description: string
  guest_speaker_name: string
  guest_speaker_bio: string
  guest_speaker_photo_url: string
}

const empty: FormState = {
  title: '', event_type: 'workshop', event_date: '', event_time: '',
  location: '', description: '', guest_speaker_name: '', guest_speaker_bio: '',
  guest_speaker_photo_url: '',
}

const typeLabels: Record<EventType, string> = {
  workshop: 'Workshop', guest_speaker: 'Guest Speaker', deadline: 'Deadline',
  pitch_day: 'Pitch Day', other: 'Other',
}

const typeBadge: Record<EventType, 'info' | 'warning' | 'error' | 'success' | 'default'> = {
  workshop: 'info', guest_speaker: 'success', deadline: 'error',
  pitch_day: 'warning', other: 'default',
}

const selectClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:outline-none focus:border-navy-600 focus:ring-2 focus:ring-navy-200'

export default function EventsAdmin({ events: initial, adminProfile }: Props) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<Event | null>(null)
  const [form, setForm] = useState<FormState>(empty)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function openCreate() {
    setEditItem(null)
    setForm(empty)
    setModalOpen(true)
  }

  function openEdit(item: Event) {
    setEditItem(item)
    setForm({
      title: item.title,
      event_type: item.event_type,
      event_date: item.event_date,
      event_time: item.event_time ?? '',
      location: item.location ?? '',
      description: item.description ?? '',
      guest_speaker_name: item.guest_speaker_name ?? '',
      guest_speaker_bio: item.guest_speaker_bio ?? '',
      guest_speaker_photo_url: item.guest_speaker_photo_url ?? '',
    })
    setModalOpen(true)
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError('Photo must be under 5 MB.'); return }
    setUploading(true)
    setError('')
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
    const path = `${adminProfile.id}/${Date.now()}.${ext}`
    const supabase = createClient()
    const { error: upErr } = await supabase.storage.from('speakers').upload(path, file, { upsert: true, contentType: file.type })
    if (upErr) { setError('Upload failed.'); setUploading(false); return }
    const { data: { publicUrl } } = supabase.storage.from('speakers').getPublicUrl(path)
    setForm(f => ({ ...f, guest_speaker_photo_url: publicUrl }))
    setUploading(false)
  }

  async function handleSave() {
    if (!form.title.trim() || !form.event_date) return
    setSaving(true)
    setError('')
    const supabase = createClient()

    const payload = {
      title: form.title.trim(),
      event_type: form.event_type,
      event_date: form.event_date,
      event_time: form.event_time || null,
      location: form.location.trim() || null,
      description: form.description.trim() || null,
      guest_speaker_name: form.guest_speaker_name.trim() || null,
      guest_speaker_bio: form.guest_speaker_bio.trim() || null,
      guest_speaker_photo_url: form.guest_speaker_photo_url.trim() || null,
      updated_at: new Date().toISOString(),
    }

    if (editItem) {
      const { error: err } = await (supabase.from('events') as any).update(payload).eq('id', editItem.id)
      if (err) { setError('Failed to save.'); setSaving(false); return }
      setItems(prev => prev.map(i => i.id === editItem.id ? { ...i, ...payload } : i))
    } else {
      const { data, error: err } = await (supabase.from('events') as any)
        .insert({ ...payload, created_by: adminProfile.id })
        .select('*')
        .single()
      if (err) { setError('Failed to create.'); setSaving(false); return }
      setItems(prev => [data as Event, ...prev])
    }

    setSaving(false)
    setModalOpen(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (deletingId !== id) { setDeletingId(id); return }
    const supabase = createClient()
    await (supabase.from('events') as any).delete().eq('id', id)
    setItems(prev => prev.filter(i => i.id !== id))
    setDeletingId(null)
    router.refresh()
  }

  const today = new Date().toISOString().split('T')[0]
  const upcoming = items.filter(e => e.event_date >= today).sort((a, b) => a.event_date.localeCompare(b.event_date))
  const past = items.filter(e => e.event_date < today).sort((a, b) => b.event_date.localeCompare(a.event_date))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>New event</Button>
      </div>

      {items.length === 0 ? (
        <Card><p className="text-slate-400 text-sm text-center py-8">No events yet.</p></Card>
      ) : (
        <>
          {upcoming.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Upcoming</h2>
              <div className="flex flex-col gap-2">{upcoming.map(e => <EventRow key={e.id} event={e} onEdit={openEdit} onDelete={handleDelete} deletingId={deletingId} />)}</div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Past</h2>
              <div className="flex flex-col gap-2">{past.map(e => <EventRow key={e.id} event={e} onEdit={openEdit} onDelete={handleDelete} deletingId={deletingId} />)}</div>
            </section>
          )}
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit event' : 'New event'} className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex flex-col gap-4">
          <Input id="ev-title" label="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-navy-800">Type</label>
            <select value={form.event_type} onChange={e => setForm(f => ({ ...f, event_type: e.target.value as EventType }))} className={selectClass}>
              {(Object.entries(typeLabels) as [EventType, string][]).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input id="ev-date" label="Date" type="date" value={form.event_date} onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))} required />
            <Input id="ev-time" label="Time (optional)" type="time" value={form.event_time} onChange={e => setForm(f => ({ ...f, event_time: e.target.value }))} />
          </div>
          <Input id="ev-location" label="Location (optional)" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
          <Textarea id="ev-desc" label="Description (optional)" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />

          {/* Guest speaker section */}
          <div className="pt-2 border-t border-slate-200">
            <p className="text-sm font-semibold text-navy-800 mb-3">Guest Speaker (optional)</p>
            <div className="flex flex-col gap-3">
              <Input id="ev-sp-name" label="Speaker name" value={form.guest_speaker_name} onChange={e => setForm(f => ({ ...f, guest_speaker_name: e.target.value }))} />
              <Textarea id="ev-sp-bio" label="Speaker bio" value={form.guest_speaker_bio} onChange={e => setForm(f => ({ ...f, guest_speaker_bio: e.target.value }))} rows={2} />
              <div className="flex flex-col gap-2">
                <Input
                  id="ev-sp-photo"
                  label="Speaker photo URL"
                  value={form.guest_speaker_photo_url}
                  onChange={e => setForm(f => ({ ...f, guest_speaker_photo_url: e.target.value }))}
                  placeholder="https://… or upload below"
                />
                <div className="flex items-center gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    {uploading ? 'Uploading…' : 'Upload photo'}
                  </Button>
                  <span className="text-xs text-slate-400">JPG/PNG/WebP, max 5 MB</span>
                  {form.guest_speaker_photo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.guest_speaker_photo_url} alt="preview" className="w-10 h-10 rounded-full object-cover" />
                  )}
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoUpload} />
                </div>
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.title.trim() || !form.event_date}>
              {saving ? 'Saving…' : editItem ? 'Save changes' : 'Create event'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function EventRow({
  event: e, onEdit, onDelete, deletingId,
}: {
  event: Event
  onEdit: (e: Event) => void
  onDelete: (id: string) => void
  deletingId: string | null
}) {
  return (
    <Card padded={false} className="p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <h3 className="font-semibold text-navy-900">{e.title}</h3>
            <Badge variant={typeBadge[e.event_type]}>{typeLabels[e.event_type]}</Badge>
          </div>
          <p className="text-xs text-slate-500">
            {e.event_date}{e.event_time ? ` · ${e.event_time.slice(0, 5)}` : ''}{e.location ? ` · ${e.location}` : ''}
          </p>
          {e.guest_speaker_name && <p className="text-xs text-slate-400 mt-0.5">Speaker: {e.guest_speaker_name}</p>}
        </div>
        <div className="flex gap-1 shrink-0">
          <Button size="sm" variant="ghost" onClick={() => onEdit(e)}>Edit</Button>
          <Button size="sm" variant={deletingId === e.id ? 'danger' : 'ghost'} onClick={() => onDelete(e.id)}>
            {deletingId === e.id ? 'Confirm?' : 'Delete'}
          </Button>
        </div>
      </div>
    </Card>
  )
}
