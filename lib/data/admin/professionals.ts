import { createServerClient } from '@/lib/supabase/server'
import type { Professional, ProfessionalWithRelations } from '@/lib/types'

/**
 * Get all professionals with their profiles
 */
export async function getAllProfessionals(): Promise<ProfessionalWithRelations[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('professionals')
    .select(`
      *,
      profile:profiles(id, full_name, role, active)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching professionals:', error)
    throw new Error('Failed to fetch professionals')
  }

  return data || []
}

/**
 * Get active professionals
 */
export async function getActiveProfessionals(): Promise<ProfessionalWithRelations[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('professionals')
    .select(`
      *,
      profile:profiles(id, full_name, role, active)
    `)
    .eq('active', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching professionals:', error)
    throw new Error('Failed to fetch professionals')
  }

  return data || []
}

/**
 * Get professional by ID
 */
export async function getProfessionalById(id: string): Promise<ProfessionalWithRelations | null> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('professionals')
    .select(`
      *,
      profile:profiles(id, full_name, role, active)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching professional:', error)
    return null
  }

  return data
}

/**
 * Get professional by user ID
 */
export async function getProfessionalByUserId(userId: string): Promise<Professional | null> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('professionals')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) {
    console.error('Error fetching professional:', error)
    return null
  }

  return data
}

