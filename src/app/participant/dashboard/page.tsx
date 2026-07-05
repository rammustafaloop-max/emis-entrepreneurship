import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth'
import { Card, CardTitle, CardDescription } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Link from 'next/link'
import { Profile, SiteSetting } from '@/types'

const quickLinks = [
  { href: '/participant/announcements', label: 'Announcements', description: 'Latest news from the team' },
  { href: '/participant/events',        label: 'Events',         description: 'Upcoming workshops & speakers' },
  { href: '/participant/roadmap',       label: 'Roadmap',        description: 'Where we are in the programme' },
  { href: '/participant/submissions',   label: 'Submissions',    description: 'Your ideas & reflections' },
]

export default async function ParticipantDashboard() {
  await requireAuth()
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profileData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single()
  const profile = profileData as Profile | null

  const { data: settingData } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'welcome_message')
    .single()
  const setting = settingData as Pick<SiteSetting, 'value'> | null

  const welcomeMessage = setting?.value ?? 'Welcome to EMIS Entrepreneurship!'

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome banner */}
      <div className="rounded-2xl bg-navy-900 text-white px-8 py-10">
        <p className="text-amber-400 text-sm font-semibold mb-1">
          {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          {welcomeMessage.replace('{name}', profile?.full_name ?? 'there')}
        </h1>
        <p className="text-white/60 text-sm">
          Signed in as <span className="text-white/80">{profile?.full_name}</span>
          {' · '}
          <Badge variant="info" className="bg-white/10 text-white/70">
            {profile?.role ?? 'participant'}
          </Badge>
        </p>
      </div>

      {/* Quick links */}
      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Quick links</h2>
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
      </div>
    </div>
  )
}
