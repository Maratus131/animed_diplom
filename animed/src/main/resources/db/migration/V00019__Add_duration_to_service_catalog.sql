-- Add duration_minutes column to service_catalog table
ALTER TABLE service_catalog
ADD COLUMN duration_minutes INTEGER DEFAULT 30 NOT NULL;

-- Update existing services with default duration of 30 minutes
UPDATE service_catalog SET duration_minutes = 30 WHERE duration_minutes IS NULL;
