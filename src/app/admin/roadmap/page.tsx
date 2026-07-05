import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { RoadmapItem, Profile } from '@/types'
import RoadmapAdmin from './RoadmapAdmin'

export default async function AdminRoadmapPage() {
  const adminProfile = await requireAdmin()
  const supabase = createClient()

  const { data } = await supabase
    .from('roadmap_items')
    .select('*')
    .order('order_index')

  const items = (data ?? []) as RoadmapItem[]

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-navy-900">Roadmap</h1>
      <RoadmapAdmin items={items} adminProfile={adminProfile as Profile} />
    </div>
  )
}
