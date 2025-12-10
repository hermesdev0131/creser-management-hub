'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getCurrentProfessionalId } from '@/lib/supabase/auth'
import { logActivity } from '@/lib/data/admin/activity-log'
import type { ActionResult } from '@/lib/types'

const CreatePaymentSchema = z.object({
  professional_id: z.string().uuid(),
  patient_id: z.string().uuid(),
  therapy_id: z.string().uuid(),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(2100),
  amount: z.number().positive(),
  payment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export async function createPayment(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const supabase = createServerClient()

  // Get authenticated user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, error: 'No autenticado' }
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, active')
    .eq('id', user.id)
    .single()

  if (!profile?.active) {
    return { success: false, error: 'Cuenta inactiva' }
  }

  // Parse and validate input
  const rawData = {
    professional_id: formData.get('professional_id') as string,
    patient_id: formData.get('patient_id') as string,
    therapy_id: formData.get('therapy_id') as string,
    month: parseInt(formData.get('month') as string),
    year: parseInt(formData.get('year') as string),
    amount: parseFloat(formData.get('amount') as string),
    payment_date: formData.get('payment_date') as string,
  }

  const parseResult = CreatePaymentSchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors[0].message,
    }
  }

  const validatedData = parseResult.data

  // Business logic validation for professionals
  if (profile.role === 'professional') {
    const currentProfessionalId = await getCurrentProfessionalId()

    if (!currentProfessionalId) {
      return { success: false, error: 'Registro de profesional no encontrado' }
    }

    // Verify this professional can only add their own payments
    if (validatedData.professional_id !== currentProfessionalId) {
      return { success: false, error: 'No puede agregar pagos para otros profesionales' }
    }

    // Verify professional is active
    const { data: professional } = await supabase
      .from('professionals')
      .select('active')
      .eq('id', currentProfessionalId)
      .single()

    if (!professional?.active) {
      return { success: false, error: 'Cuenta de profesional inactiva' }
    }

    // Verify therapy assignment
    const { data: therapyAssignment } = await supabase
      .from('professional_therapies')
      .select('id')
      .eq('professional_id', currentProfessionalId)
      .eq('therapy_id', validatedData.therapy_id)
      .single()

    if (!therapyAssignment) {
      return { success: false, error: 'No está asignado a esta terapia' }
    }
  }

  // Insert payment
  const { data: payment, error: insertError } = await supabase
    .from('payments')
    .insert({
      professional_id: validatedData.professional_id,
      patient_id: validatedData.patient_id,
      therapy_id: validatedData.therapy_id,
      month: validatedData.month,
      year: validatedData.year,
      amount: validatedData.amount,
      payment_date: validatedData.payment_date,
      status: 'pending',
      created_by: user.id,
    })
    .select('id')
    .single()

  if (insertError) {
    console.error('Payment insert error:', insertError)
    return { success: false, error: 'Error al crear el pago' }
  }

  // Log activity
  await logActivity('create_payment', 'payments', payment.id)

  // Revalidate paths
  revalidatePath('/dashboard')
  revalidatePath('/payments')

  return { success: true, data: { id: payment.id } }
}

