import { createServerClient } from '@/lib/supabase/server'
import type { InterestSettings } from '@/lib/types'

/**
 * Get interest settings
 */
export async function getInterestSettings(): Promise<InterestSettings | null> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('interest_settings')
    .select('*')
    .eq('id', 1)
    .single()

  if (error) {
    console.error('Error fetching interest settings:', error)
    return null
  }

  return data
}

