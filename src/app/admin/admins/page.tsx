export default function AdminAdminsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900 mb-4">Admin Management</h1>
      <p className="text-slate-500">View current admins, add new ones by email, remove existing ones — built in Phase 4.</p>
      {/* Note: first admins (Ram, Kenzo) have their role set manually in the database.
          New admins are added through this UI — never hardcoded. */}
    </div>
  )
}
