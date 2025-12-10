'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAssistant } from '@/lib/supabase/auth'
import { logActivity } from '@/lib/data/admin/activity-log'
import type { ActionResult } from '@/lib/types'

const PatientSchema = z.object({
  full_name: z.string().min(1, 'El nombre es requerido'),
  type: z.enum(['cud', 'particular']),
})

export async function createPatient(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAssistant()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const rawData = {
    full_name: formData.get('full_name') as string,
    type: formData.get('type') as 'cud' | 'particular',
  }

  const parseResult = PatientSchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors[0].message,
    }
  }

  const validatedData = parseResult.data

  const { data: patient, error } = await supabase
    .from('patients')
    .insert(validatedData)
    .select('id')
    .single()

  if (error) {
    console.error('Patient insert error:', error)
    return { success: false, error: 'Error al crear el paciente' }
  }

  await logActivity('create_patient', 'patients', patient.id)
  revalidatePath('/assistant/patients')
  revalidatePath('/patients')

  return { success: true, data: { id: patient.id } }
}

export async function updatePatient(
  patientId: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAssistant()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const rawData = {
    full_name: formData.get('full_name') as string,
    type: formData.get('type') as 'cud' | 'particular',
  }

  const parseResult = PatientSchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors[0].message,
    }
  }

  const validatedData = parseResult.data

  const { error } = await supabase
    .from('patients')
    .update(validatedData)
    .eq('id', patientId)

  if (error) {
    console.error('Patient update error:', error)
    return { success: false, error: 'Error al actualizar el paciente' }
  }

  await logActivity('update_patient', 'patients', patientId)
  revalidatePath('/assistant/patients')
  revalidatePath('/patients')

  return { success: true, data: undefined }
}

