import { createServerClient } from '@/lib/supabase/server'
import type { SessionValue } from '@/lib/types'

/**
 * Get all session values for a therapy
 */
export async function getSessionValuesByTherapy(therapyId: string): Promise<SessionValue[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('session_values')
    .select('*')
    .eq('therapy_id', therapyId)
    .order('valid_from', { ascending: false })

  if (error) {
    console.error('Error fetching session values:', error)
    throw new Error('Failed to fetch session values')
  }

  return data || []
}

/**
 * Get session value for a specific date
 */
export async function getSessionValueForDate(
  therapyId: string,
  sessionDate: string
): Promise<number> {
  const supabase = createServerClient()

  const { data, error } = await supabase.rpc('get_session_value_for_date', {
    p_therapy_id: therapyId,
    p_session_date: sessionDate,
  })

  if (error) {
    console.error('Error fetching session value:', error)
    throw new Error('Failed to fetch session value')
  }

  return data || 0
}

/**
 * Get all session values (for admin)
 */
export async function getAllSessionValues(): Promise<SessionValue[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('session_values')
    .select('*, therapy:therapies(name)')
    .order('valid_from', { ascending: false })

  if (error) {
    console.error('Error fetching session values:', error)
    throw new Error('Failed to fetch session values')
  }

  return data || []
}

