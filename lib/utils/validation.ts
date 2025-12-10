import { z } from 'zod'

/**
 * Common validation schemas
 */

export const uuidSchema = z.string().uuid('ID inválido')

export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD)')

export const positiveNumberSchema = z.number().positive('Debe ser un número positivo')

export const monthSchema = z.number().int().min(1).max(12, 'Mes debe estar entre 1 y 12')

export const yearSchema = z.number().int().min(2000).max(2100, 'Año debe estar entre 2000 y 2100')

export const currencySchema = z.number().nonnegative('El monto debe ser positivo o cero').multipleOf(0.01)

export const percentageSchema = z.number().min(0).max(100, 'Porcentaje debe estar entre 0 y 100')

/**
 * Validate that a date is not in the future
 */
export function isNotFutureDate(date: string): boolean {
  const inputDate = new Date(date)
  const today = new Date()
  today.setHours(23, 59, 59, 999) // End of today
  return inputDate <= today
}

/**
 * Validate that a date is in current month or future
 */
export function isCurrentOrFutureMonth(date: string): boolean {
  const inputDate = new Date(date)
  const today = new Date()
  
  const inputYear = inputDate.getFullYear()
  const inputMonth = inputDate.getMonth()
  const currentYear = today.getFullYear()
  const currentMonth = today.getMonth()
  
  return (inputYear > currentYear) || (inputYear === currentYear && inputMonth >= currentMonth)
}

/**
 * Check if a month/year combination is in the past
 */
export function isPastMonth(month: number, year: number): boolean {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1
  
  return year < currentYear || (year === currentYear && month < currentMonth)
}

/**
 * Check if a month/year combination is current or future
 */
export function isCurrentOrFutureMonthYear(month: number, year: number): boolean {
  return !isPastMonth(month, year)
}

