import ParticipantNav from '@/components/layout/ParticipantNav'
// Future: add a /participant/resources route for a curated resources library (articles, templates, guides) (v2)
// Future: add a /participant/chat route for real-time private messaging between participants (v2)

export default function ParticipantLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <ParticipantNav />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8">{children}</main>
    </div>
  )
}
