export default function PublicAnnouncementsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <h1 className="text-3xl font-bold text-navy-900 mb-8">News & Announcements</h1>
      <p className="text-slate-500">
        Public announcements will appear here — built in Phase 2.
      </p>
      {/* Future: reads announcements where is_public = true, ordered by is_pinned then created_at */}
    </div>
  )
}
