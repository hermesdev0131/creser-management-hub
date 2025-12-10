import { createServerClient } from '@/lib/supabase/server'
import { getCurrentProfessionalId } from '@/lib/supabase/auth'
import type { ProfessionalTherapyInfo } from '@/lib/types'

/**
 * Get therapies assigned to a professional
 */
export async function getProfessionalTherapies(
  professionalId: string
): Promise<ProfessionalTherapyInfo[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase.rpc('get_professional_therapies', {
    p_professional_id: professionalId,
  })

  if (error) {
    console.error('Error fetching professional therapies:', error)
    throw new Error('Failed to fetch professional therapies')
  }

  return data || []
}

/**
 * Get current professional's therapies
 */
export async function getCurrentProfessionalTherapies(): Promise<ProfessionalTherapyInfo[]> {
  const professionalId = await getCurrentProfessionalId()

  if (!professionalId) {
    throw new Error('Professional record not found')
  }

  return getProfessionalTherapies(professionalId)
}

