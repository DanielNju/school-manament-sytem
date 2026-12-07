-- HSMS Database Schema (PostgreSQL 16)
-- Single-school deployment with school_id on top-level tables for future multi-tenancy

CREATE TABLE IF NOT EXISTS schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  logo_url TEXT,
  motto VARCHAR(255),
  address TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),
  website VARCHAR(255),
  registration_no VARCHAR(100),
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES schools(id),
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(50) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'locked')),
  must_change_password BOOLEAN DEFAULT FALSE,
  twofa_enabled BOOLEAN DEFAULT FALSE,
  twofa_secret_enc TEXT,
  last_login_at TIMESTAMPTZ,
  failed_attempts INT DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  is_system BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
  scope VARCHAR(50) DEFAULT 'ALL' CHECK (scope IN ('ALL', 'SCHOOL', 'DEPARTMENT', 'CLASS', 'SUBJECT', 'SELF', 'CHILDREN')),
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  department_id UUID,
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_to TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  family_id VARCHAR(100) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  user_agent TEXT,
  ip VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource VARCHAR(100),
  resource_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Academic structure
CREATE TABLE IF NOT EXISTS academic_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES schools(id),
  name VARCHAR(50) NOT NULL,
  start_date DATE,
  end_date DATE,
  status VARCHAR(50) DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'closed', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID REFERENCES academic_years(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  sequence INT DEFAULT 1,
  start_date DATE,
  end_date DATE,
  status VARCHAR(50) DEFAULT 'planned'
);

CREATE TABLE IF NOT EXISTS grade_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES schools(id),
  name VARCHAR(50) NOT NULL,
  sequence INT DEFAULT 1,
  is_legacy BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS pathways (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES schools(id),
  name VARCHAR(100) NOT NULL,
  parent_id UUID REFERENCES pathways(id),
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES schools(id),
  name VARCHAR(100) NOT NULL,
  head_staff_id UUID
);

CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id UUID REFERENCES departments(id),
  code VARCHAR(20) NOT NULL,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50),
  is_compulsory BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID REFERENCES academic_years(id),
  grade_level_id UUID REFERENCES grade_levels(id),
  pathway_id UUID REFERENCES pathways(id),
  name VARCHAR(50) NOT NULL,
  stream VARCHAR(20),
  class_teacher_id UUID,
  capacity INT,
  UNIQUE(academic_year_id, grade_level_id, name, stream)
);

-- Students
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  admission_no VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  last_name VARCHAR(100) NOT NULL,
  gender VARCHAR(20),
  dob DATE,
  photo_url TEXT,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'transferred', 'suspended', 'graduated', 'withdrawn')),
  admission_date DATE,
  previous_school TEXT,
  house_id UUID,
  residence VARCHAR(20) DEFAULT 'day' CHECK (residence IN ('day', 'boarder')),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS guardians (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  relationship VARCHAR(50),
  phone VARCHAR(50),
  email VARCHAR(255),
  address TEXT
);

CREATE TABLE IF NOT EXISTS student_guardians (
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  guardian_id UUID REFERENCES guardians(id) ON DELETE CASCADE,
  relationship VARCHAR(50),
  is_primary BOOLEAN DEFAULT FALSE,
  can_view_fees BOOLEAN DEFAULT TRUE,
  can_view_discipline BOOLEAN DEFAULT TRUE,
  can_view_medical BOOLEAN DEFAULT FALSE,
  PRIMARY KEY (student_id, guardian_id)
);

-- Staff
CREATE TABLE IF NOT EXISTS staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  employee_no VARCHAR(50),
  tsc_no VARCHAR(50),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  gender VARCHAR(20),
  phone VARCHAR(50),
  email VARCHAR(255),
  department_id UUID REFERENCES departments(id),
  employment_type VARCHAR(50),
  status VARCHAR(50) DEFAULT 'active',
  hired_on DATE,
  qualifications JSONB DEFAULT '[]'
);

-- Enrolments
CREATE TABLE IF NOT EXISTS enrolments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  academic_year_id UUID REFERENCES academic_years(id),
  status VARCHAR(50) DEFAULT 'active',
  start_date DATE,
  end_date DATE
);

-- Assessments & marks
CREATE TABLE IF NOT EXISTS assessment_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS grading_scales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  is_default BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS grading_bands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scale_id UUID REFERENCES grading_scales(id),
  grade VARCHAR(10) NOT NULL,
  min_score NUMERIC(6,2),
  max_score NUMERIC(6,2),
  points INT,
  remark VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term_id UUID REFERENCES terms(id),
  assessment_type_id UUID REFERENCES assessment_types(id),
  name VARCHAR(200) NOT NULL,
  weight_percent INT DEFAULT 100,
  grading_scale_id UUID REFERENCES grading_scales(id),
  status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'locked', 'published')),
  opens_at TIMESTAMPTZ,
  closes_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS assessment_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id),
  subject_id UUID REFERENCES subjects(id),
  max_marks NUMERIC(6,2) DEFAULT 100,
  teacher_id UUID REFERENCES staff(id),
  status VARCHAR(50) DEFAULT 'open',
  locked_at TIMESTAMPTZ,
  locked_by UUID REFERENCES users(id),
  UNIQUE(assessment_id, class_id, subject_id)
);

CREATE TABLE IF NOT EXISTS marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_subject_id UUID REFERENCES assessment_subjects(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  score NUMERIC(6,2),
  status VARCHAR(50) DEFAULT 'entered' CHECK (status IN ('entered', 'absent', 'exempt')),
  entered_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  UNIQUE(assessment_subject_id, student_id)
);

-- Finance
CREATE TABLE IF NOT EXISTS fee_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS fee_structures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID REFERENCES academic_years(id),
  term_id UUID REFERENCES terms(id),
  grade_level_id UUID REFERENCES grade_levels(id),
  residence VARCHAR(20) DEFAULT 'all',
  name VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS fee_structure_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  structure_id UUID REFERENCES fee_structures(id) ON DELETE CASCADE,
  category_id UUID REFERENCES fee_categories(id),
  amount_cents BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS fee_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) UNIQUE,
  balance_cents BIGINT DEFAULT 0,
  credit_cents BIGINT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_no VARCHAR(50) UNIQUE NOT NULL,
  fee_account_id UUID REFERENCES fee_accounts(id) ON DELETE CASCADE,
  term_id UUID REFERENCES terms(id),
  total_cents BIGINT NOT NULL,
  status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'part_paid', 'paid', 'void')),
  issued_on DATE,
  due_on DATE
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_no VARCHAR(50) UNIQUE NOT NULL,
  fee_account_id UUID REFERENCES fee_accounts(id) ON DELETE CASCADE,
  amount_cents BIGINT NOT NULL,
  method VARCHAR(50) NOT NULL,
  reference VARCHAR(100),
  received_on DATE,
  recorded_by UUID REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'posted' CHECK (status IN ('posted', 'reversed')),
  reversal_of UUID REFERENCES payments(id),
  reversal_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS termly_fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_name VARCHAR(50) NOT NULL,
  term VARCHAR(20) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  UNIQUE(class_name, term)
);

CREATE TABLE IF NOT EXISTS student_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name VARCHAR(200),
  admission_no VARCHAR(50),
  term VARCHAR(20),
  phone VARCHAR(50),
  amount NUMERIC(12,2),
  receipt_number VARCHAR(100),
  transaction_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pending_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checkout_id VARCHAR(100),
  student_name VARCHAR(200),
  admission_no VARCHAR(50),
  term VARCHAR(20),
  phone VARCHAR(50),
  amount NUMERIC(12,2),
  status VARCHAR(50) DEFAULT 'pending',
  merchant_request_id VARCHAR(100),
  checkout_request_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default school
INSERT INTO schools (id, name, motto, email, phone, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Githiga Boys High School', 'Center of Academic Excellence', 'info@githigaboys.sc.ke', '+254700000000', 'Githiga, Kenya')
ON CONFLICT (id) DO NOTHING;
