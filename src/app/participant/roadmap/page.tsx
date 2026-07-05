import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth'
import { RoadmapItem } from '@/types'
import RoadmapItemCard from '@/components/shared/RoadmapItemCard'
import Badge from '@/components/ui/Badge'

export const revalidate = 60

const STATUS_COUNTS_LABEL = {
  completed:   { variant: 'success' as const,  label: 'Completed' },
  in_progress: { variant: 'warning' as const,  label: 'In Progress' },
  upcoming:    { variant: 'default' as const,  label: 'Upcoming' },
}

export default async function ParticipantRoadmapPage() {
  await requireAuth()
  const supabase = createClient()

  const { data } = await supabase
    .from('roadmap_items')
    .select('*')
    .order('order_index', { ascending: true })

  const items = (data as unknown as RoadmapItem[]) ?? []

  const counts = {
    completed:   items.filter(i => i.status === 'completed').length,
    in_progress: items.filter(i => i.status === 'in_progress').length,
    upcoming:    items.filter(i => i.status === 'upcoming').length,
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 mb-1">Programme Roadmap</h1>
        <p className="text-slate-500 text-sm">The curriculum and milestone plan for this cohort.</p>
      </div>

      {/* Status summary */}
      {items.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {(Object.entries(counts) as [keyof typeof counts, number][]).map(([status, count]) => (
            <div key={status} className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5">
              <Badge variant={STATUS_COUNTS_LABEL[status].variant}>
                {STATUS_COUNTS_LABEL[status].label}
              </Badge>
              <span className="text-sm font-semibold text-navy-900">{count}</span>
            </div>
          ))}
        </div>
      )}

      {/* Timeline */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-slate-500 font-medium">The roadmap hasn&apos;t been published yet.</p>
          <p className="text-slate-400 text-sm mt-1">Check back soon — the team will add milestones here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-8">
          {items.map((item, i) => (
            <RoadmapItemCard
              key={item.id}
              item={item}
              isLast={i === items.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
