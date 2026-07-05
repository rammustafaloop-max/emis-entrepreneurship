import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { Card } from '@/components/ui/Card'
import { ContactMessage } from '@/types'

export default async function AdminDashboardPage() {
  await requireAdmin()
  const supabase = createClient()

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const today = new Date().toISOString().split('T')[0]

  const [
    { count: participantCount },
    { count: submissionTotal },
    { count: submissionsThisWeek },
    { count: upcomingEventsCount },
    { count: newMessages },
    { data: recentMessages },
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'participant'),
    supabase.from('submissions').select('id', { count: 'exact', head: true }),
    supabase.from('submissions').select('id', { count: 'exact', head: true }).gte('created_at', oneWeekAgo),
    supabase.from('events').select('id', { count: 'exact', head: true }).gte('event_date', today),
    supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(8),
  ])

  const messages = (recentMessages ?? []) as ContactMessage[]

  const stats = [
    { label: 'Participants', value: participantCount ?? 0, sub: 'registered' },
    { label: 'Submissions', value: submissionTotal ?? 0, sub: 'all time' },
    { label: 'This week', value: submissionsThisWeek ?? 0, sub: 'new submissions', highlight: true },
    { label: 'Events', value: upcomingEventsCount ?? 0, sub: 'upcoming' },
    { label: 'Messages', value: newMessages ?? 0, sub: 'awaiting reply', alert: (newMessages ?? 0) > 0 },
  ]

  // Future: aggregate submission + event stats into a richer analytics dashboard with charts (v2)
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-navy-900">Admin Dashboard</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map(({ label, value, sub, highlight, alert }) => (
          <Card key={label} className="text-center">
            <div className={`text-3xl font-bold ${alert ? 'text-red-600' : highlight ? 'text-amber-600' : 'text-navy-900'}`}>
              {value}
            </div>
            <div className="text-sm font-semibold text-navy-700 mt-0.5">{label}</div>
            <div className="text-xs text-slate-400">{sub}</div>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-navy-900 mb-3">Contact Messages</h2>
        {messages.length === 0 ? (
          <Card><p className="text-slate-400 text-sm text-center py-4">No messages yet.</p></Card>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map(msg => (
              <Card key={msg.id} padded={false} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-900">
                      {msg.name}{' '}
                      <a href={`mailto:${msg.email}`} className="text-slate-400 font-normal hover:text-navy-600">
                        — {msg.email}
                      </a>
                    </p>
                    <p className="text-sm text-slate-600 mt-1 break-words">{msg.message}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      msg.status === 'new' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {msg.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(msg.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
