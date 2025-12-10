import { createServerClient } from '@/lib/supabase/server'
import type { Patient } from '@/lib/types'

/**
 * Get all active patients
 */
export async function getActivePatients(): Promise<Patient[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('active', true)
    .order('full_name')

  if (error) {
    console.error('Error fetching patients:', error)
    throw new Error('Failed to fetch patients')
  }

  return data || []
}

/**
 * Get all patients (including inactive)
 */
export async function getAllPatients(): Promise<Patient[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('full_name')

  if (error) {
    console.error('Error fetching patients:', error)
    throw new Error('Failed to fetch patients')
  }

  return data || []
}

/**
 * Get patient by ID
 */
export async function getPatientById(id: string): Promise<Patient | null> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching patient:', error)
    return null
  }

  return data
}

