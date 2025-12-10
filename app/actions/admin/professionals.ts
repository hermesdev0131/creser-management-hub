'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/supabase/auth'
import { logActivity } from '@/lib/data/admin/activity-log'
import type { ActionResult } from '@/lib/types'

export async function assignTherapyToProfessional(
  professionalId: string,
  therapyId: string
): Promise<ActionResult> {
  try {
    await requireAdmin()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  // Check if already assigned
  const { data: existing } = await supabase
    .from('professional_therapies')
    .select('id')
    .eq('professional_id', professionalId)
    .eq('therapy_id', therapyId)
    .maybeSingle()

  if (existing) {
    return { success: false, error: 'Ya está asignado a esta terapia' }
  }

  const { error } = await supabase.from('professional_therapies').insert({
    professional_id: professionalId,
    therapy_id: therapyId,
  })

  if (error) {
    console.error('Assign therapy error:', error)
    return { success: false, error: 'Error al asignar la terapia' }
  }

  await logActivity('assign_therapy', 'professional_therapies', professionalId)
  revalidatePath(`/admin/professionals/${professionalId}`)

  return { success: true, data: undefined }
}

export async function removeTherapyFromProfessional(
  professionalId: string,
  therapyId: string
): Promise<ActionResult> {
  try {
    await requireAdmin()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const { error } = await supabase
    .from('professional_therapies')
    .delete()
    .eq('professional_id', professionalId)
    .eq('therapy_id', therapyId)

  if (error) {
    console.error('Remove therapy error:', error)
    return { success: false, error: 'Error al remover la terapia' }
  }

  await logActivity('remove_therapy', 'professional_therapies', professionalId)
  revalidatePath(`/admin/professionals/${professionalId}`)

  return { success: true, data: undefined }
}

export async function toggleProfessionalActive(
  professionalId: string,
  active: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const { error } = await supabase
    .from('professionals')
    .update({ active })
    .eq('id', professionalId)

  if (error) {
    return { success: false, error: 'Error al actualizar el profesional' }
  }

  await logActivity(
    active ? 'activate_professional' : 'deactivate_professional',
    'professionals',
    professionalId
  )
  revalidatePath('/admin/professionals')
  revalidatePath(`/admin/professionals/${professionalId}`)

  return { success: true, data: undefined }
}

