import { Announcement } from '@/types'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

interface Props {
  announcement: Announcement & { author?: { full_name: string } }
  /** If true, renders a larger pinned style at the top of the list */
  featured?: boolean
}

export default function AnnouncementCard({ announcement, featured }: Props) {
  const date = new Date(announcement.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <article
      className={cn(
        'bg-white rounded-xl border shadow-sm p-6 flex flex-col gap-3',
        featured ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200'
      )}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {announcement.is_pinned && (
            <Badge variant="warning">Pinned</Badge>
          )}
          {!announcement.is_public && (
            <Badge variant="info">Members only</Badge>
          )}
        </div>
        <time className="text-xs text-slate-400 shrink-0">{date}</time>
      </div>

      {/* Title */}
      <h2 className={cn('font-bold text-navy-900', featured ? 'text-xl' : 'text-base')}>
        {announcement.title}
      </h2>

      {/* Content — preserve line breaks */}
      <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
        {announcement.content}
      </p>

      {/* Footer */}
      {announcement.author && (
        <p className="text-xs text-slate-400 mt-1">
          Posted by {announcement.author.full_name}
        </p>
      )}
    </article>
  )
}
