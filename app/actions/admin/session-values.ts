'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/supabase/auth'
import { logActivity } from '@/lib/data/admin/activity-log'
import type { ActionResult } from '@/lib/types'

const SessionValueSchema = z.object({
  therapy_id: z.string().uuid(),
  value_per_session: z.number().positive('El valor debe ser positivo'),
  valid_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export async function createSessionValue(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const rawData = {
    therapy_id: formData.get('therapy_id') as string,
    value_per_session: parseFloat(formData.get('value_per_session') as string),
    valid_from: formData.get('valid_from') as string,
  }

  const parseResult = SessionValueSchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors[0].message,
    }
  }

  const validatedData = parseResult.data

  // Check for duplicate valid_from for same therapy
  const { data: existing } = await supabase
    .from('session_values')
    .select('id')
    .eq('therapy_id', validatedData.therapy_id)
    .eq('valid_from', validatedData.valid_from)
    .maybeSingle()

  if (existing) {
    return {
      success: false,
      error: 'Ya existe un valor para esta fecha en esta terapia',
    }
  }

  const { data: sessionValue, error } = await supabase
    .from('session_values')
    .insert(validatedData)
    .select('id')
    .single()

  if (error) {
    console.error('Session value insert error:', error)
    return { success: false, error: 'Error al crear el valor de sesión' }
  }

  await logActivity('create_session_value', 'session_values', sessionValue.id)
  revalidatePath('/admin/session-values')
  revalidatePath('/admin/therapies')

  return { success: true, data: { id: sessionValue.id } }
}

