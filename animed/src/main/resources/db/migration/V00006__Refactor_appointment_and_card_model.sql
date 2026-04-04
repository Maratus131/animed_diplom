ALTER TABLE appointment
ADD COLUMN visit_reason VARCHAR(1000);

ALTER TABLE appointment
ADD COLUMN status VARCHAR(32);

ALTER TABLE appointment
ADD COLUMN created_at TIMESTAMP;

UPDATE appointment a
SET visit_reason = a.notes,
    status = s.status_name,
    created_at = COALESCE(a.datetime, CURRENT_TIMESTAMP)
FROM status s
WHERE a.status_id = s.status_id;

UPDATE appointment
SET visit_reason = COALESCE(visit_reason, notes),
    status = COALESCE(status, 'NEW'),
    created_at = COALESCE(created_at, datetime, CURRENT_TIMESTAMP);

ALTER TABLE appointment
ALTER COLUMN visit_reason SET NOT NULL;

ALTER TABLE appointment
ALTER COLUMN status SET NOT NULL;

ALTER TABLE appointment
ALTER COLUMN created_at SET NOT NULL;

ALTER TABLE appointment
DROP CONSTRAINT fk_appointment_status;

ALTER TABLE appointment
DROP COLUMN status_id;

ALTER TABLE appointment
DROP COLUMN notes;

ALTER TABLE appointment
DROP COLUMN type;

DROP TABLE status;

ALTER TABLE appointment_card
ADD COLUMN bot_summary VARCHAR(2000);

ALTER TABLE appointment_card
ADD COLUMN complaints VARCHAR(2000);

ALTER TABLE appointment_card
ADD COLUMN inspection_result VARCHAR(4000);

ALTER TABLE appointment_card
ADD COLUMN diagnosis VARCHAR(2000);

ALTER TABLE appointment_card
ADD COLUMN recommendations VARCHAR(4000);

ALTER TABLE appointment_card
ADD COLUMN treatment VARCHAR(4000);

ALTER TABLE appointment_card
ADD COLUMN doctor_notes VARCHAR(4000);
