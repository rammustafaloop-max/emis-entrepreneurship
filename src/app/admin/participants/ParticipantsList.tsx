'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Profile } from '@/types'
import { Card } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'

interface Props {
  profiles: Profile[]
}

export default function ParticipantsList({ profiles }: Props) {
  const [query, setQuery] = useState('')

  const filtered = query.trim()
    ? profiles.filter(p =>
        p.full_name.toLowerCase().includes(query.toLowerCase()) ||
        (p.class_or_grade ?? '').toLowerCase().includes(query.toLowerCase())
      )
    : profiles

  const participants = filtered.filter(p => p.role === 'participant')
  const admins = filtered.filter(p => p.role === 'admin')

  return (
    <div className="flex flex-col gap-4">
      <Input
        id="search"
        placeholder="Search by name or class…"
        value={query}
        onChange={e => setQuery(e.target.value)}
        className="max-w-sm"
      />

      <p className="text-sm text-slate-500">{filtered.length} of {profiles.length} shown</p>

      {admins.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Admins</h2>
          <div className="flex flex-col gap-2">
            {admins.map(p => <ProfileRow key={p.id} profile={p} />)}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
          Participants ({participants.length})
        </h2>
        {participants.length === 0 ? (
          <Card><p className="text-slate-400 text-sm text-center py-4">No participants match.</p></Card>
        ) : (
          <div className="flex flex-col gap-2">
            {participants.map(p => <ProfileRow key={p.id} profile={p} />)}
          </div>
        )}
      </section>
    </div>
  )
}

function ProfileRow({ profile }: { profile: Profile }) {
  return (
    <Link href={`/admin/participants/${profile.id}`}>
      <Card padded={false} className="p-4 hover:border-navy-300 hover:shadow-md transition-all cursor-pointer">
        <div className="flex items-center gap-4">
          {profile.profile_picture_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.profile_picture_url}
              alt={profile.full_name}
              className="w-10 h-10 rounded-full object-cover bg-slate-100 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-navy-100 flex items-center justify-center text-navy-700 font-bold text-sm shrink-0">
              {profile.full_name[0]}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-navy-900">{profile.full_name}</p>
            <p className="text-xs text-slate-500">
              {profile.class_or_grade ?? '—'} · Cohort {profile.cohort_year}
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            {profile.role === 'admin' && <Badge variant="info">Admin</Badge>}
            <span className="text-xs text-slate-400">
              {new Date(profile.created_at).toLocaleDateString()}
            </span>
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </Card>
    </Link>
  )
}
