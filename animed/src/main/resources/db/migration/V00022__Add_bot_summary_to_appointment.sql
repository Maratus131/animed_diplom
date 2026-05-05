ALTER TABLE appointment
ADD COLUMN IF NOT EXISTS bot_summary VARCHAR(2000);

UPDATE appointment a
SET bot_summary = ac.bot_summary
FROM appointment_card ac
WHERE ac.appointment_id = a.id
  AND ac.bot_summary IS NOT NULL
  AND (a.bot_summary IS NULL OR a.bot_summary = '');

