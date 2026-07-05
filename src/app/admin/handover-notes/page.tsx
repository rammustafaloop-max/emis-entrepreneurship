export default function AdminHandoverNotesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900 mb-4">Handover Notes</h1>
      <p className="text-slate-500">
        Private page for outgoing leaders to write notes for the incoming team — built in Phase 4.
      </p>
      {/* Note: only admins can see this page; middleware enforces admin role */}
    </div>
  )
}
