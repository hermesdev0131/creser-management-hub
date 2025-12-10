'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/supabase/auth'
import { logActivity } from '@/lib/data/admin/activity-log'
import type { ActionResult } from '@/lib/types'

const InterestSettingsSchema = z.object({
  interest_percentage: z.number().min(0).max(100),
  deadline_days: z.number().int().positive(),
})

export async function updateInterestSettings(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const rawData = {
    interest_percentage: parseFloat(formData.get('interest_percentage') as string),
    deadline_days: parseInt(formData.get('deadline_days') as string),
  }

  const parseResult = InterestSettingsSchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors[0].message,
    }
  }

  const validatedData = parseResult.data

  const { error } = await supabase
    .from('interest_settings')
    .update({
      ...validatedData,
      updated_at: new Date().toISOString(),
    })
    .eq('id', 1)

  if (error) {
    console.error('Interest settings update error:', error)
    return { success: false, error: 'Error al actualizar la configuración' }
  }

  await logActivity('update_interest_settings', 'interest_settings', '1')
  revalidatePath('/admin/settings/interest')

  return { success: true, data: undefined }
}

