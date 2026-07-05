export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
      <div className="mb-8 text-center">
        <span className="text-2xl font-bold text-navy-900">
          <span className="text-amber-500">EMIS</span> Entrepreneurship
        </span>
      </div>
      {children}
    </div>
  )
}
