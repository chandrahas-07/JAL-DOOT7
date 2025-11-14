/*
  # Insert Sample Sensor Data for Visualization

  This migration populates the database with realistic sensor readings
  to demonstrate the water quality monitoring system with real-time graphs and gauges.
*/

-- Insert sample pH readings
INSERT INTO sensor_readings (sensor_id, parameter_type, value, unit, quality_flag, time) VALUES
  ('SENSOR-001', 'pH', 7.2, '', 0, now() - interval '50 minutes'),
  ('SENSOR-001', 'pH', 7.15, '', 0, now() - interval '40 minutes'),
  ('SENSOR-001', 'pH', 7.18, '', 0, now() - interval '30 minutes'),
  ('SENSOR-001', 'pH', 7.25, '', 0, now() - interval '20 minutes'),
  ('SENSOR-001', 'pH', 7.22, '', 0, now() - interval '10 minutes'),
  ('SENSOR-001', 'pH', 7.20, '', 0, now()),
  ('SENSOR-002', 'pH', 7.3, '', 0, now() - interval '40 minutes'),
  ('SENSOR-002', 'pH', 7.28, '', 0, now() - interval '30 minutes'),
  ('SENSOR-002', 'pH', 7.32, '', 0, now() - interval '20 minutes'),
  ('SENSOR-002', 'pH', 7.30, '', 0, now())
ON CONFLICT DO NOTHING;

-- Insert sample Turbidity readings
INSERT INTO sensor_readings (sensor_id, parameter_type, value, unit, quality_flag, time) VALUES
  ('SENSOR-001', 'Turbidity', 0.08, 'NTU', 0, now() - interval '50 minutes'),
  ('SENSOR-001', 'Turbidity', 0.07, 'NTU', 0, now() - interval '40 minutes'),
  ('SENSOR-001', 'Turbidity', 0.09, 'NTU', 0, now() - interval '30 minutes'),
  ('SENSOR-001', 'Turbidity', 0.06, 'NTU', 0, now() - interval '20 minutes'),
  ('SENSOR-001', 'Turbidity', 0.08, 'NTU', 0, now() - interval '10 minutes'),
  ('SENSOR-001', 'Turbidity', 0.05, 'NTU', 0, now()),
  ('SENSOR-002', 'Turbidity', 0.12, 'NTU', 1, now() - interval '40 minutes'),
  ('SENSOR-002', 'Turbidity', 0.10, 'NTU', 0, now() - interval '30 minutes'),
  ('SENSOR-002', 'Turbidity', 0.08, 'NTU', 0, now() - interval '20 minutes'),
  ('SENSOR-002', 'Turbidity', 0.07, 'NTU', 0, now())
ON CONFLICT DO NOTHING;

-- Insert sample TDS readings
INSERT INTO sensor_readings (sensor_id, parameter_type, value, unit, quality_flag, time) VALUES
  ('SENSOR-003', 'TDS', 320, 'mg/L', 0, now() - interval '50 minutes'),
  ('SENSOR-003', 'TDS', 315, 'mg/L', 0, now() - interval '40 minutes'),
  ('SENSOR-003', 'TDS', 325, 'mg/L', 0, now() - interval '30 minutes'),
  ('SENSOR-003', 'TDS', 310, 'mg/L', 0, now() - interval '20 minutes'),
  ('SENSOR-003', 'TDS', 318, 'mg/L', 0, now() - interval '10 minutes'),
  ('SENSOR-003', 'TDS', 312, 'mg/L', 0, now()),
  ('SENSOR-004', 'TDS', 280, 'mg/L', 0, now() - interval '40 minutes'),
  ('SENSOR-004', 'TDS', 275, 'mg/L', 0, now() - interval '30 minutes'),
  ('SENSOR-004', 'TDS', 285, 'mg/L', 0, now() - interval '20 minutes'),
  ('SENSOR-004', 'TDS', 290, 'mg/L', 0, now())
ON CONFLICT DO NOTHING;

-- Insert sample Chlorine readings
INSERT INTO sensor_readings (sensor_id, parameter_type, value, unit, quality_flag, time) VALUES
  ('SENSOR-004', 'Chlorine', 0.5, 'mg/L', 0, now() - interval '50 minutes'),
  ('SENSOR-004', 'Chlorine', 0.52, 'mg/L', 0, now() - interval '40 minutes'),
  ('SENSOR-004', 'Chlorine', 0.48, 'mg/L', 0, now() - interval '30 minutes'),
  ('SENSOR-004', 'Chlorine', 0.51, 'mg/L', 0, now() - interval '20 minutes'),
  ('SENSOR-004', 'Chlorine', 0.49, 'mg/L', 0, now())
ON CONFLICT DO NOTHING;

-- Insert sample Temperature readings
INSERT INTO sensor_readings (sensor_id, parameter_type, value, unit, quality_flag, time) VALUES
  ('SENSOR-001', 'Temperature', 28.5, '°C', 0, now() - interval '50 minutes'),
  ('SENSOR-001', 'Temperature', 28.3, '°C', 0, now() - interval '40 minutes'),
  ('SENSOR-001', 'Temperature', 28.7, '°C', 0, now() - interval '30 minutes'),
  ('SENSOR-001', 'Temperature', 28.4, '°C', 0, now() - interval '20 minutes'),
  ('SENSOR-001', 'Temperature', 28.6, '°C', 0, now())
ON CONFLICT DO NOTHING;

-- Insert sample Pressure readings
INSERT INTO sensor_readings (sensor_id, parameter_type, value, unit, quality_flag, time) VALUES
  ('SENSOR-005', 'Pressure', 1.5, 'bar', 0, now() - interval '50 minutes'),
  ('SENSOR-005', 'Pressure', 1.52, 'bar', 0, now() - interval '40 minutes'),
  ('SENSOR-005', 'Pressure', 1.48, 'bar', 0, now() - interval '30 minutes'),
  ('SENSOR-005', 'Pressure', 1.55, 'bar', 0, now() - interval '20 minutes'),
  ('SENSOR-005', 'Pressure', 1.51, 'bar', 0, now())
ON CONFLICT DO NOTHING;
