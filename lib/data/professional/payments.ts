import { createServerClient } from '@/lib/supabase/server'
import { getCurrentProfessionalId } from '@/lib/supabase/auth'
import type { PaymentWithRelations } from '@/lib/types'

/**
 * Get payments for a professional
 */
export async function getProfessionalPayments(
  professionalId: string,
  options?: {
    month?: number
    year?: number
    patientId?: string
    therapyId?: string
    status?: 'pending' | 'approved' | 'corrected'
    limit?: number
    offset?: number
  }
): Promise<PaymentWithRelations[]> {
  const supabase = createServerClient()

  let query = supabase
    .from('payments')
    .select(`
      *,
      patient:patients(id, full_name, type),
      therapy:therapies(id, name, mode),
      professional:professionals(id)
    `)
    .eq('professional_id', professionalId)
    .order('payment_date', { ascending: false })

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

  if (options?.status) {
    query = query.eq('status', options.status)
  }

  if (options?.limit) {
    const offset = options.offset || 0
    query = query.range(offset, offset + options.limit - 1)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching payments:', error)
    throw new Error('Failed to fetch payments')
  }

  return data || []
}

/**
 * Get current professional's payments
 */
export async function getCurrentProfessionalPayments(
  options?: Parameters<typeof getProfessionalPayments>[1]
): Promise<PaymentWithRelations[]> {
  const professionalId = await getCurrentProfessionalId()

  if (!professionalId) {
    throw new Error('Professional record not found')
  }

  return getProfessionalPayments(professionalId, options)
}

/**
 * Get payment by ID
 */
export async function getPaymentById(id: string): Promise<PaymentWithRelations | null> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('payments')
    .select(`
      *,
      patient:patients(id, full_name, type),
      therapy:therapies(id, name, mode),
      professional:professionals(id)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching payment:', error)
    return null
  }

  return data
}

