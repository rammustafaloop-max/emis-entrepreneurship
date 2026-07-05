import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth'
import { Card, CardTitle, CardDescription } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Link from 'next/link'
import { Profile, SiteSetting, Event, RoadmapItem } from '@/types'

const quickLinks = [
  { href: '/participant/announcements', label: 'Announcements', description: 'Latest news from the team' },
  { href: '/participant/events',        label: 'Events',         description: 'Upcoming workshops & speakers' },
  { href: '/participant/roadmap',       label: 'Roadmap',        description: 'Where we are in the programme' },
  { href: '/participant/submissions',   label: 'Submissions',    description: 'Your ideas & reflections' },
]

const EVENT_TYPE_LABEL: Record<string, string> = {
  workshop:      'Workshop',
  guest_speaker: 'Guest Speaker',
  deadline:      'Deadline',
  pitch_day:     'Pitch Day',
  other:         'Event',
}

export default async function ParticipantDashboard() {
  await requireAuth()
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const [profileRes, settingRes, eventsRes, roadmapRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user!.id).single(),
    supabase.from('site_settings').select('value').eq('key', 'welcome_message').single(),
    supabase
      .from('events')
      .select('*')
      .gte('event_date', new Date().toISOString().slice(0, 10))
      .order('event_date', { ascending: true })
      .limit(3),
    supabase
      .from('roadmap_items')
      .select('*')
      .in('status', ['in_progress', 'upcoming'])
      .order('order_index', { ascending: true })
      .limit(3),
  ])

  const profile  = profileRes.data  as Profile | null
  const setting  = settingRes.data  as Pick<SiteSetting, 'value'> | null
  const events   = (eventsRes.data  as unknown as Event[])        ?? []
  const roadmap  = (roadmapRes.data as unknown as RoadmapItem[])  ?? []

  const welcomeMessage = (setting?.value ?? 'Welcome back, {name}!')
    .replace('{name}', profile?.full_name ?? 'there')

  return (
    <div className="flex flex-col gap-10">
      {/* Welcome banner */}
      <div className="rounded-2xl bg-navy-900 text-white px-8 py-10">
        <p className="text-amber-400 text-sm font-semibold mb-1">
          {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">{welcomeMessage}</h1>
        <p className="text-white/60 text-sm">
          Signed in as <span className="text-white/80">{profile?.full_name}</span>
          {' · '}
          <Badge variant="info" className="bg-white/10 text-white/70">
            {profile?.role ?? 'participant'}
          </Badge>
          {profile?.role === 'admin' && (
            <>
              {' · '}
              <Link href="/admin/dashboard" className="text-amber-400 text-xs hover:underline">
                Go to Admin
              </Link>
            </>
          )}
        </p>
      </div>

      {/* Quick links */}
      <section>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Quick links</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map(({ href, label, description }) => (
            <Link key={href} href={href}>
              <Card className="hover:border-navy-300 hover:shadow-md transition-all cursor-pointer h-full">
                <CardTitle className="text-base">{label}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming events preview */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Upcoming Events
          </h2>
          <Link href="/participant/events" className="text-xs text-navy-600 hover:underline">
            See all
          </Link>
        </div>
        {events.length === 0 ? (
          <p className="text-sm text-slate-400">No upcoming events scheduled yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {events.map(ev => (
              <div key={ev.id} className="bg-white rounded-xl border border-slate-200 px-5 py-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-navy-900 text-sm">{ev.title}</p>
                  {ev.location && <p className="text-xs text-slate-400 mt-0.5">📍 {ev.location}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-medium text-navy-700">
                    {new Date(ev.event_date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </p>
                  <p className="text-xs text-slate-400">{EVENT_TYPE_LABEL[ev.event_type]}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Roadmap preview */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Programme Progress
          </h2>
          <Link href="/participant/roadmap" className="text-xs text-navy-600 hover:underline">
            See full roadmap
          </Link>
        </div>
        {roadmap.length === 0 ? (
          <p className="text-sm text-slate-400">Roadmap not yet published.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {roadmap.map(item => (
              <div key={item.id} className="bg-white rounded-xl border border-slate-200 px-5 py-4 flex items-center gap-4">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.status === 'in_progress' ? 'bg-amber-400' : 'bg-slate-300'}`} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-navy-900 text-sm truncate">{item.title}</p>
                </div>
                <span className={`text-xs font-medium shrink-0 ${item.status === 'in_progress' ? 'text-amber-600' : 'text-slate-400'}`}>
                  {item.status === 'in_progress' ? 'In progress' : 'Upcoming'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
