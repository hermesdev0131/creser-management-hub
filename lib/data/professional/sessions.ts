import { createServerClient } from '@/lib/supabase/server'
import { getCurrentProfessionalId } from '@/lib/supabase/auth'
import type { SessionWithRelations } from '@/lib/types'

/**
 * Get sessions for a professional
 */
export async function getProfessionalSessions(
  professionalId: string,
  options?: {
    month?: number
    year?: number
    patientId?: string
    therapyId?: string
    limit?: number
    offset?: number
  }
): Promise<SessionWithRelations[]> {
  const supabase = createServerClient()

  let query = supabase
    .from('sessions')
    .select(`
      *,
      patient:patients(id, full_name, type),
      therapy:therapies(id, name, mode),
      professional:professionals(id)
    `)
    .eq('professional_id', professionalId)
    .order('session_date', { ascending: false })

  if (options?.month) {
    query = query.eq('month', options.month)
  }

  if (options?.year) {
    query = query.eq('year', options.year)
  }

  if (options?.patientId) {
    query = query.eq('patient_id', options.patientId)
  }

  if (options?.therapyId) {
    query = query.eq('therapy_id', options.therapyId)
  }

  if (options?.limit) {
    const offset = options.offset || 0
    query = query.range(offset, offset + options.limit - 1)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching sessions:', error)
    throw new Error('Failed to fetch sessions')
  }

  return data || []
}

/**
 * Get current professional's sessions
 */
export async function getCurrentProfessionalSessions(
  options?: Parameters<typeof getProfessionalSessions>[1]
): Promise<SessionWithRelations[]> {
  const professionalId = await getCurrentProfessionalId()

  if (!professionalId) {
    throw new Error('Professional record not found')
  }

  return getProfessionalSessions(professionalId, options)
}

/**
 * Get session by ID
 */
export async function getSessionById(id: string): Promise<SessionWithRelations | null> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('sessions')
    .select(`
      *,
      patient:patients(id, full_name, type),
      therapy:therapies(id, name, mode),
      professional:professionals(id)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching session:', error)
    return null
  }

  return data
}

