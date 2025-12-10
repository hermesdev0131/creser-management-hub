'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getCurrentProfessionalId } from '@/lib/supabase/auth'
import { logActivity } from '@/lib/data/admin/activity-log'
import type { ActionResult } from '@/lib/types'

const CreateSessionSchema = z.object({
  professional_id: z.string().uuid(),
  patient_id: z.string().uuid(),
  therapy_id: z.string().uuid(),
  session_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export async function createSession(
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
    session_date: formData.get('session_date') as string,
  }

  const parseResult = CreateSessionSchema.safeParse(rawData)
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

    // Verify this professional can only add their own sessions
    if (validatedData.professional_id !== currentProfessionalId) {
      return { success: false, error: 'No puede agregar sesiones para otros profesionales' }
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

    // Verify date is current month or future
    const sessionDate = new Date(validatedData.session_date)
    const now = new Date()
    const sessionMonth = sessionDate.getFullYear() * 12 + sessionDate.getMonth()
    const currentMonth = now.getFullYear() * 12 + now.getMonth()

    if (sessionMonth < currentMonth) {
      return {
        success: false,
        error: 'No puede agregar sesiones de meses pasados',
      }
    }
  }

  // Check for duplicates
  const { data: existingSession } = await supabase
    .from('sessions')
    .select('id')
    .eq('professional_id', validatedData.professional_id)
    .eq('patient_id', validatedData.patient_id)
    .eq('therapy_id', validatedData.therapy_id)
    .eq('session_date', validatedData.session_date)
    .maybeSingle()

  if (existingSession) {
    return { success: false, error: 'Ya existe una sesión para esta fecha' }
  }

  // Insert session (month/year auto-populated by trigger)
  const { data: session, error: insertError } = await supabase
    .from('sessions')
    .insert({
      professional_id: validatedData.professional_id,
      patient_id: validatedData.patient_id,
      therapy_id: validatedData.therapy_id,
      session_date: validatedData.session_date,
      month: new Date(validatedData.session_date).getMonth() + 1,
      year: new Date(validatedData.session_date).getFullYear(),
      created_by: user.id,
    })
    .select('id')
    .single()

  if (insertError) {
    console.error('Session insert error:', insertError)
    return { success: false, error: 'Error al crear la sesión' }
  }

  // Log activity
  await logActivity('create_session', 'sessions', session.id)

  // Revalidate paths
  revalidatePath('/dashboard')
  revalidatePath('/sessions')

  return { success: true, data: { id: session.id } }
}

export async function deleteSession(sessionId: string): Promise<ActionResult> {
  const supabase = createServerClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, error: 'No autenticado' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  // Only admin and assistant can delete
  if (profile?.role !== 'admin' && profile?.role !== 'assistant') {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const { error } = await supabase
    .from('sessions')
    .delete()
    .eq('id', sessionId)

  if (error) {
    return { success: false, error: 'Error al eliminar la sesión' }
  }

  await logActivity('delete_session', 'sessions', sessionId)
  revalidatePath('/sessions')

  return { success: true, data: undefined }
}

