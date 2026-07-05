'use client'

import { useState } from 'react'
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
  const [open, setOpen] = useState(false)

  return (
    <nav className="bg-navy-900 text-white relative z-40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex h-16 items-center justify-between">
        {/* Logo — links to participant dashboard */}
        <Link
          href="/participant/dashboard"
          className="font-bold text-lg tracking-tight flex items-center gap-2 shrink-0"
          onClick={() => setOpen(false)}
        >
          <span className="text-amber-400">EMIS</span>
          <span className="text-white/80 font-normal">Entrepreneurship</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden sm:flex items-center gap-1">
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
          <form action="/auth/signout" method="post" className="ml-2">
            <button
              type="submit"
              className="px-3 py-1.5 rounded-md text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>

        {/* Hamburger (mobile only) */}
        <button
          className="sm:hidden p-2 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          onClick={() => setOpen(v => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="sm:hidden border-t border-white/10 bg-navy-900 px-4 pt-2 pb-4 flex flex-col gap-1">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                'block px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                pathname.startsWith(href)
                  ? 'bg-white/10 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              )}
            >
              {label}
            </Link>
          ))}
          <div className="mt-2 border-t border-white/10 pt-2">
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="w-full text-left px-3 py-2.5 rounded-md text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </nav>
  )
}
