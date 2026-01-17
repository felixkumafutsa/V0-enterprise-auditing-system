-- Create roles table
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  mfa_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create user_roles junction table
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP DEFAULT now(),
  revoked_at TIMESTAMP,
  UNIQUE(user_id, role_id)
);

-- Create audit_universe table
CREATE TABLE audit_universe (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50) NOT NULL,
  entity_name VARCHAR(255) NOT NULL,
  risk_rating VARCHAR(20) DEFAULT 'Medium',
  owner_id UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create audits table
CREATE TABLE audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_name VARCHAR(255) NOT NULL,
  audit_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'Planned',
  start_date DATE,
  end_date DATE,
  assigned_manager_id UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create audit_programs table
CREATE TABLE audit_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  procedure_name VARCHAR(255) NOT NULL,
  control_reference VARCHAR(100),
  expected_outcome TEXT,
  actual_result TEXT,
  test_result VARCHAR(20),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create evidence table
CREATE TABLE evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_program_id UUID NOT NULL REFERENCES audit_programs(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(50),
  file_hash VARCHAR(255),
  uploaded_by UUID NOT NULL REFERENCES users(id),
  uploaded_at TIMESTAMP DEFAULT now(),
  description TEXT,
  status VARCHAR(20) DEFAULT 'Active',
  file_path VARCHAR(500)
);

-- Create findings table
CREATE TABLE findings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_program_id UUID NOT NULL REFERENCES audit_programs(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  severity VARCHAR(20) NOT NULL,
  root_cause TEXT,
  status VARCHAR(50) DEFAULT 'Identified',
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create action_plans table
CREATE TABLE action_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  finding_id UUID NOT NULL REFERENCES findings(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES users(id),
  due_date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'Open',
  remediation_plan TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create audit_logs table
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  timestamp TIMESTAMP DEFAULT now(),
  ip_address VARCHAR(50),
  device_info VARCHAR(255)
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_audits_status ON audits(status);
CREATE INDEX idx_findings_status ON findings(status);
CREATE INDEX idx_findings_severity ON findings(severity);

-- Insert default roles
INSERT INTO roles (role_name, description) VALUES
  ('System Administrator', 'Full system configuration and user management'),
  ('Chief Audit Executive', 'Approves plans and views all reports'),
  ('Audit Manager', 'Creates and manages audits'),
  ('Auditor', 'Executes audits and uploads evidence'),
  ('Process Owner', 'Views assigned findings and submits remediation evidence'),
  ('Executive Viewer', 'Read-only access to executive reports');

-- Enable RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE action_plans ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Allow users to see their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

-- Allow system admins to see all users
CREATE POLICY "Admins can view all users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = auth.uid()::uuid AND r.role_name = 'System Administrator'
    )
  );

-- Allow users to view audits they're assigned to
CREATE POLICY "Users can view assigned audits" ON audits
  FOR SELECT USING (
    assigned_manager_id = auth.uid()::uuid OR
    EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = auth.uid()::uuid AND r.role_name IN ('Chief Audit Executive', 'System Administrator')
    )
  );

-- Allow users to view findings
CREATE POLICY "Users can view findings" ON findings
  FOR SELECT USING (true);

-- Allow users to view action plans assigned to them
CREATE POLICY "Users can view assigned action plans" ON action_plans
  FOR SELECT USING (
    owner_id = auth.uid()::uuid OR
    EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = auth.uid()::uuid AND r.role_name IN ('Chief Audit Executive', 'Audit Manager', 'System Administrator')
    )
  );
