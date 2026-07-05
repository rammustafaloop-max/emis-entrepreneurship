export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 py-16">
      <h1 className="text-3xl font-bold text-navy-900 mb-8">Contact</h1>
      <p className="text-slate-500">
        The contact form will be built in Phase 2 — it writes submissions to the
        <code className="text-xs bg-slate-100 px-1 rounded ml-1">contact_messages</code> table.
      </p>
      {/* Future: contact form writes to contact_messages; admins review from admin panel */}
    </div>
  )
}
