CREATE TABLE diary_note (
    id UUID PRIMARY KEY,
    pet_id UUID NOT NULL,
    date DATE NOT NULL,
    content TEXT NOT NULL,
    CONSTRAINT fk_pet FOREIGN KEY (pet_id) REFERENCES pet (pet_id) ON DELETE CASCADE
);