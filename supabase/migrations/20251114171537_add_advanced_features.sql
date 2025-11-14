/*
  # Add Advanced Features for JAL-DOOT System
  
  1. New Tables
    - `users`: User management with roles
    - `maintenance_tasks`: Predictive maintenance tracking
    - `system_performance`: System efficiency metrics
    - `membrane_health`: Membrane-specific performance data
    
  2. Modifications
    - Add more detailed sensor readings
    - Add user authentication data
    - Add maintenance prediction data
*/

-- Create users table for user management
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'technician', -- admin, technician, operator, viewer
  phone text,
  location text,
  status text DEFAULT 'active', -- active, inactive, suspended
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create maintenance tasks table
CREATE TABLE IF NOT EXISTS maintenance_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id text NOT NULL REFERENCES equipment(id),
  task_type text NOT NULL, -- preventive, corrective, inspection, chemical_clean
  priority text NOT NULL DEFAULT 'medium', -- low, medium, high, critical
  status text DEFAULT 'scheduled', -- scheduled, in_progress, completed, cancelled
  description text,
  predicted_date timestamptz,
  scheduled_date timestamptz,
  completed_date timestamptz,
  assigned_to uuid REFERENCES users(id),
  estimated_hours integer,
  actual_hours integer,
  cost numeric(10,2),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_maintenance_equipment ON maintenance_tasks(equipment_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_status ON maintenance_tasks(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_priority ON maintenance_tasks(priority);

-- Create system performance table
CREATE TABLE IF NOT EXISTS system_performance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  time timestamptz NOT NULL DEFAULT now(),
  overall_efficiency numeric(5,2), -- 0-100%
  water_production_liters numeric(12,2),
  energy_consumed_kwh numeric(8,3),
  energy_cost numeric(8,2),
  water_quality_score numeric(5,2), -- 0-100%
  system_uptime numeric(5,2), -- 0-100%
  membrane_flow_rate numeric(8,2), -- LMH
  backwash_count integer DEFAULT 0,
  chemical_clean_required boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_performance_time ON system_performance(time DESC);

-- Create membrane health table
CREATE TABLE IF NOT EXISTS membrane_health (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  time timestamptz NOT NULL DEFAULT now(),
  membrane_id text NOT NULL,
  transmembrane_pressure numeric(8,3), -- bar
  pressure_trend text, -- stable, increasing, decreasing
  fouling_degree numeric(5,2), -- 0-100%
  flux_rate numeric(8,2), -- LMH
  bacterial_count integer DEFAULT 0, -- CFU/100ml
  turbidity_reduction numeric(5,2), -- percentage
  estimated_remaining_life_days integer,
  chemical_clean_scheduled boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_membrane_time ON membrane_health(time DESC);
CREATE INDEX IF NOT EXISTS idx_membrane_id ON membrane_health(membrane_id);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE membrane_health ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Anyone can read maintenance tasks"
  ON maintenance_tasks FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can read system performance"
  ON system_performance FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can read membrane health"
  ON membrane_health FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can read users"
  ON users FOR SELECT
  TO public
  USING (true);

-- Authenticated write policies
CREATE POLICY "Authenticated users can manage maintenance"
  ON maintenance_tasks FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can insert performance data"
  ON system_performance FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can insert membrane data"
  ON membrane_health FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage users"
  ON users FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert sample users
INSERT INTO users (email, full_name, role, phone, location, status) VALUES
  ('admin@jaldoot.local', 'Admin User', 'admin', '9876543210', 'Head Office', 'active'),
  ('tech1@jaldoot.local', 'Rajesh Kumar', 'technician', '9876543211', 'Treatment Plant', 'active'),
  ('tech2@jaldoot.local', 'Priya Sharma', 'technician', '9876543212', 'Treatment Plant', 'active'),
  ('op1@jaldoot.local', 'Arjun Singh', 'operator', '9876543213', 'Treatment Plant', 'active'),
  ('viewer@jaldoot.local', 'Data Analyst', 'viewer', '9876543214', 'Head Office', 'active')
ON CONFLICT DO NOTHING;

-- Insert sample maintenance tasks
INSERT INTO maintenance_tasks (equipment_id, task_type, priority, status, description, predicted_date, scheduled_date, estimated_hours) VALUES
  ('FILTER-002', 'chemical_clean', 'high', 'scheduled', 'Chemical cleaning required - high fouling detected', now() + interval '2 days', now() + interval '3 days', 4),
  ('PUMP-001', 'preventive', 'medium', 'scheduled', 'Routine pump maintenance and oil change', now() + interval '7 days', now() + interval '10 days', 2),
  ('MEMBRANE-001', 'inspection', 'medium', 'scheduled', 'Membrane integrity and performance check', now() + interval '5 days', now() + interval '5 days', 3),
  ('CHLOR-001', 'corrective', 'critical', 'in_progress', 'Chlorinator calibration issue detected', now() - interval '1 day', now(), 2),
  ('FILTER-001', 'preventive', 'low', 'completed', 'Sand filter media replacement', now() - interval '30 days', now() - interval '25 days', 3)
ON CONFLICT DO NOTHING;

-- Insert sample system performance data
INSERT INTO system_performance (overall_efficiency, water_production_liters, energy_consumed_kwh, energy_cost, water_quality_score, system_uptime, membrane_flow_rate, backwash_count) VALUES
  (92.5, 8450.50, 3.2, 45.60, 98.5, 99.8, 75.3, 4),
  (91.8, 8320.25, 3.1, 44.20, 97.8, 99.9, 74.8, 3),
  (93.2, 8650.75, 3.3, 46.80, 99.2, 99.7, 76.1, 5),
  (90.5, 8120.00, 3.0, 42.60, 96.5, 99.5, 73.5, 3)
ON CONFLICT DO NOTHING;

-- Insert sample membrane health data
INSERT INTO membrane_health (membrane_id, transmembrane_pressure, pressure_trend, fouling_degree, flux_rate, bacterial_count, turbidity_reduction, estimated_remaining_life_days, chemical_clean_scheduled) VALUES
  ('MEMBRANE-001', 0.85, 'stable', 45.0, 75.3, 0, 99.95, 480, false),
  ('MEMBRANE-002', 1.20, 'increasing', 65.0, 72.1, 0, 99.90, 420, true),
  ('MEMBRANE-003', 0.92, 'stable', 52.0, 74.8, 0, 99.92, 450, false),
  ('MEMBRANE-004', 1.15, 'increasing', 72.0, 71.5, 0, 99.88, 380, true)
ON CONFLICT DO NOTHING;
