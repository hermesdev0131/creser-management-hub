import { createServerClient } from './server'
import type { Role, Profile } from '@/lib/types'

/**
 * Get the current authenticated user
 */
export async function getUser() {
  const supabase = createServerClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user
}

/**
 * Get the current user's profile
 */
export async function getUserProfile(): Promise<Profile | null> {
  const supabase = createServerClient()
  const user = await getUser()

  if (!user) {
    return null
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile) {
    return null
  }

  return profile
}

/**
 * Get the current user's role
 */
export async function getUserRole(): Promise<Role | null> {
  const profile = await getUserProfile()
  return profile?.role || null
}

/**
 * Check if the current user is an admin
 */
export async function isAdmin(): Promise<boolean> {
  const role = await getUserRole()
  return role === 'admin'
}

/**
 * Check if the current user is an assistant
 */
export async function isAssistant(): Promise<boolean> {
  const role = await getUserRole()
  return role === 'assistant'
}

/**
 * Check if the current user is a professional
 */
export async function isProfessional(): Promise<boolean> {
  const role = await getUserRole()
  return role === 'professional'
}

/**
 * Get the current user's professional ID (if they are a professional)
 */
export async function getCurrentProfessionalId(): Promise<string | null> {
  const supabase = createServerClient()
  const user = await getUser()

  if (!user) {
    return null
  }

  const { data: professional, error } = await supabase
    .from('professionals')
    .select('id')
    .eq('user_id', user.id)
    .eq('active', true)
    .single()

  if (error || !professional) {
    return null
  }

  return professional.id
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth() {
  const user = await getUser()
  
  if (!user) {
    throw new Error('Authentication required')
  }

  return user
}

/**
 * Require a specific role - throws if user doesn't have the role
 */
export async function requireRole(allowedRoles: Role | Role[]) {
  const user = await requireAuth()
  const profile = await getUserProfile()

  if (!profile) {
    throw new Error('Profile not found')
  }

  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles]

  if (!roles.includes(profile.role)) {
    throw new Error('Insufficient permissions')
  }

  if (!profile.active) {
    throw new Error('Account is inactive')
  }

  return profile
}

/**
 * Require admin role
 */
export async function requireAdmin() {
  return requireRole('admin')
}

/**
 * Require assistant role
 */
export async function requireAssistant() {
  return requireRole(['admin', 'assistant'])
}

/**
 * Require professional role
 */
export async function requireProfessional() {
  return requireRole('professional')
}

