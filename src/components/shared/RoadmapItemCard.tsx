import { RoadmapItem, RoadmapStatus } from '@/types'
import { cn } from '@/lib/utils'

const STATUS_LABEL: Record<RoadmapStatus, string> = {
  upcoming:    'Upcoming',
  in_progress: 'In Progress',
  completed:   'Completed',
}

const STATUS_DOT: Record<RoadmapStatus, string> = {
  upcoming:    'bg-slate-300',
  in_progress: 'bg-amber-400 ring-4 ring-amber-100',
  completed:   'bg-green-500',
}

const STATUS_TEXT: Record<RoadmapStatus, string> = {
  upcoming:    'text-slate-500',
  in_progress: 'text-amber-700',
  completed:   'text-green-700',
}

interface Props {
  item: RoadmapItem
  isLast?: boolean
}

export default function RoadmapItemCard({ item, isLast }: Props) {
  const targetDate = item.target_date
    ? new Date(item.target_date + 'T00:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null

  return (
    <div className="flex gap-5">
      {/* Spine */}
      <div className="flex flex-col items-center shrink-0">
        <div className={cn('w-3 h-3 rounded-full mt-1.5 shrink-0', STATUS_DOT[item.status])} />
        {!isLast && <div className="w-px flex-1 bg-slate-200 mt-2" />}
      </div>

      {/* Content */}
      <div className={cn('pb-8 flex flex-col gap-1', isLast && 'pb-0')}>
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="font-semibold text-navy-900">{item.title}</h3>
          <span className={cn('text-xs font-medium', STATUS_TEXT[item.status])}>
            {STATUS_LABEL[item.status]}
          </span>
        </div>
        {targetDate && (
          <p className="text-xs text-slate-400">{targetDate}</p>
        )}
        {item.description && (
          <p className="text-sm text-slate-600 leading-relaxed mt-1">{item.description}</p>
        )}
      </div>
    </div>
  )
}
