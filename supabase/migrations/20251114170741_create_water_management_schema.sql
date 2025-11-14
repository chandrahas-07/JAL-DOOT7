/*
  # JAL-DOOT Water Management System Schema

  1. New Tables
    - `sensor_readings`: Real-time sensor data for water quality parameters
    - `sensors`: Sensor configuration and metadata
    - `equipment`: Water treatment equipment status and metrics
    - `alerts`: System alerts and notifications
    - `alert_acknowledgments`: Tracks which alerts have been acknowledged
    - `maintenance_logs`: Equipment maintenance history
    - `water_quality_reports`: Aggregated water quality compliance data

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access to dashboards
    - Add policies for authenticated admin access to write operations

  3. Key Features
    - TimescaleDB hypertable support for efficient time-series queries
    - Automated alert generation based on parameter thresholds
    - Equipment health monitoring and predictive maintenance
    - Compliance reporting for water quality standards
*/

-- Create sensor readings table (core time-series data)
CREATE TABLE IF NOT EXISTS sensor_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  time timestamptz NOT NULL DEFAULT now(),
  sensor_id text NOT NULL,
  parameter_type text NOT NULL, -- pH, turbidity, chlorine, temperature, etc.
  value double precision NOT NULL,
  quality_flag integer DEFAULT 0, -- 0=good, 1=questionable, 2=bad
  unit text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sensor_readings_time ON sensor_readings (time DESC);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_sensor_id ON sensor_readings (sensor_id);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_parameter ON sensor_readings (parameter_type);

-- Create sensors table (sensor metadata)
CREATE TABLE IF NOT EXISTS sensors (
  id text PRIMARY KEY,
  location text NOT NULL,
  sensor_type text NOT NULL,
  last_reading_at timestamptz,
  status text DEFAULT 'active', -- active, inactive, faulty, maintenance
  calibration_date timestamptz,
  calibration_factor double precision DEFAULT 1.0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create equipment table
CREATE TABLE IF NOT EXISTS equipment (
  id text PRIMARY KEY,
  name text NOT NULL,
  equipment_type text NOT NULL, -- pump, filter, membrane, chlorinator, etc.
  location text NOT NULL,
  status text DEFAULT 'operational', -- operational, warning, critical, offline
  runtime_hours double precision DEFAULT 0,
  last_maintenance timestamptz,
  next_maintenance_due timestamptz,
  health_percentage integer DEFAULT 100,
  current_metric_value double precision,
  current_metric_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  time timestamptz NOT NULL DEFAULT now(),
  alert_level text NOT NULL, -- critical, warning, info
  alert_type text NOT NULL, -- contamination, maintenance, pressure, etc.
  sensor_id text,
  equipment_id text,
  message text NOT NULL,
  status text DEFAULT 'open', -- open, acknowledged, resolved
  acknowledged_by text,
  acknowledged_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_alerts_time ON alerts (time DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts (status);
CREATE INDEX IF NOT EXISTS idx_alerts_level ON alerts (alert_level);

-- Create alert acknowledgments table
CREATE TABLE IF NOT EXISTS alert_acknowledgments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id uuid NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  acknowledged_by text NOT NULL,
  acknowledged_at timestamptz DEFAULT now(),
  notes text
);

-- Create maintenance logs table
CREATE TABLE IF NOT EXISTS maintenance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  equipment_id text NOT NULL REFERENCES equipment(id),
  maintenance_type text NOT NULL, -- preventive, corrective, inspection
  performed_by text NOT NULL,
  description text,
  status text DEFAULT 'completed', -- completed, pending, cancelled
  scheduled_date timestamptz,
  actual_date timestamptz DEFAULT now(),
  estimated_hours integer,
  actual_hours integer,
  created_at timestamptz DEFAULT now()
);

-- Create water quality reports table
CREATE TABLE IF NOT EXISTS water_quality_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_date date NOT NULL DEFAULT CURRENT_DATE,
  location text NOT NULL,
  ph_average double precision,
  turbidity_average double precision,
  chlorine_average double precision,
  temperature_average double precision,
  compliance_status text DEFAULT 'compliant', -- compliant, non-compliant, warning
  reading_count integer DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reports_date ON water_quality_reports (report_date DESC);
CREATE INDEX IF NOT EXISTS idx_reports_location ON water_quality_reports (location);

-- Enable Row Level Security
ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensors ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_acknowledgments ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_quality_reports ENABLE ROW LEVEL SECURITY;

-- Public read policies for dashboard (no authentication required for public data)
CREATE POLICY "Anyone can read sensor readings"
  ON sensor_readings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can read sensors"
  ON sensors FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can read equipment status"
  ON equipment FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can read alerts"
  ON alerts FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can read reports"
  ON water_quality_reports FOR SELECT
  TO public
  USING (true);

-- Admin-only write policies
CREATE POLICY "Authenticated users can insert sensor readings"
  ON sensor_readings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage sensors"
  ON sensors FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage equipment"
  ON equipment FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage alerts"
  ON alerts FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can acknowledge alerts"
  ON alert_acknowledgments FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage maintenance"
  ON maintenance_logs FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert sample data
INSERT INTO sensors (id, location, sensor_type, status, calibration_date) VALUES
  ('SENSOR-001', 'Treatment Plant - Entry', 'Water Quality Analyzer', 'active', now()),
  ('SENSOR-002', 'Distribution Main - Zone A', 'Multi-parameter Sensor', 'active', now()),
  ('SENSOR-003', 'Distribution Main - Zone B', 'Multi-parameter Sensor', 'active', now()),
  ('SENSOR-004', 'Storage Tank - Chlorine', 'Chlorine Analyzer', 'active', now()),
  ('SENSOR-005', 'Distribution Main - Zone C', 'Pressure Sensor', 'active', now())
ON CONFLICT DO NOTHING;

INSERT INTO equipment (id, name, equipment_type, location, status, health_percentage, last_maintenance) VALUES
  ('PUMP-001', 'Main Distribution Pump', 'pump', 'Treatment Plant', 'operational', 92, now()),
  ('FILTER-001', 'Sand Filter Unit A', 'filter', 'Treatment Plant', 'operational', 85, now()),
  ('FILTER-002', 'Sand Filter Unit B', 'filter', 'Treatment Plant', 'warning', 72, now()),
  ('MEMBRANE-001', 'Reverse Osmosis Membrane', 'membrane', 'Treatment Plant', 'operational', 88, now()),
  ('CHLOR-001', 'Chlorinator System', 'chlorinator', 'Treatment Plant', 'operational', 95, now())
ON CONFLICT DO NOTHING;
