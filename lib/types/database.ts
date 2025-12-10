// Database types matching the Supabase schema

export type Role = 'admin' | 'assistant' | 'professional'
export type TherapyMode = 'percentage' | 'fixed' | 'none'
export type PatientType = 'cud' | 'particular'
export type PaymentStatus = 'pending' | 'approved' | 'corrected'

export interface Profile {
  id: string
  full_name: string
  role: Role
  active: boolean
  created_at: string
}

export interface Therapy {
  id: string
  name: string
  mode: TherapyMode
  percentage: number | null
  fixed_fee: number | null
  active: boolean
  created_at: string
}

export interface SessionValue {
  id: string
  therapy_id: string
  value_per_session: number
  valid_from: string
  created_at: string
}

export interface Patient {
  id: string
  full_name: string
  type: PatientType
  active: boolean
  created_at: string
}

export interface Professional {
  id: string
  user_id: string
  active: boolean
  created_at: string
}

export interface ProfessionalTherapy {
  id: string
  professional_id: string
  therapy_id: string
  created_at: string
}

export interface Session {
  id: string
  professional_id: string
  patient_id: string
  therapy_id: string
  session_date: string
  month: number
  year: number
  created_by: string
  created_at: string
}

export interface Payment {
  id: string
  professional_id: string
  patient_id: string
  therapy_id: string
  month: number
  year: number
  amount: number
  payment_date: string
  status: PaymentStatus
  created_by: string
  created_at: string
}

export interface InterestSettings {
  id: number
  interest_percentage: number
  deadline_days: number
  updated_at: string
}

export interface ActivityLog {
  id: number
  user_id: string | null
  action: string
  table_name: string
  record_id: string | null
  timestamp: string
}

// Extended types with relations
export interface SessionWithRelations extends Session {
  patient?: Patient
  therapy?: Therapy
  professional?: Professional
}

export interface PaymentWithRelations extends Payment {
  patient?: Patient
  therapy?: Therapy
  professional?: Professional
}

export interface ProfessionalWithRelations extends Professional {
  profile?: Profile
  therapies?: Therapy[]
}

