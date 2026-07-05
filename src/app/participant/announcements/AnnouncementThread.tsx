'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AnnouncementComment } from '@/types'
import Button from '@/components/ui/Button'

type CommentWithAuthor = AnnouncementComment & { author: { full_name: string } }

interface Props {
  announcementId: string
  currentUserId: string
}

export default function AnnouncementThread({ announcementId, currentUserId }: Props) {
  const [comments, setComments]   = useState<CommentWithAuthor[]>([])
  const [text, setText]           = useState('')
  const [loading, setLoading]     = useState(false)
  const [fetching, setFetching]   = useState(true)
  const [open, setOpen]           = useState(false)

  const fetchComments = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('announcement_comments')
      .select('*, author:profiles(full_name)')
      .eq('announcement_id', announcementId)
      .order('created_at', { ascending: true })
    setComments((data as unknown as CommentWithAuthor[]) ?? [])
    setFetching(false)
  }, [announcementId])

  useEffect(() => {
    fetchComments()
  }, [fetchComments])

  async function handlePost(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    setLoading(true)
    const supabase = createClient()
    await (supabase.from('announcement_comments') as any).insert({  // eslint-disable-line @typescript-eslint/no-explicit-any
      announcement_id: announcementId,
      author_id: currentUserId,
      content: text.trim(),
    })
    setText('')
    await fetchComments()
    setLoading(false)
  }

  const count = comments.length

  return (
    <div className="border-t border-slate-100 pt-4 mt-2">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="text-xs text-slate-400 hover:text-navy-700 transition-colors"
      >
        {fetching ? 'Loading comments…' : open ? 'Hide comments' : `${count} comment${count !== 1 ? 's' : ''} — click to ${count ? 'read' : 'add the first'}`}
      </button>

      {open && (
        <div className="mt-4 flex flex-col gap-4">
          {/* Existing comments */}
          {comments.length > 0 && (
            <div className="flex flex-col gap-3">
              {comments.map(c => (
                <div key={c.id} className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-navy-100 flex items-center justify-center text-xs font-bold text-navy-700 shrink-0 select-none">
                    {c.author.full_name[0]}
                  </div>
                  <div className="flex-1 bg-slate-50 rounded-xl px-4 py-2.5">
                    <p className="text-xs font-semibold text-navy-800 mb-0.5">{c.author.full_name}</p>
                    <p className="text-sm text-slate-700 leading-relaxed">{c.content}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(c.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Post form */}
          <form onSubmit={handlePost} className="flex gap-3 items-start">
            <div className="w-7 h-7 rounded-full bg-amber-400 flex items-center justify-center text-xs font-bold text-navy-900 shrink-0 select-none mt-0.5">
              You
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Add a comment…"
                rows={2}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm
                           text-navy-900 placeholder:text-slate-400 resize-none
                           focus:outline-none focus:border-navy-400 focus:ring-2 focus:ring-navy-100"
              />
              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={loading || !text.trim()}>
                  {loading ? 'Posting…' : 'Post'}
                </Button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
