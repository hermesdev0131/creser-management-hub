import { createServerClient } from '@/lib/supabase/server'
import type { ActivityLog } from '@/lib/types'

/**
 * Get activity log entries
 */
export async function getActivityLog(options?: {
  userId?: string
  tableName?: string
  action?: string
  limit?: number
  offset?: number
}): Promise<ActivityLog[]> {
  const supabase = createServerClient()

  let query = supabase
    .from('activity_log')
    .select('*')
    .order('timestamp', { ascending: false })

  if (options?.userId) {
    query = query.eq('user_id', options.userId)
  }

  if (options?.tableName) {
    query = query.eq('table_name', options.tableName)
  }

  if (options?.action) {
    query = query.eq('action', options.action)
  }

  if (options?.limit) {
    const offset = options.offset || 0
    query = query.range(offset, offset + options.limit - 1)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching activity log:', error)
    throw new Error('Failed to fetch activity log')
  }

  return data || []
}

/**
 * Log an activity
 */
export async function logActivity(
  action: string,
  tableName: string,
  recordId?: string
): Promise<void> {
  const supabase = createServerClient()
  
  const { data: { user } } = await supabase.auth.getUser()

  await supabase.from('activity_log').insert({
    user_id: user?.id || null,
    action,
    table_name: tableName,
    record_id: recordId || null,
  })
}

