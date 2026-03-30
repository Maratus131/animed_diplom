CREATE TABLE doctor_schedule (
    id UUID PRIMARY KEY,
    doctor_id UUID NOT NULL,
    day_of_week VARCHAR(32) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_doctor_schedule_doctor FOREIGN KEY (doctor_id) REFERENCES doctor (doctor_id) ON DELETE CASCADE,
    CONSTRAINT uk_doctor_schedule UNIQUE (doctor_id, day_of_week)
);
