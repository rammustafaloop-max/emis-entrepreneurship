/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/types'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'

interface Props {
  admins: Profile[]
  currentAdminId: string
}

export default function AdminsAdmin({ admins: initial, currentAdminId }: Props) {
  const router = useRouter()
  const [admins, setAdmins] = useState(initial)
  const [email, setEmail] = useState('')
  const [adding, setAdding] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setAdding(true)
    setError('')
    setSuccess('')
    const supabase = createClient()

    // Look up the user ID by email using the admin-only RPC function
    const { data: userId, error: lookupErr } = await (supabase as any).rpc('get_profile_id_by_email', {
      target_email: email.trim().toLowerCase(),
    })

    if (lookupErr || !userId) {
      setError('No account found with that email. The person must register at /register first.')
      setAdding(false)
      return
    }

    if (admins.some(a => a.id === userId)) {
      setError('That person is already an admin.')
      setAdding(false)
      return
    }

    const { error: updateErr } = await (supabase.from('profiles') as any) // eslint-disable-line @typescript-eslint/no-explicit-any
      .update({ role: 'admin' })
      .eq('id', userId)

    if (updateErr) {
      setError('Failed to grant admin role. Please try again.')
      setAdding(false)
      return
    }

    setSuccess(`Successfully added ${email.trim()} as an admin. Ask them to refresh the page.`)
    setEmail('')
    setAdding(false)
    router.refresh()
  }

  async function handleRemove(adminId: string) {
    if (confirmRemoveId !== adminId) { setConfirmRemoveId(adminId); return }
    setRemovingId(adminId)
    const supabase = createClient()
    const { error: err } = await (supabase.from('profiles') as any) // eslint-disable-line @typescript-eslint/no-explicit-any
      .update({ role: 'participant' })
      .eq('id', adminId)
    if (!err) {
      setAdmins(prev => prev.filter(a => a.id !== adminId))
      router.refresh()
    }
    setRemovingId(null)
    setConfirmRemoveId(null)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Current admins */}
      <div>
        <h2 className="text-lg font-semibold text-navy-900 mb-3">Current Admins ({admins.length})</h2>
        {admins.length === 0 ? (
          <Card><p className="text-slate-400 text-sm text-center py-4">No admins found.</p></Card>
        ) : (
          <div className="flex flex-col gap-2">
            {admins.map(admin => (
              <Card key={admin.id} padded={false} className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-navy-100 flex items-center justify-center text-navy-700 font-bold text-sm shrink-0">
                    {admin.full_name[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-navy-900">{admin.full_name}</p>
                      {admin.id === currentAdminId && <Badge variant="info">You</Badge>}
                    </div>
                    <p className="text-xs text-slate-500">
                      {admin.class_or_grade ?? '—'} · Cohort {admin.cohort_year}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {admin.id === currentAdminId ? (
                      <span className="text-xs text-slate-400">Cannot remove yourself</span>
                    ) : (
                      <Button
                        size="sm"
                        variant={confirmRemoveId === admin.id ? 'danger' : 'ghost'}
                        disabled={removingId === admin.id}
                        onClick={() => handleRemove(admin.id)}
                      >
                        {removingId === admin.id ? '…' : confirmRemoveId === admin.id ? 'Confirm remove?' : 'Remove'}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add new admin */}
      <div>
        <h2 className="text-lg font-semibold text-navy-900 mb-3">Add New Admin</h2>
        <Card>
          <p className="text-sm text-slate-500 mb-4">
            The person must already have an account (registered at <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/register</code>).
            Enter their email address to grant admin access.
          </p>
          <form onSubmit={handleAdd} className="flex flex-col gap-4">
            <Input
              id="new-admin-email"
              label="Email address"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="kenzo@school.edu"
              required
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-green-600">{success}</p>}
            <div>
              <Button type="submit" disabled={adding || !email.trim()}>
                {adding ? 'Looking up…' : 'Grant admin access'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
