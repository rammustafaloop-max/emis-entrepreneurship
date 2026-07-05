'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/team', label: 'Team' },
  { href: '/announcements', label: 'News' },
  { href: '/contact', label: 'Contact' },
]

export default function PublicNav() {
  const pathname = usePathname()
  return (
    <nav className="bg-navy-900 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex h-16 items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight flex items-center gap-2">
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
                pathname === href
                  ? 'bg-white/10 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              )}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/login"
            className="ml-3 px-4 py-1.5 rounded-lg bg-amber-400 text-navy-900 text-sm font-semibold hover:bg-amber-300 transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    </nav>
  )
}
