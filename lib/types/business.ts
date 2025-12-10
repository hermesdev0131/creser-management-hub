// Business logic types

export interface MonthlyBalance {
  patient_id: string
  patient_name: string
  therapy_id: string
  therapy_name: string
  month: number
  year: number
  sessions_count: number
  amount_due: number
  payments_made: number
  principal_balance: number
  interest_amount: number
  total_balance: number
  due_date: string
  days_overdue: number
}

export interface DashboardStats {
  month: number
  year: number
  active_professionals: number
  active_patients: number
  total_sessions: number
  therapies_used: number
  total_session_value: number
  total_payments_received: number
  total_payments_count: number
}

export interface ProfessionalTherapyInfo {
  therapy_id: string
  therapy_name: string
  therapy_mode: string
  therapy_percentage: number
  therapy_fixed_fee: number
  assigned_date: string
}

export interface CommissionCalculation {
  sessions_count: number
  total_session_value: number
  commission_amount: number
  amount_due: number
  payments_made: number
  balance: number
}

export interface BalanceWithInterest extends CommissionCalculation {
  principal_balance: number
  interest_amount: number
  total_balance: number
  due_date: string
  days_overdue: number
}

// Form data types
export interface SessionFormData {
  professional_id: string
  patient_id: string
  therapy_id: string
  session_date: string
}

export interface PaymentFormData {
  professional_id: string
  patient_id: string
  therapy_id: string
  month: number
  year: number
  amount: number
  payment_date: string
}

export interface TherapyFormData {
  name: string
  mode: 'percentage' | 'fixed' | 'none'
  percentage?: number
  fixed_fee?: number
}

export interface SessionValueFormData {
  therapy_id: string
  value_per_session: number
  valid_from: string
}

export interface PatientFormData {
  full_name: string
  type: 'cud' | 'particular'
}

export interface InterestSettingsFormData {
  interest_percentage: number
  deadline_days: number
}

// Action result types
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string }

// Pagination types
export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

