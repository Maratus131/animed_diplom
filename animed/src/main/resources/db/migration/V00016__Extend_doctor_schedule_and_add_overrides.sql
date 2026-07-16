ALTER TABLE doctor_schedule
ADD COLUMN break_start_time TIME;

ALTER TABLE doctor_schedule
ADD COLUMN break_end_time TIME;

ALTER TABLE doctor_schedule
ADD COLUMN slot_duration_minutes INTEGER NOT NULL DEFAULT 30;

CREATE TABLE doctor_schedule_override (
    id UUID PRIMARY KEY,
    doctor_id UUID NOT NULL,
    date DATE NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    start_time TIME,
    end_time TIME,
    break_start_time TIME,
    break_end_time TIME,
    slot_duration_minutes INTEGER,
    CONSTRAINT fk_doctor_schedule_override_doctor FOREIGN KEY (doctor_id) REFERENCES doctor (doctor_id) ON DELETE CASCADE,
    CONSTRAINT uk_doctor_schedule_override UNIQUE (doctor_id, date)
);
