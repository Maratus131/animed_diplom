ALTER TABLE appointment
ADD COLUMN kind VARCHAR(16);

UPDATE appointment a
SET kind = CASE
    WHEN EXISTS (
        SELECT 1
        FROM planned_appointment pa
        WHERE pa.appointment_id = a.id
    ) THEN 'PLANNED'
    WHEN EXISTS (
        SELECT 1
        FROM manual_appointment ma
        WHERE ma.appointment_id = a.id
    ) THEN 'MANUAL'
    ELSE NULL
END;

ALTER TABLE appointment
ALTER COLUMN kind SET NOT NULL;

ALTER TABLE appointment
ADD CONSTRAINT chk_appointment_kind
CHECK (kind IN ('PLANNED', 'MANUAL'));

ALTER TABLE appointment
ADD CONSTRAINT uk_appointment_id_kind
UNIQUE (id, kind);

ALTER TABLE planned_appointment
ADD COLUMN kind VARCHAR(16) NOT NULL DEFAULT 'PLANNED';

ALTER TABLE planned_appointment
ADD CONSTRAINT chk_planned_appointment_kind
CHECK (kind = 'PLANNED');

ALTER TABLE planned_appointment
ADD CONSTRAINT fk_planned_appointment_kind
FOREIGN KEY (appointment_id, kind)
REFERENCES appointment (id, kind)
ON DELETE CASCADE;

ALTER TABLE manual_appointment
ADD COLUMN kind VARCHAR(16) NOT NULL DEFAULT 'MANUAL';

ALTER TABLE manual_appointment
ADD CONSTRAINT chk_manual_appointment_kind
CHECK (kind = 'MANUAL');

ALTER TABLE manual_appointment
ADD CONSTRAINT fk_manual_appointment_kind
FOREIGN KEY (appointment_id, kind)
REFERENCES appointment (id, kind)
ON DELETE CASCADE;

UPDATE doctor_schedule
SET day_of_week = UPPER(day_of_week);

ALTER TABLE doctor_schedule
ADD CONSTRAINT chk_doctor_schedule_day_of_week
CHECK (day_of_week IN (
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY',
    'SUNDAY'
));
