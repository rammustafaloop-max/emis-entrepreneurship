/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { AnnouncementComment, Profile } from '@/types'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

interface CommentWithDetails extends Omit<AnnouncementComment, 'author'> {
  author: Pick<Profile, 'full_name'>
  announcement: { title: string }
}

interface Props {
  comments: CommentWithDetails[]
}

export default function DiscussionAdmin({ comments: initial }: Props) {
  const router = useRouter()
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const filtered = query.trim()
    ? items.filter(c =>
        c.content.toLowerCase().includes(query.toLowerCase()) ||
        c.author.full_name.toLowerCase().includes(query.toLowerCase()) ||
        c.announcement.title.toLowerCase().includes(query.toLowerCase())
      )
    : items

  async function handleDelete(id: string) {
    if (deletingId !== id) { setDeletingId(id); return }
    const supabase = createClient()
    await (supabase.from('announcement_comments') as any).delete().eq('id', id)
    setItems(prev => prev.filter(c => c.id !== id))
    setDeletingId(null)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Input
          id="disc-search"
          placeholder="Search by content, author, or announcement…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="max-w-sm"
        />
        <p className="text-sm text-slate-500">{filtered.length} comments</p>
      </div>

      {filtered.length === 0 ? (
        <Card><p className="text-slate-400 text-sm text-center py-8">No comments found.</p></Card>
      ) : (
        filtered.map(c => (
          <Card key={c.id} padded={false} className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-400 mb-1">
                  On: <span className="text-navy-700">{c.announcement.title}</span>
                </p>
                <p className="text-sm text-slate-700 break-words">{c.content}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {c.author.full_name} · {new Date(c.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="shrink-0">
                <Button
                  size="sm"
                  variant={deletingId === c.id ? 'danger' : 'ghost'}
                  onClick={() => handleDelete(c.id)}
                >
                  {deletingId === c.id ? 'Confirm?' : 'Delete'}
                </Button>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  )
}
