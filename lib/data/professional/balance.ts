import { createServerClient } from '@/lib/supabase/server'
import { getCurrentProfessionalId } from '@/lib/supabase/auth'
import type { MonthlyBalance } from '@/lib/types'

/**
 * Get professional balance for a specific professional ID
 */
export async function getProfessionalBalance(
  professionalId: string
): Promise<MonthlyBalance[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase.rpc('get_professional_monthly_balances', {
    p_professional_id: professionalId,
    p_as_of_date: new Date().toISOString().split('T')[0],
  })

  if (error) {
    console.error('Error fetching professional balance:', error)
    throw new Error('Failed to fetch balance')
  }

  return data || []
}

/**
 * Get current professional's balance (for logged-in professional)
 */
export async function getCurrentProfessionalBalance(): Promise<MonthlyBalance[]> {
  const professionalId = await getCurrentProfessionalId()

  if (!professionalId) {
    throw new Error('Professional record not found')
  }

  return getProfessionalBalance(professionalId)
}

/**
 * Get total debt summary for a professional
 */
export async function getProfessionalDebtSummary(professionalId: string): Promise<{
  totalDebt: number
  overdueDebt: number
  totalInterest: number
  monthsWithDebt: number
}> {
  const balances = await getProfessionalBalance(professionalId)

  const summary = balances.reduce(
    (acc, balance) => {
      if (balance.total_balance > 0) {
        acc.totalDebt += balance.total_balance
        acc.totalInterest += balance.interest_amount
        acc.monthsWithDebt += 1

        if (balance.days_overdue > 0) {
          acc.overdueDebt += balance.total_balance
        }
      }
      return acc
    },
    { totalDebt: 0, overdueDebt: 0, totalInterest: 0, monthsWithDebt: 0 }
  )

  return summary
}

/**
 * Get current professional's debt summary
 */
export async function getCurrentProfessionalDebtSummary() {
  const professionalId = await getCurrentProfessionalId()

  if (!professionalId) {
    throw new Error('Professional record not found')
  }

  return getProfessionalDebtSummary(professionalId)
}

