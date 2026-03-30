CREATE TABLE doctor_slot (
    id UUID PRIMARY KEY,
    doctor_id UUID NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(32) NOT NULL,
    CONSTRAINT fk_doctor_slot_doctor FOREIGN KEY (doctor_id) REFERENCES doctor (doctor_id),
    CONSTRAINT uk_doctor_slot UNIQUE (doctor_id, date, start_time)
);

ALTER TABLE appointment
ADD COLUMN slot_id UUID;

ALTER TABLE appointment
ADD CONSTRAINT fk_appointment_slot FOREIGN KEY (slot_id) REFERENCES doctor_slot (id);

ALTER TABLE appointment
ADD CONSTRAINT uk_appointment_slot UNIQUE (slot_id);
