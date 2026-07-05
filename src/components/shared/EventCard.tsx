import { Event, EventType } from '@/types'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

const TYPE_LABELS: Record<EventType, string> = {
  workshop:      'Workshop',
  guest_speaker: 'Guest Speaker',
  deadline:      'Deadline',
  pitch_day:     'Pitch Day',
  other:         'Event',
}

const TYPE_VARIANTS: Record<EventType, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  workshop:      'info',
  guest_speaker: 'success',
  deadline:      'error',
  pitch_day:     'warning',
  other:         'default',
}

interface Props {
  event: Event
  past?: boolean
}

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatTime(timeStr: string) {
  const [h, m] = timeStr.split(':')
  const d = new Date()
  d.setHours(Number(h), Number(m))
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export default function EventCard({ event, past }: Props) {
  return (
    <article className={cn(
      'bg-white rounded-xl border p-6 flex flex-col gap-4 shadow-sm',
      past ? 'border-slate-200 opacity-70' : 'border-slate-200'
    )}>
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <Badge variant={TYPE_VARIANTS[event.event_type]}>
          {TYPE_LABELS[event.event_type]}
        </Badge>
        <div className="text-right shrink-0">
          <p className="text-sm font-medium text-navy-800">{formatDate(event.event_date)}</p>
          {event.event_time && (
            <p className="text-xs text-slate-400">{formatTime(event.event_time)}</p>
          )}
        </div>
      </div>

      {/* Title + description */}
      <div>
        <h3 className="font-bold text-navy-900 text-lg mb-1">{event.title}</h3>
        {event.location && (
          <p className="text-xs text-slate-400 mb-2">📍 {event.location}</p>
        )}
        {event.description && (
          <p className="text-sm text-slate-600 leading-relaxed">{event.description}</p>
        )}
      </div>

      {/* Guest speaker section */}
      {event.event_type === 'guest_speaker' && event.guest_speaker_name && (
        <div className="border-t border-slate-100 pt-4 flex gap-4 items-start">
          {event.guest_speaker_photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.guest_speaker_photo_url}
              alt={event.guest_speaker_name}
              className="w-14 h-14 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-navy-100 flex items-center justify-center text-navy-700 font-bold text-lg shrink-0 select-none">
              {event.guest_speaker_name[0]}
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
              Guest Speaker
            </p>
            <p className="font-semibold text-navy-900">{event.guest_speaker_name}</p>
            {event.guest_speaker_bio && (
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                {event.guest_speaker_bio}
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  )
}
