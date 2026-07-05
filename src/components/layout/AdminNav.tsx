'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const links = [
  { href: '/admin/dashboard',      label: 'Dashboard' },
  { href: '/admin/participants',    label: 'Participants' },
  { href: '/admin/announcements',  label: 'Announcements' },
  { href: '/admin/events',         label: 'Events' },
  { href: '/admin/roadmap',        label: 'Roadmap' },
  { href: '/admin/submissions',    label: 'Submissions' },
  { href: '/admin/discussion',     label: 'Discussion' },
  { href: '/admin/admins',         label: 'Admins' },
  { href: '/admin/handover-notes', label: 'Handover' },
]

export default function AdminNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <nav className="bg-navy-950 text-white border-b border-navy-800 relative z-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex h-14 items-center justify-between">
        {/* Logo — links to admin dashboard */}
        <Link
          href="/admin/dashboard"
          className="font-bold text-sm tracking-tight flex items-center gap-2 shrink-0"
          onClick={() => setOpen(false)}
        >
          <span className="text-amber-400">EMIS</span>
          <span className="text-white/60 font-normal">Admin</span>
        </Link>

        {/* Desktop links + sign out */}
        <div className="hidden lg:flex items-center gap-0.5 flex-1 mx-4">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap',
                pathname.startsWith(href)
                  ? 'bg-white/10 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              )}
            >
              {label}
            </Link>
          ))}
        </div>
        <form action="/auth/signout" method="post" className="hidden lg:block ml-auto">
          <button
            type="submit"
            className="text-xs text-white/50 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </form>

        {/* Hamburger (tablet + mobile) */}
        <button
          className="lg:hidden p-2 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors"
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

      {/* Mobile/tablet dropdown */}
      {open && (
        <div className="lg:hidden border-t border-navy-800 bg-navy-950 px-4 pt-2 pb-4 grid grid-cols-2 gap-1">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                'block px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                pathname.startsWith(href)
                  ? 'bg-white/10 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              )}
            >
              {label}
            </Link>
          ))}
          <div className="col-span-2 mt-2 border-t border-navy-800 pt-2">
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="w-full text-left px-3 py-2.5 rounded-md text-sm text-white/50 hover:text-white hover:bg-white/10 transition-colors"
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
