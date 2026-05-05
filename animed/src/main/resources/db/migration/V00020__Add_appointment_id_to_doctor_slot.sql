-- Add appointment_id column to doctor_slot table to track which appointment uses this slot
ALTER TABLE doctor_slot
ADD COLUMN appointment_id UUID;

-- Note: We don't add a foreign key constraint to appointment table because:
-- 1. It creates circular dependency during cancellation
-- 2. It allows for flexible slot management
-- 3. Logical consistency is maintained at application level
