import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth'
import { Event } from '@/types'
import EventsClient from './EventsClient'

export const revalidate = 60

export default async function ParticipantEventsPage() {
  await requireAuth()
  const supabase = createClient()
  const today = new Date().toISOString().slice(0, 10)

  const [upcomingRes, pastRes] = await Promise.all([
    supabase
      .from('events')
      .select('*')
      .gte('event_date', today)
      .order('event_date', { ascending: true }),
    supabase
      .from('events')
      .select('*')
      .lt('event_date', today)
      .order('event_date', { ascending: false }),
  ])

  const upcoming = (upcomingRes.data as unknown as Event[]) ?? []
  const past     = (pastRes.data  as unknown as Event[]) ?? []

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 mb-1">Events</h1>
        <p className="text-slate-500 text-sm">Workshops, guest speakers, deadlines, and pitch days.</p>
      </div>
      <EventsClient upcoming={upcoming} past={past} />
    </div>
  )
}
