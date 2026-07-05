'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const links = [
  { href: '/participant/dashboard',     label: 'Dashboard' },
  { href: '/participant/announcements', label: 'Announcements' },
  { href: '/participant/events',        label: 'Events' },
  { href: '/participant/roadmap',       label: 'Roadmap' },
  { href: '/participant/submissions',   label: 'Submissions' },
  { href: '/participant/profile',       label: 'Profile' },
]

export default function ParticipantNav() {
  const pathname = usePathname()
  return (
    <nav className="bg-navy-900 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex h-16 items-center justify-between">
        <Link href="/participant/dashboard" className="font-bold text-lg tracking-tight flex items-center gap-2">
          <span className="text-amber-400">EMIS</span>
          <span className="text-white/80 font-normal">Entrepreneurship</span>
        </Link>
        <div className="flex items-center gap-1">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                pathname.startsWith(href)
                  ? 'bg-white/10 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              )}
            >
              {label}
            </Link>
          ))}
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="ml-3 px-3 py-1.5 rounded-md text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </nav>
  )
}
