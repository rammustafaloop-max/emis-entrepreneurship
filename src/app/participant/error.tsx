'use client'

import { useEffect } from 'react'

export default function ParticipantError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm">
        <h2 className="text-lg font-semibold text-navy-900 mb-2">Something went wrong</h2>
        <p className="text-sm text-slate-500 mb-4">
          An unexpected error occurred. Please try again.
        </p>
        <button
          onClick={reset}
          className="px-4 py-2 bg-amber-400 text-navy-900 text-sm font-semibold rounded-lg hover:bg-amber-300 transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
