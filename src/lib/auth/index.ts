import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Profile, UserRole } from '@/types'

export async function getSession() {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

export async function getUser() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getProfile(): Promise<Profile | null> {
  const supabase = createClient()
  const user = await getUser()
  if (!user) return null
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  return data as Profile | null
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) redirect('/login')
  return session
}

export async function requireRole(role: UserRole): Promise<Profile> {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if ((profile as Profile).role !== role) redirect('/participant/dashboard')
  return profile as Profile
}

export async function requireAdmin() {
  return requireRole('admin')
}
