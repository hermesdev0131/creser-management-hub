import { createServerClient } from '@/lib/supabase/server'
import type { Therapy } from '@/lib/types'

/**
 * Get all active therapies
 */
export async function getActiveTherapies(): Promise<Therapy[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('therapies')
    .select('*')
    .eq('active', true)
    .order('name')

  if (error) {
    console.error('Error fetching therapies:', error)
    throw new Error('Failed to fetch therapies')
  }

  return data || []
}

/**
 * Get all therapies (including inactive)
 */
export async function getAllTherapies(): Promise<Therapy[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('therapies')
    .select('*')
    .order('name')

  if (error) {
    console.error('Error fetching therapies:', error)
    throw new Error('Failed to fetch therapies')
  }

  return data || []
}

/**
 * Get therapy by ID
 */
export async function getTherapyById(id: string): Promise<Therapy | null> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('therapies')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching therapy:', error)
    return null
  }

  return data
}

