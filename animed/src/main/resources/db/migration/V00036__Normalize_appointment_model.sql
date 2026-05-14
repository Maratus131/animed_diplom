ALTER TABLE appointment_card
ADD COLUMN IF NOT EXISTS bot_summary VARCHAR(2000);

INSERT INTO appointment_card (id, appointment_id, created_at, updated_at, bot_summary)
SELECT a.id, a.id, a.created_at, a.created_at, a.bot_summary
FROM appointment a
WHERE a.bot_summary IS NOT NULL
  AND a.bot_summary <> ''
  AND NOT EXISTS (
        SELECT 1
        FROM appointment_card ac
        WHERE ac.appointment_id = a.id
    );

UPDATE appointment_card ac
SET bot_summary = a.bot_summary
FROM appointment a
WHERE ac.appointment_id = a.id
  AND a.bot_summary IS NOT NULL
  AND a.bot_summary <> ''
  AND (ac.bot_summary IS NULL OR ac.bot_summary = '');

CREATE TABLE planned_appointment (
    appointment_id UUID PRIMARY KEY,
    slot_id UUID NOT NULL,
    CONSTRAINT fk_planned_appointment_appointment FOREIGN KEY (appointment_id) REFERENCES appointment (id) ON DELETE CASCADE,
    CONSTRAINT fk_planned_appointment_slot FOREIGN KEY (slot_id) REFERENCES doctor_slot (id)
);

CREATE TABLE manual_appointment (
    appointment_id UUID PRIMARY KEY,
    doctor_id UUID NOT NULL,
    datetime TIMESTAMP NOT NULL,
    CONSTRAINT fk_manual_appointment_appointment FOREIGN KEY (appointment_id) REFERENCES appointment (id) ON DELETE CASCADE,
    CONSTRAINT fk_manual_appointment_doctor FOREIGN KEY (doctor_id) REFERENCES doctor (doctor_id)
);

INSERT INTO planned_appointment (appointment_id, slot_id)
SELECT id, slot_id
FROM appointment
WHERE slot_id IS NOT NULL;

INSERT INTO manual_appointment (appointment_id, doctor_id, datetime)
SELECT id, doctor_id, datetime
FROM appointment
WHERE slot_id IS NULL;

CREATE INDEX idx_planned_appointment_slot_id ON planned_appointment (slot_id);
CREATE INDEX idx_manual_appointment_doctor_id ON manual_appointment (doctor_id);
CREATE INDEX idx_manual_appointment_datetime ON manual_appointment (datetime);

ALTER TABLE appointment
DROP CONSTRAINT IF EXISTS uk_appointment_slot;

ALTER TABLE appointment
DROP CONSTRAINT IF EXISTS fk_appointment_slot;

ALTER TABLE appointment
DROP CONSTRAINT IF EXISTS fk_appointment_doctor;

ALTER TABLE appointment
DROP CONSTRAINT IF EXISTS fk_appointment_client;

ALTER TABLE appointment
DROP COLUMN slot_id;

ALTER TABLE appointment
DROP COLUMN doctor_id;

ALTER TABLE appointment
DROP COLUMN client_id;

ALTER TABLE appointment
DROP COLUMN datetime;

ALTER TABLE appointment
DROP COLUMN bot_summary;
