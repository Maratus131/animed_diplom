-- Инициализация ролей
INSERT INTO role (name) VALUES 
    ('Client'),
    ('Doctor'),
    ('Admin')
ON CONFLICT (name) DO NOTHING;

-- Инициализация статусов приёмов
INSERT INTO status (status_name) VALUES
    ('NEW'),
    ('CONFIRMED'),
    ('CANCELLED'),
    ('COMPLETED')
ON CONFLICT DO NOTHING;

-- Инициализация видов животных
INSERT INTO species (name) VALUES
    ('DOG'),
    ('CAT'),
    ('BIRD'),
    ('FISH'),
    ('REPTILE'),
    ('OTHER')
ON CONFLICT DO NOTHING;

-- Инициализация специализаций врачей
INSERT INTO specialization (name) VALUES
    ('THERAPIST'),
    ('SURGEON'),
    ('TRAUMATOLOGIST')
ON CONFLICT (name) DO NOTHING;

-- Инициализация пород (примеры для собак и кошек)
-- Породы собак
INSERT INTO breed (name, species_id) VALUES
    ('GERMAN_SHEPHERD', (SELECT species_id FROM species WHERE name = 'DOG')),
    ('LABRADOR', (SELECT species_id FROM species WHERE name = 'DOG')),
    ('BULLDOG', (SELECT species_id FROM species WHERE name = 'DOG')),
    ('BEAGLE', (SELECT species_id FROM species WHERE name = 'DOG'))
ON CONFLICT (name) DO NOTHING;

-- Породы кошек
INSERT INTO breed (name, species_id) VALUES
    ('PERSIAN', (SELECT species_id FROM species WHERE name = 'CAT')),
    ('SIAMESE', (SELECT species_id FROM species WHERE name = 'CAT')),
    ('MAINE_COON', (SELECT species_id FROM species WHERE name = 'CAT')),
    ('BRITISH_SHORTHAIR', (SELECT species_id FROM species WHERE name = 'CAT'))
ON CONFLICT (name) DO NOTHING;