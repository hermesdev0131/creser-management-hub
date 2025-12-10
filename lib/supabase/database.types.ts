// Auto-generated types for Supabase database
// This file would typically be generated using: npx supabase gen types typescript
// For now, we define the structure manually based on our schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          role: 'admin' | 'assistant' | 'professional'
          active: boolean
          created_at: string
        }
        Insert: {
          id: string
          full_name: string
          role: 'admin' | 'assistant' | 'professional'
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          role?: 'admin' | 'assistant' | 'professional'
          active?: boolean
          created_at?: string
        }
      }
      therapies: {
        Row: {
          id: string
          name: string
          mode: 'percentage' | 'fixed' | 'none'
          percentage: number | null
          fixed_fee: number | null
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          mode: 'percentage' | 'fixed' | 'none'
          percentage?: number | null
          fixed_fee?: number | null
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          mode?: 'percentage' | 'fixed' | 'none'
          percentage?: number | null
          fixed_fee?: number | null
          active?: boolean
          created_at?: string
        }
      }
      session_values: {
        Row: {
          id: string
          therapy_id: string
          value_per_session: number
          valid_from: string
          created_at: string
        }
        Insert: {
          id?: string
          therapy_id: string
          value_per_session: number
          valid_from: string
          created_at?: string
        }
        Update: {
          id?: string
          therapy_id?: string
          value_per_session?: number
          valid_from?: string
          created_at?: string
        }
      }
      patients: {
        Row: {
          id: string
          full_name: string
          type: 'cud' | 'particular'
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          full_name: string
          type: 'cud' | 'particular'
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          type?: 'cud' | 'particular'
          active?: boolean
          created_at?: string
        }
      }
      professionals: {
        Row: {
          id: string
          user_id: string
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          active?: boolean
          created_at?: string
        }
      }
      professional_therapies: {
        Row: {
          id: string
          professional_id: string
          therapy_id: string
          created_at: string
        }
        Insert: {
          id?: string
          professional_id: string
          therapy_id: string
          created_at?: string
        }
        Update: {
          id?: string
          professional_id?: string
          therapy_id?: string
          created_at?: string
        }
      }
      sessions: {
        Row: {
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
        Insert: {
          id?: string
          professional_id: string
          patient_id: string
          therapy_id: string
          session_date: string
          month: number
          year: number
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          professional_id?: string
          patient_id?: string
          therapy_id?: string
          session_date?: string
          month?: number
          year?: number
          created_by?: string
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          professional_id: string
          patient_id: string
          therapy_id: string
          month: number
          year: number
          amount: number
          payment_date: string
          status: 'pending' | 'approved' | 'corrected'
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          professional_id: string
          patient_id: string
          therapy_id: string
          month: number
          year: number
          amount: number
          payment_date?: string
          status?: 'pending' | 'approved' | 'corrected'
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          professional_id?: string
          patient_id?: string
          therapy_id?: string
          month?: number
          year?: number
          amount?: number
          payment_date?: string
          status?: 'pending' | 'approved' | 'corrected'
          created_by?: string
          created_at?: string
        }
      }
      interest_settings: {
        Row: {
          id: number
          interest_percentage: number
          deadline_days: number
          updated_at: string
        }
        Insert: {
          id?: number
          interest_percentage: number
          deadline_days: number
          updated_at?: string
        }
        Update: {
          id?: number
          interest_percentage?: number
          deadline_days?: number
          updated_at?: string
        }
      }
      activity_log: {
        Row: {
          id: number
          user_id: string | null
          action: string
          table_name: string
          record_id: string | null
          timestamp: string
        }
        Insert: {
          id?: number
          user_id?: string | null
          action: string
          table_name: string
          record_id?: string | null
          timestamp?: string
        }
        Update: {
          id?: number
          user_id?: string | null
          action?: string
          table_name?: string
          record_id?: string | null
          timestamp?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_session_value_for_date: {
        Args: {
          p_therapy_id: string
          p_session_date: string
        }
        Returns: number
      }
      calculate_interest: {
        Args: {
          p_balance: number
          p_month: number
          p_year: number
          p_as_of_date?: string
        }
        Returns: number
      }
      calculate_monthly_commission: {
        Args: {
          p_professional_id: string
          p_patient_id: string
          p_therapy_id: string
          p_month: number
          p_year: number
        }
        Returns: {
          sessions_count: number
          total_session_value: number
          commission_amount: number
          amount_due: number
          payments_made: number
          balance: number
        }[]
      }
      get_professional_balance_with_interest: {
        Args: {
          p_professional_id: string
          p_patient_id: string
          p_therapy_id: string
          p_month: number
          p_year: number
          p_as_of_date?: string
        }
        Returns: {
          sessions_count: number
          total_session_value: number
          commission_amount: number
          amount_due: number
          payments_made: number
          principal_balance: number
          interest_amount: number
          total_balance: number
          due_date: string
          days_overdue: number
        }[]
      }
      get_professional_monthly_balances: {
        Args: {
          p_professional_id: string
          p_as_of_date?: string
        }
        Returns: {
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
        }[]
      }
      get_professional_therapies: {
        Args: {
          p_professional_id: string
        }
        Returns: {
          therapy_id: string
          therapy_name: string
          therapy_mode: string
          therapy_percentage: number
          therapy_fixed_fee: number
          assigned_date: string
        }[]
      }
      get_admin_dashboard_stats: {
        Args: {
          p_month?: number
          p_year?: number
        }
        Returns: Json
      }
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
      is_assistant: {
        Args: Record<string, never>
        Returns: boolean
      }
      get_current_user_role: {
        Args: Record<string, never>
        Returns: string
      }
      get_current_professional_id: {
        Args: Record<string, never>
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}

