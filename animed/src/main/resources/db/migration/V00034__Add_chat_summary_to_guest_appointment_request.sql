ALTER TABLE guest_appointment_request
    ADD COLUMN IF NOT EXISTS chat_summary VARCHAR(2000);
