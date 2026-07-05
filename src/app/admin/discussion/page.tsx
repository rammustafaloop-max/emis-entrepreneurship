import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { AnnouncementComment, Profile } from '@/types'
import DiscussionAdmin from './DiscussionAdmin'

interface CommentWithDetails extends Omit<AnnouncementComment, 'author'> {
  author: Pick<Profile, 'full_name'>
  announcement: { title: string }
}

export default async function AdminDiscussionPage() {
  await requireAdmin()
  const supabase = createClient()

  const { data } = await supabase
    .from('announcement_comments')
    .select('*, author:profiles!author_id(full_name), announcement:announcements!announcement_id(title)')
    .order('created_at', { ascending: false })

  const comments = (data ?? []) as unknown as CommentWithDetails[]

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-navy-900">Discussion</h1>
      <DiscussionAdmin comments={comments} />
    </div>
  )
}
