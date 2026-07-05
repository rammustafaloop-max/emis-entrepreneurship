import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EMIS Entrepreneurship',
  description: 'A student entrepreneurship CAS initiative at EMIS',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
