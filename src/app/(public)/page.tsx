import Link from 'next/link'
import Button from '@/components/ui/Button'

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 flex flex-col items-center text-center gap-8">
      <div className="flex flex-col items-center gap-4 max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
          EMIS CAS Programme
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-navy-900 text-balance leading-tight">
          Build something real<br />
          <span className="text-amber-500">while still in school</span>
        </h1>
        <p className="text-lg text-slate-600 text-balance">
          The EMIS Entrepreneurship CAS initiative brings together ~65 students to develop ideas,
          learn from founders, and ship real work — from sketchbook to pitch.
        </p>
      </div>
      <div className="flex gap-3">
        <Link href="/register">
          <Button variant="secondary" size="lg">Join the programme</Button>
        </Link>
        <Link href="/about">
          <Button variant="ghost" size="lg">Learn more</Button>
        </Link>
      </div>
      {/* Future: stats / social proof block can go here (v2) */}
    </div>
  )
}
