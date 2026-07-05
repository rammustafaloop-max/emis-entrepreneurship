'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'

export default function RegisterPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [cohortYear, setCohortYear] = useState(new Date().getFullYear())
  const [classOrGrade, setClassOrGrade] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          cohort_year: cohortYear,
          class_or_grade: classOrGrade || null,
        },
      },
    })
    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }
    router.push('/participant/dashboard')
    router.refresh()
  }

  return (
    <Card className="w-full max-w-sm">
      <h1 className="text-xl font-bold text-navy-900 mb-6">Create account</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          id="fullName"
          label="Full name"
          type="text"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          placeholder="Your name"
          required
          autoComplete="name"
        />
        <Input
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@school.com"
          required
          autoComplete="email"
        />
        <Input
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Choose a strong password"
          required
          minLength={8}
          autoComplete="new-password"
        />
        <Input
          id="cohortYear"
          label="Cohort year"
          type="number"
          value={cohortYear}
          onChange={e => setCohortYear(Number(e.target.value))}
          required
          min={2020}
          max={2035}
        />
        <Input
          id="classOrGrade"
          label="Class / Grade (optional)"
          type="text"
          value={classOrGrade}
          onChange={e => setClassOrGrade(e.target.value)}
          placeholder="e.g. Grade 11, IB Year 1"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={loading} className="w-full mt-2">
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link href="/login" className="text-navy-700 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  )
}
