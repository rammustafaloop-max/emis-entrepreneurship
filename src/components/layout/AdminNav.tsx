'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const links = [
  { href: '/admin/dashboard',       label: 'Dashboard' },
  { href: '/admin/participants',     label: 'Participants' },
  { href: '/admin/announcements',   label: 'Announcements' },
  { href: '/admin/events',          label: 'Events' },
  { href: '/admin/roadmap',         label: 'Roadmap' },
  { href: '/admin/submissions',     label: 'Submissions' },
  { href: '/admin/discussion',      label: 'Discussion' },
  { href: '/admin/admins',          label: 'Admins' },
  { href: '/admin/handover-notes',  label: 'Handover' },
]

export default function AdminNav() {
  const pathname = usePathname()
  return (
    <nav className="bg-navy-950 text-white border-b border-navy-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/admin/dashboard" className="font-bold text-sm tracking-tight flex items-center gap-2">
            <span className="text-amber-400">EMIS</span>
            <span className="text-white/60 font-normal">Admin</span>
          </Link>
          <div className="flex items-center gap-0.5">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors',
                  pathname.startsWith(href)
                    ? 'bg-white/10 text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                )}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="text-xs text-white/50 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </form>
      </div>
    </nav>
  )
}
