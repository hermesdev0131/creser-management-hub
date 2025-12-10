-- ============================================
-- CRECER Database Schema v2.0
-- Complete schema with RLS, RPC functions, triggers, and indexes
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Profiles (user accounts)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL CHECK(role IN ('admin','assistant','professional')),
  active boolean DEFAULT true,
  created_at timestamp DEFAULT now()
);

-- Therapies (therapy types and commission modes)
CREATE TABLE IF NOT EXISTS therapies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  mode text NOT NULL CHECK(mode IN ('percentage','fixed','none')),
  percentage numeric(5,2) DEFAULT 25.00,
  fixed_fee numeric(12,2),
  active boolean DEFAULT true,
  created_at timestamp DEFAULT now()
);

-- Session pricing (temporal pricing)
CREATE TABLE IF NOT EXISTS session_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapy_id uuid NOT NULL REFERENCES therapies(id) ON DELETE CASCADE,
  value_per_session numeric(12,2) NOT NULL,
  valid_from date NOT NULL,
  created_at timestamp DEFAULT now(),
  UNIQUE(therapy_id, valid_from)
);

-- Patients
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  type text NOT NULL CHECK(type IN ('cud','particular')),
  active boolean DEFAULT true,
  created_at timestamp DEFAULT now()
);

-- Professionals (base record)
CREATE TABLE IF NOT EXISTS professionals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  active boolean DEFAULT true,
  created_at timestamp DEFAULT now()
);

-- Professional-Therapy relationships (supports multiple therapies)
CREATE TABLE IF NOT EXISTS professional_therapies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  therapy_id uuid NOT NULL REFERENCES therapies(id),
  created_at timestamp DEFAULT now(),
  UNIQUE(professional_id, therapy_id)
);

-- Sessions
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES professionals(id),
  patient_id uuid NOT NULL REFERENCES patients(id),
  therapy_id uuid NOT NULL REFERENCES therapies(id),
  session_date date NOT NULL,
  month int NOT NULL,
  year int NOT NULL,
  created_by uuid NOT NULL REFERENCES profiles(id),
  created_at timestamp DEFAULT now(),
  UNIQUE(professional_id, patient_id, therapy_id, session_date)
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES professionals(id),
  patient_id uuid NOT NULL REFERENCES patients(id),
  therapy_id uuid NOT NULL REFERENCES therapies(id),
  month int NOT NULL,
  year int NOT NULL,
  amount numeric(12,2) NOT NULL,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','corrected')),
  created_by uuid NOT NULL REFERENCES profiles(id),
  created_at timestamp DEFAULT now()
);

-- Interest settings (singleton)
CREATE TABLE IF NOT EXISTS interest_settings (
  id int PRIMARY KEY DEFAULT 1,
  interest_percentage numeric(5,2) NOT NULL DEFAULT 3.00,
  deadline_days int NOT NULL DEFAULT 60,
  updated_at timestamp DEFAULT now(),
  CHECK (id = 1)
);

-- Activity log (audit trail)
CREATE TABLE IF NOT EXISTS activity_log (
  id bigserial PRIMARY KEY,
  user_id uuid REFERENCES profiles(id),
  action text,
  table_name text,
  record_id uuid,
  timestamp timestamp DEFAULT now()
);

-- Insert default interest settings
INSERT INTO interest_settings (id, interest_percentage, deadline_days)
VALUES (1, 3.00, 60)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- INDEXES
-- ============================================

-- Sessions
CREATE INDEX IF NOT EXISTS sessions_professional_month_year_idx ON sessions(professional_id, month, year);
CREATE INDEX IF NOT EXISTS sessions_therapy_idx ON sessions(therapy_id);
CREATE INDEX IF NOT EXISTS sessions_patient_idx ON sessions(patient_id);
CREATE INDEX IF NOT EXISTS sessions_date_idx ON sessions(session_date);

-- Payments
CREATE INDEX IF NOT EXISTS payments_professional_month_year_idx ON payments(professional_id, month, year);
CREATE INDEX IF NOT EXISTS payments_therapy_idx ON payments(therapy_id);
CREATE INDEX IF NOT EXISTS payments_date_idx ON payments(payment_date);

-- Active flags (partial indexes for performance)
CREATE INDEX IF NOT EXISTS therapies_active_idx ON therapies(active) WHERE active = true;
CREATE INDEX IF NOT EXISTS professionals_active_idx ON professionals(active) WHERE active = true;
CREATE INDEX IF NOT EXISTS patients_active_idx ON patients(active) WHERE active = true;

-- Professional therapies
CREATE INDEX IF NOT EXISTS professional_therapies_prof_idx ON professional_therapies(professional_id);
CREATE INDEX IF NOT EXISTS professional_therapies_therapy_idx ON professional_therapies(therapy_id);

-- Temporal session value lookup optimization
CREATE INDEX IF NOT EXISTS session_values_temporal_idx ON session_values(therapy_id, valid_from DESC);

-- Activity log
CREATE INDEX IF NOT EXISTS activity_log_user_timestamp_idx ON activity_log(user_id, timestamp DESC);

-- Auth lookups
CREATE INDEX IF NOT EXISTS profiles_user_role_idx ON profiles(id, role) WHERE active = true;

-- ============================================
-- HELPER FUNCTIONS FOR RLS
-- ============================================

-- Get current user's role
CREATE OR REPLACE FUNCTION get_current_user_role()
RETURNS text AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin' AND active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Check if current user is assistant
CREATE OR REPLACE FUNCTION is_assistant()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'assistant' AND active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Get current user's professional_id (if they are a professional)
CREATE OR REPLACE FUNCTION get_current_professional_id()
RETURNS uuid AS $$
  SELECT id FROM professionals
  WHERE user_id = auth.uid() AND active = true
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapies ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE professional_therapies ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE interest_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select" ON profiles FOR SELECT
USING (is_admin() OR is_assistant() OR id = auth.uid());

CREATE POLICY "profiles_update" ON profiles FOR UPDATE
USING (is_admin() OR (id = auth.uid() AND role = (SELECT role FROM profiles WHERE id = auth.uid())));

CREATE POLICY "profiles_insert" ON profiles FOR INSERT
WITH CHECK (is_admin());

CREATE POLICY "profiles_delete" ON profiles FOR DELETE
USING (is_admin());

-- Therapies policies
CREATE POLICY "therapies_select" ON therapies FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "therapies_insert" ON therapies FOR INSERT
WITH CHECK (is_admin());

CREATE POLICY "therapies_update" ON therapies FOR UPDATE
USING (is_admin());

CREATE POLICY "therapies_delete" ON therapies FOR DELETE
USING (is_admin());

-- Session values policies
CREATE POLICY "session_values_select" ON session_values FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "session_values_insert" ON session_values FOR INSERT
WITH CHECK (is_admin());

CREATE POLICY "session_values_update" ON session_values FOR UPDATE
USING (is_admin());

CREATE POLICY "session_values_delete" ON session_values FOR DELETE
USING (is_admin());

-- Patients policies
CREATE POLICY "patients_select" ON patients FOR SELECT
USING (
  is_admin() OR is_assistant() OR
  EXISTS (
    SELECT 1 FROM sessions
    WHERE sessions.patient_id = patients.id
      AND sessions.professional_id = get_current_professional_id()
  )
);

CREATE POLICY "patients_insert" ON patients FOR INSERT
WITH CHECK (is_admin() OR is_assistant());

CREATE POLICY "patients_update" ON patients FOR UPDATE
USING (is_admin() OR is_assistant());

CREATE POLICY "patients_delete" ON patients FOR DELETE
USING (is_admin());

-- Professionals policies
CREATE POLICY "professionals_select" ON professionals FOR SELECT
USING (is_admin() OR is_assistant() OR id = get_current_professional_id());

CREATE POLICY "professionals_insert" ON professionals FOR INSERT
WITH CHECK (is_admin());

CREATE POLICY "professionals_update" ON professionals FOR UPDATE
USING (is_admin());

CREATE POLICY "professionals_delete" ON professionals FOR DELETE
USING (is_admin());

-- Professional therapies policies
CREATE POLICY "professional_therapies_select" ON professional_therapies FOR SELECT
USING (is_admin() OR is_assistant() OR professional_id = get_current_professional_id());

CREATE POLICY "professional_therapies_insert" ON professional_therapies FOR INSERT
WITH CHECK (is_admin());

CREATE POLICY "professional_therapies_update" ON professional_therapies FOR UPDATE
USING (is_admin());

CREATE POLICY "professional_therapies_delete" ON professional_therapies FOR DELETE
USING (is_admin());

-- Sessions policies
CREATE POLICY "sessions_select" ON sessions FOR SELECT
USING (is_admin() OR is_assistant() OR professional_id = get_current_professional_id());

CREATE POLICY "sessions_insert" ON sessions FOR INSERT
WITH CHECK (
  is_admin() OR is_assistant() OR (
    professional_id = get_current_professional_id() AND
    EXISTS (
      SELECT 1 FROM professionals
      WHERE id = get_current_professional_id() AND active = true
    ) AND
    (year > EXTRACT(YEAR FROM CURRENT_DATE) OR
     (year = EXTRACT(YEAR FROM CURRENT_DATE) AND
      month >= EXTRACT(MONTH FROM CURRENT_DATE)))
  )
);

CREATE POLICY "sessions_update" ON sessions FOR UPDATE
USING (
  is_admin() OR is_assistant() OR (
    professional_id = get_current_professional_id() AND
    (year > EXTRACT(YEAR FROM CURRENT_DATE) OR
     (year = EXTRACT(YEAR FROM CURRENT_DATE) AND
      month >= EXTRACT(MONTH FROM CURRENT_DATE)))
  )
);

CREATE POLICY "sessions_delete" ON sessions FOR DELETE
USING (is_admin() OR is_assistant());

-- Payments policies
CREATE POLICY "payments_select" ON payments FOR SELECT
USING (is_admin() OR is_assistant() OR professional_id = get_current_professional_id());

CREATE POLICY "payments_insert" ON payments FOR INSERT
WITH CHECK (
  is_admin() OR is_assistant() OR (
    professional_id = get_current_professional_id() AND
    EXISTS (
      SELECT 1 FROM professionals
      WHERE id = get_current_professional_id() AND active = true
    )
  )
);

CREATE POLICY "payments_update" ON payments FOR UPDATE
USING (is_admin() OR (is_assistant() AND status = 'corrected'));

CREATE POLICY "payments_delete" ON payments FOR DELETE
USING (is_admin());

-- Interest settings policies
CREATE POLICY "interest_settings_select" ON interest_settings FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "interest_settings_update" ON interest_settings FOR UPDATE
USING (is_admin());

-- Activity log policies
CREATE POLICY "activity_log_select" ON activity_log FOR SELECT
USING (is_admin() OR user_id = auth.uid());

CREATE POLICY "activity_log_insert" ON activity_log FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================
-- TRIGGERS
-- ============================================

-- Auto-populate month/year from session_date
CREATE OR REPLACE FUNCTION auto_populate_month_year()
RETURNS TRIGGER AS $$
BEGIN
  NEW.month := EXTRACT(MONTH FROM NEW.session_date);
  NEW.year := EXTRACT(YEAR FROM NEW.session_date);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sessions_auto_month_year
BEFORE INSERT OR UPDATE ON sessions
FOR EACH ROW
EXECUTE FUNCTION auto_populate_month_year();

-- Validate professional practices therapy
CREATE OR REPLACE FUNCTION validate_professional_therapy()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM professional_therapies
    WHERE professional_id = NEW.professional_id
    AND therapy_id = NEW.therapy_id
  ) THEN
    RAISE EXCEPTION 'Professional does not practice this therapy';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_session_professional_therapy
BEFORE INSERT OR UPDATE ON sessions
FOR EACH ROW
EXECUTE FUNCTION validate_professional_therapy();

CREATE TRIGGER check_payment_professional_therapy
BEFORE INSERT OR UPDATE ON payments
FOR EACH ROW
EXECUTE FUNCTION validate_professional_therapy();

-- ============================================
-- RPC FUNCTIONS (Business Logic)
-- ============================================

-- Get session value for a specific date
CREATE OR REPLACE FUNCTION get_session_value_for_date(
  p_therapy_id uuid,
  p_session_date date
) RETURNS numeric AS $$
  SELECT COALESCE(
    (SELECT value_per_session
     FROM session_values
     WHERE therapy_id = p_therapy_id
       AND valid_from <= p_session_date
     ORDER BY valid_from DESC
     LIMIT 1),
    0
  );
$$ LANGUAGE sql STABLE;

-- Calculate interest for a balance
CREATE OR REPLACE FUNCTION calculate_interest(
  p_balance numeric,
  p_month int,
  p_year int,
  p_as_of_date date DEFAULT CURRENT_DATE
) RETURNS numeric AS $$
DECLARE
  v_interest_percentage numeric;
  v_deadline_days int;
  v_due_date date;
  v_days_overdue int;
  v_interest numeric;
BEGIN
  -- Get settings
  SELECT interest_percentage, deadline_days
  INTO v_interest_percentage, v_deadline_days
  FROM interest_settings
  WHERE id = 1;

  -- Calculate due date: last day of service month + deadline
  v_due_date := (DATE_TRUNC('month', make_date(p_year, p_month, 1)) + INTERVAL '1 month - 1 day')::date + v_deadline_days;

  -- Calculate days overdue
  v_days_overdue := p_as_of_date - v_due_date;

  -- If not overdue, return 0
  IF v_days_overdue <= 0 THEN
    RETURN 0;
  END IF;

  -- Calculate interest (monthly rate, prorated by days)
  v_interest := p_balance * (v_interest_percentage / 100) * (v_days_overdue / 30.0);

  RETURN ROUND(v_interest, 2);
END;
$$ LANGUAGE plpgsql STABLE;

-- Calculate monthly commission (optimized version)
CREATE OR REPLACE FUNCTION calculate_monthly_commission(
  p_professional_id uuid,
  p_patient_id uuid,
  p_therapy_id uuid,
  p_month int,
  p_year int
) RETURNS TABLE (
  sessions_count bigint,
  total_session_value numeric,
  commission_amount numeric,
  amount_due numeric,
  payments_made numeric,
  balance numeric
) AS $$
  WITH session_data AS (
    SELECT
      s.session_date,
      get_session_value_for_date(s.therapy_id, s.session_date) AS session_value
    FROM sessions s
    WHERE s.professional_id = p_professional_id
      AND s.patient_id = p_patient_id
      AND s.therapy_id = p_therapy_id
      AND s.month = p_month
      AND s.year = p_year
  ),
  therapy_info AS (
    SELECT mode, percentage, fixed_fee
    FROM therapies
    WHERE id = p_therapy_id
  ),
  payment_data AS (
    SELECT COALESCE(SUM(amount), 0) AS total_paid
    FROM payments
    WHERE professional_id = p_professional_id
      AND patient_id = p_patient_id
      AND therapy_id = p_therapy_id
      AND month = p_month
      AND year = p_year
  )
  SELECT
    (SELECT COUNT(*) FROM session_data)::bigint AS sessions_count,
    COALESCE((SELECT SUM(session_value) FROM session_data), 0) AS total_session_value,
    CASE
      WHEN t.mode = 'percentage' THEN
        COALESCE((SELECT SUM(session_value) FROM session_data), 0) * (t.percentage / 100)
      WHEN t.mode = 'fixed' THEN
        t.fixed_fee
      ELSE 0
    END AS commission_amount,
    CASE
      WHEN t.mode = 'percentage' THEN
        COALESCE((SELECT SUM(session_value) FROM session_data), 0) * (t.percentage / 100)
      WHEN t.mode = 'fixed' THEN
        t.fixed_fee
      ELSE 0
    END AS amount_due,
    p.total_paid AS payments_made,
    CASE
      WHEN t.mode = 'percentage' THEN
        (COALESCE((SELECT SUM(session_value) FROM session_data), 0) * (t.percentage / 100)) - p.total_paid
      WHEN t.mode = 'fixed' THEN
        t.fixed_fee - p.total_paid
      ELSE 0 - p.total_paid
    END AS balance
  FROM therapy_info t
  CROSS JOIN payment_data p;
$$ LANGUAGE sql STABLE;

-- Get professional balance with interest
CREATE OR REPLACE FUNCTION get_professional_balance_with_interest(
  p_professional_id uuid,
  p_patient_id uuid,
  p_therapy_id uuid,
  p_month int,
  p_year int,
  p_as_of_date date DEFAULT CURRENT_DATE
) RETURNS TABLE (
  sessions_count bigint,
  total_session_value numeric,
  commission_amount numeric,
  amount_due numeric,
  payments_made numeric,
  principal_balance numeric,
  interest_amount numeric,
  total_balance numeric,
  due_date date,
  days_overdue int
) AS $$
DECLARE
  v_commission record;
  v_interest numeric;
  v_due_date date;
  v_days_overdue int;
  v_deadline_days int;
BEGIN
  -- Get commission calculation
  SELECT * INTO v_commission
  FROM calculate_monthly_commission(
    p_professional_id,
    p_patient_id,
    p_therapy_id,
    p_month,
    p_year
  );

  -- Get deadline
  SELECT deadline_days INTO v_deadline_days
  FROM interest_settings WHERE id = 1;

  -- Calculate due date
  v_due_date := (DATE_TRUNC('month', make_date(p_year, p_month, 1)) + INTERVAL '1 month - 1 day')::date + v_deadline_days;
  
  -- Calculate days overdue
  v_days_overdue := p_as_of_date - v_due_date;

  -- Calculate interest if overdue
  IF v_commission.balance > 0 AND v_days_overdue > 0 THEN
    v_interest := calculate_interest(v_commission.balance, p_month, p_year, p_as_of_date);
  ELSE
    v_interest := 0;
  END IF;

  -- Return complete data
  RETURN QUERY SELECT
    v_commission.sessions_count,
    v_commission.total_session_value,
    v_commission.commission_amount,
    v_commission.amount_due,
    v_commission.payments_made,
    v_commission.balance AS principal_balance,
    v_interest AS interest_amount,
    v_commission.balance + v_interest AS total_balance,
    v_due_date AS due_date,
    GREATEST(v_days_overdue, 0) AS days_overdue;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get all monthly balances for a professional
CREATE OR REPLACE FUNCTION get_professional_monthly_balances(
  p_professional_id uuid,
  p_as_of_date date DEFAULT CURRENT_DATE
) RETURNS TABLE (
  patient_id uuid,
  patient_name text,
  therapy_id uuid,
  therapy_name text,
  month int,
  year int,
  sessions_count bigint,
  amount_due numeric,
  payments_made numeric,
  principal_balance numeric,
  interest_amount numeric,
  total_balance numeric,
  due_date date,
  days_overdue int
) AS $$
  WITH professional_sessions AS (
    SELECT DISTINCT
      s.patient_id,
      s.therapy_id,
      s.month,
      s.year
    FROM sessions s
    WHERE s.professional_id = p_professional_id
  )
  SELECT
    ps.patient_id,
    pa.full_name AS patient_name,
    ps.therapy_id,
    t.name AS therapy_name,
    ps.month,
    ps.year,
    b.sessions_count,
    b.amount_due,
    b.payments_made,
    b.principal_balance,
    b.interest_amount,
    b.total_balance,
    b.due_date,
    b.days_overdue
  FROM professional_sessions ps
  JOIN patients pa ON pa.id = ps.patient_id
  JOIN therapies t ON t.id = ps.therapy_id
  CROSS JOIN LATERAL get_professional_balance_with_interest(
    p_professional_id,
    ps.patient_id,
    ps.therapy_id,
    ps.month,
    ps.year,
    p_as_of_date
  ) AS b
  WHERE b.total_balance != 0 OR 
        ps.year * 12 + ps.month >= EXTRACT(YEAR FROM p_as_of_date) * 12 + EXTRACT(MONTH FROM p_as_of_date) - 12
  ORDER BY ps.year DESC, ps.month DESC, pa.full_name;
$$ LANGUAGE sql STABLE;

-- Get professional therapies
CREATE OR REPLACE FUNCTION get_professional_therapies(
  p_professional_id uuid
) RETURNS TABLE (
  therapy_id uuid,
  therapy_name text,
  therapy_mode text,
  therapy_percentage numeric,
  therapy_fixed_fee numeric,
  assigned_date timestamp
) AS $$
  SELECT
    t.id AS therapy_id,
    t.name AS therapy_name,
    t.mode AS therapy_mode,
    t.percentage AS therapy_percentage,
    t.fixed_fee AS therapy_fixed_fee,
    pt.created_at AS assigned_date
  FROM professional_therapies pt
  JOIN therapies t ON t.id = pt.therapy_id
  WHERE pt.professional_id = p_professional_id
  ORDER BY pt.created_at DESC;
$$ LANGUAGE sql STABLE;

-- Get admin dashboard statistics
CREATE OR REPLACE FUNCTION get_admin_dashboard_stats(
  p_month int DEFAULT NULL,
  p_year int DEFAULT NULL
) RETURNS jsonb AS $$
DECLARE
  v_month int := COALESCE(p_month, EXTRACT(MONTH FROM CURRENT_DATE)::int);
  v_year int := COALESCE(p_year, EXTRACT(YEAR FROM CURRENT_DATE)::int);
  v_result jsonb;
BEGIN
  WITH stats AS (
    SELECT
      COUNT(DISTINCT s.professional_id) AS active_professionals,
      COUNT(DISTINCT s.patient_id) AS active_patients,
      COUNT(*) AS total_sessions,
      COUNT(DISTINCT s.therapy_id) AS therapies_used,
      SUM(get_session_value_for_date(s.therapy_id, s.session_date)) AS total_session_value
    FROM sessions s
    WHERE s.month = v_month AND s.year = v_year
  ),
  payments_stats AS (
    SELECT
      SUM(amount) AS total_payments_received,
      COUNT(*) AS total_payments_count
    FROM payments
    WHERE month = v_month AND year = v_year
  )
  SELECT jsonb_build_object(
    'month', v_month,
    'year', v_year,
    'active_professionals', COALESCE(s.active_professionals, 0),
    'active_patients', COALESCE(s.active_patients, 0),
    'total_sessions', COALESCE(s.total_sessions, 0),
    'therapies_used', COALESCE(s.therapies_used, 0),
    'total_session_value', COALESCE(s.total_session_value, 0),
    'total_payments_received', COALESCE(ps.total_payments_received, 0),
    'total_payments_count', COALESCE(ps.total_payments_count, 0)
  )
  INTO v_result
  FROM stats s
  CROSS JOIN payments_stats ps;

  RETURN v_result;
END;
$$ LANGUAGE plpgsql STABLE;

