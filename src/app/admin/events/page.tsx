export default function AdminEventsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900 mb-4">Events</h1>
      <p className="text-slate-500">Create, edit, and delete events including guest speaker details — built in Phase 4.</p>
      {/* Future: guest_speaker_photo_url uses Storage bucket — upload UI goes here */}
      {/* Future: event_waitlist can attach here (v2) */}
    </div>
  )
}
