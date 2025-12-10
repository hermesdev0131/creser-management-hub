import { createServerClient } from '@/lib/supabase/server'
import type { DashboardStats } from '@/lib/types'

/**
 * Get admin dashboard statistics
 */
export async function getAdminDashboardStats(
  month?: number,
  year?: number
): Promise<DashboardStats> {
  const supabase = createServerClient()

  const { data, error } = await supabase.rpc('get_admin_dashboard_stats', {
    p_month: month || null,
    p_year: year || null,
  })

  if (error) {
    console.error('Error fetching admin dashboard stats:', error)
    throw new Error('Failed to fetch dashboard stats')
  }

  return data as DashboardStats
}

/**
 * Get current month dashboard stats
 */
export async function getCurrentMonthDashboardStats(): Promise<DashboardStats> {
  const now = new Date()
  return getAdminDashboardStats(now.getMonth() + 1, now.getFullYear())
}

