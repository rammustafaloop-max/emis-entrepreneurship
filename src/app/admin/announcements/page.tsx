import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { Announcement, Profile } from '@/types'
import AnnouncementsAdmin from './AnnouncementsAdmin'

interface AnnouncementWithAuthor extends Omit<Announcement, 'author'> {
  author: { full_name: string }
}

export default async function AdminAnnouncementsPage() {
  const adminProfile = await requireAdmin()
  const supabase = createClient()

  const { data } = await supabase
    .from('announcements')
    .select('*, author:profiles(full_name)')
    .order('created_at', { ascending: false })

  const announcements = (data ?? []) as unknown as AnnouncementWithAuthor[]

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-navy-900">Announcements</h1>
      <AnnouncementsAdmin announcements={announcements} adminProfile={adminProfile as Profile} />
    </div>
  )
}
