import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth'
import { Announcement } from '@/types'
import AnnouncementThread from './AnnouncementThread'
import Badge from '@/components/ui/Badge'

type AnnouncementWithAuthor = Announcement & { author: { full_name: string } }

export const revalidate = 30

export default async function ParticipantAnnouncementsPage() {
  const session = await requireAuth()
  const supabase = createClient()

  const { data } = await supabase
    .from('announcements')
    .select('*, author:profiles(full_name)')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })

  const announcements = (data as unknown as AnnouncementWithAuthor[]) ?? []

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 mb-1">Announcements</h1>
        <p className="text-slate-500 text-sm">Updates and news from the programme team.</p>
      </div>

      {announcements.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-slate-500 font-medium">No announcements yet.</p>
          <p className="text-slate-400 text-sm mt-1">Check back soon.</p>
        </div>
      )}

      {announcements.map((a, i) => {
        const date = new Date(a.created_at).toLocaleDateString('en-GB', {
          day: 'numeric', month: 'short', year: 'numeric',
        })
        const featured = a.is_pinned && i === 0

        return (
          <article
            key={a.id}
            className={`bg-white rounded-xl border shadow-sm p-6 flex flex-col gap-3 ${
              featured ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200'
            }`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {a.is_pinned && <Badge variant="warning">Pinned</Badge>}
                {!a.is_public && <Badge variant="info">Members only</Badge>}
              </div>
              <time className="text-xs text-slate-400 shrink-0">{date}</time>
            </div>

            {/* Title */}
            <h2 className={`font-bold text-navy-900 ${featured ? 'text-xl' : 'text-base'}`}>
              {a.title}
            </h2>

            {/* Body */}
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{a.content}</p>

            {/* Posted by */}
            {a.author && (
              <p className="text-xs text-slate-400">Posted by {a.author.full_name}</p>
            )}

            {/* Comment thread */}
            <AnnouncementThread
              announcementId={a.id}
              currentUserId={session.user.id}
            />
          </article>
        )
      })}
    </div>
  )
}
