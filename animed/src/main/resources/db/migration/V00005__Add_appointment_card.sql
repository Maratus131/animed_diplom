CREATE TABLE appointment_card (
    id UUID PRIMARY KEY,
    appointment_id UUID NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_appointment_card_appointment FOREIGN KEY (appointment_id) REFERENCES appointment (id) ON DELETE CASCADE
);
