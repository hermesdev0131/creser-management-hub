'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/supabase/auth'
import { logActivity } from '@/lib/data/admin/activity-log'
import type { ActionResult } from '@/lib/types'

const TherapySchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  mode: z.enum(['percentage', 'fixed', 'none']),
  percentage: z.number().min(0).max(100).optional().nullable(),
  fixed_fee: z.number().positive().optional().nullable(),
})

export async function createTherapy(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const rawData = {
    name: formData.get('name') as string,
    mode: formData.get('mode') as 'percentage' | 'fixed' | 'none',
    percentage: formData.get('percentage') ? parseFloat(formData.get('percentage') as string) : null,
    fixed_fee: formData.get('fixed_fee') ? parseFloat(formData.get('fixed_fee') as string) : null,
  }

  const parseResult = TherapySchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors[0].message,
    }
  }

  const validatedData = parseResult.data

  const { data: therapy, error } = await supabase
    .from('therapies')
    .insert({
      name: validatedData.name,
      mode: validatedData.mode,
      percentage: validatedData.percentage,
      fixed_fee: validatedData.fixed_fee,
    })
    .select('id')
    .single()

  if (error) {
    console.error('Therapy insert error:', error)
    return { success: false, error: 'Error al crear la terapia' }
  }

  await logActivity('create_therapy', 'therapies', therapy.id)
  revalidatePath('/admin/therapies')

  return { success: true, data: { id: therapy.id } }
}

export async function updateTherapy(
  therapyId: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const rawData = {
    name: formData.get('name') as string,
    mode: formData.get('mode') as 'percentage' | 'fixed' | 'none',
    percentage: formData.get('percentage') ? parseFloat(formData.get('percentage') as string) : null,
    fixed_fee: formData.get('fixed_fee') ? parseFloat(formData.get('fixed_fee') as string) : null,
  }

  const parseResult = TherapySchema.safeParse(rawData)
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors[0].message,
    }
  }

  const validatedData = parseResult.data

  const { error } = await supabase
    .from('therapies')
    .update({
      name: validatedData.name,
      mode: validatedData.mode,
      percentage: validatedData.percentage,
      fixed_fee: validatedData.fixed_fee,
    })
    .eq('id', therapyId)

  if (error) {
    console.error('Therapy update error:', error)
    return { success: false, error: 'Error al actualizar la terapia' }
  }

  await logActivity('update_therapy', 'therapies', therapyId)
  revalidatePath('/admin/therapies')

  return { success: true, data: undefined }
}

export async function toggleTherapyActive(
  therapyId: string,
  active: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin()
  } catch (error) {
    return { success: false, error: 'Permisos insuficientes' }
  }

  const supabase = createServerClient()

  const { error } = await supabase
    .from('therapies')
    .update({ active })
    .eq('id', therapyId)

  if (error) {
    return { success: false, error: 'Error al actualizar la terapia' }
  }

  await logActivity(
    active ? 'activate_therapy' : 'deactivate_therapy',
    'therapies',
    therapyId
  )
  revalidatePath('/admin/therapies')

  return { success: true, data: undefined }
}

