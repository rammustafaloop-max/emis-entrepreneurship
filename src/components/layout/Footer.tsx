export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
        <p>EMIS Entrepreneurship CAS &mdash; {new Date().getFullYear()}</p>
        <p>A student-run initiative</p>
      </div>
    </footer>
  )
}
