import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { Event, Profile } from '@/types'
import EventsAdmin from './EventsAdmin'

export default async function AdminEventsPage() {
  const adminProfile = await requireAdmin()
  const supabase = createClient()

  const { data } = await supabase
    .from('events')
    .select('*')
    .order('event_date', { ascending: false })

  const events = (data ?? []) as Event[]

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-navy-900">Events</h1>
      <EventsAdmin events={events} adminProfile={adminProfile as Profile} />
      {/* Future: event_waitlist can attach here (v2) */}
    </div>
  )
}
