import { createClient } from '@/lib/supabase/server'
import { Announcement } from '@/types'
import AnnouncementCard from '@/components/shared/AnnouncementCard'

export const revalidate = 60 // revalidate at most once per minute

type AnnouncementWithAuthor = Announcement & { author: { full_name: string } }

export default async function PublicAnnouncementsPage() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('announcements')
    .select('*, author:profiles(full_name)')
    .eq('is_public', true)
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })

  const announcements = (data as unknown as AnnouncementWithAuthor[]) ?? []

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-navy-900 mb-2">News & Announcements</h1>
        <p className="text-slate-500">Updates from the programme team.</p>
      </div>

      {error && (
        <p className="text-red-600 text-sm">
          Could not load announcements — please try again later.
        </p>
      )}

      {!error && announcements.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-slate-500 font-medium">No announcements yet.</p>
          <p className="text-slate-400 text-sm mt-1">Check back soon — the team will post updates here.</p>
        </div>
      )}

      {announcements.length > 0 && (
        <div className="flex flex-col gap-4">
          {announcements.map((a, i) => (
            <AnnouncementCard
              key={a.id}
              announcement={a}
              featured={a.is_pinned && i === 0}
            />
          ))}
        </div>
      )}
    </div>
  )
}
