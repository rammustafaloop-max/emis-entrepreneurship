'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'

interface Props {
  profile: Profile
}

export default function ProfileForm({ profile: initial }: Props) {
  const [fullName,     setFullName]     = useState(initial.full_name)
  const [classOrGrade, setClassOrGrade] = useState(initial.class_or_grade ?? '')
  const [bio,          setBio]          = useState(initial.bio ?? '')
  const [avatarUrl,    setAvatarUrl]    = useState(initial.profile_picture_url)
  const [uploading,    setUploading]    = useState(false)
  const [saving,       setSaving]       = useState(false)
  const [saved,        setSaved]        = useState(false)
  const [error,        setError]        = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setError('Photo must be under 2 MB.')
      return
    }
    setUploading(true)
    setError('')
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
    const path = `${initial.id}/avatar.${ext}`
    const supabase = createClient()

    const { error: upErr } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type })

    if (upErr) {
      setError('Upload failed — check that the avatars storage bucket exists and is public.')
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)

    // Store the canonical public URL (no cache-buster) so the DB value is always clean.
    await (supabase.from('profiles') as any).update({ profile_picture_url: publicUrl }).eq('id', initial.id) // eslint-disable-line @typescript-eslint/no-explicit-any

    // Append a timestamp only to the local display state so the browser doesn't
    // serve a stale version of the old avatar from its cache.
    setAvatarUrl(`${publicUrl}?t=${Date.now()}`)
    setUploading(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)
    const supabase = createClient()
    const { error: err } = await (supabase.from('profiles') as any).update({ // eslint-disable-line @typescript-eslint/no-explicit-any
      full_name:      fullName.trim(),
      class_or_grade: classOrGrade.trim() || null,
      bio:            bio.trim() || null,
    }).eq('id', initial.id)

    if (err) {
      setError('Failed to save — please try again.')
    } else {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-8">
      {/* Avatar */}
      <div className="flex items-center gap-6">
        <div className="relative">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt="Profile photo"
              width={80}
              height={80}
              className="w-20 h-20 rounded-2xl object-cover bg-slate-100"
              unoptimized // URL may include query params or be from external storage
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-navy-100 flex items-center justify-center text-2xl font-bold text-navy-700 select-none">
              {initial.full_name[0]}
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 rounded-2xl bg-navy-900/50 flex items-center justify-center">
              <span className="text-white text-xs">Uploading…</span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? 'Uploading…' : 'Change photo'}
          </Button>
          <p className="text-xs text-slate-400">JPG or PNG, max 2 MB</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>
      </div>

      {/* Fields */}
      <div className="flex flex-col gap-5">
        <Input
          id="fullName"
          label="Full name"
          type="text"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          required
        />
        <Input
          id="cohortYear"
          label="Cohort year"
          type="text"
          value={initial.cohort_year}
          disabled
          className="opacity-60 cursor-not-allowed"
        />
        <Input
          id="classOrGrade"
          label="Class / Grade"
          type="text"
          value={classOrGrade}
          onChange={e => setClassOrGrade(e.target.value)}
          placeholder="e.g. Grade 11, IB Year 1"
        />
        <Textarea
          id="bio"
          label="Bio"
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="A short description about yourself…"
          rows={4}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
        {saved && <p className="text-sm text-green-600">Saved!</p>}
      </div>
    </form>
  )
}
