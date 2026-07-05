import Link from 'next/link'
import Button from '@/components/ui/Button'

// PLACEHOLDER COPY — swap these strings with real content when ready
const HERO = {
  eyebrow: 'EMIS CAS Programme',
  headline: ['Build something real', 'while still in school'],
  body:
    'The EMIS Entrepreneurship CAS initiative brings together ~65 students to develop original ideas, learn from working founders, and take a project from first sketch to final pitch — all while earning CAS hours.',
}

const PILLARS = [
  {
    number: '01',
    title:  'Develop your idea',
    body:   'Work through structured frameworks for problem identification, market thinking, and early validation. No prior business knowledge required — just curiosity.',
  },
  {
    number: '02',
    title:  'Learn from founders',
    body:   "Guest speakers with real experience building companies join us throughout the year to share what school didn't teach them.",
  },
  {
    number: '03',
    title:  'Pitch for real',
    body:   'The programme culminates in a pitch day. You present your idea to a panel, get feedback, and leave with something you actually made.',
  },
]

const CTA_BANNER = {
  heading: 'Ready to start?',
  body:    'Registration is open to all EMIS students. Create an account to access the full programme portal.',
}

export default function HomePage() {
  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="bg-navy-900 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-24 flex flex-col items-center text-center gap-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400 bg-white/10 px-4 py-1.5 rounded-full">
            {HERO.eyebrow}
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-balance leading-tight max-w-3xl">
            {HERO.headline[0]}<br />
            <span className="text-amber-400">{HERO.headline[1]}</span>
          </h1>
          <p className="text-lg text-white/70 text-balance max-w-2xl">
            {HERO.body}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/register">
              <Button variant="secondary" size="lg">Join the programme</Button>
            </Link>
            <Link href="/about">
              <Button
                variant="ghost"
                size="lg"
                className="text-white/80 hover:text-white hover:bg-white/10"
              >
                Learn more
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Pillars ──────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-12 text-center">
          How it works
        </h2>
        <div className="grid sm:grid-cols-3 gap-10">
          {PILLARS.map(p => (
            <div key={p.number} className="flex flex-col gap-4">
              <span className="text-3xl font-extrabold text-amber-400/60">{p.number}</span>
              <h3 className="text-xl font-bold text-navy-900">{p.title}</h3>
              <p className="text-slate-600 leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA banner ───────────────────────────────────────────── */}
      <section className="bg-amber-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-navy-900">{CTA_BANNER.heading}</h2>
            <p className="text-navy-800/80 mt-1 max-w-lg">{CTA_BANNER.body}</p>
          </div>
          <Link href="/register" className="shrink-0">
            <Button variant="primary" size="lg">Create account</Button>
          </Link>
        </div>
      </section>

      {/* Future: stats / social proof block (participant count, pitches completed) can go here (v2) */}
    </div>
  )
}
