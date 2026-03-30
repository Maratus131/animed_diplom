INSERT INTO role (name)
SELECT 'Client'
WHERE NOT EXISTS (SELECT 1 FROM role WHERE name = 'Client');

INSERT INTO role (name)
SELECT 'Doctor'
WHERE NOT EXISTS (SELECT 1 FROM role WHERE name = 'Doctor');

INSERT INTO role (name)
SELECT 'Admin'
WHERE NOT EXISTS (SELECT 1 FROM role WHERE name = 'Admin');

INSERT INTO status (status_name)
SELECT 'NEW'
WHERE NOT EXISTS (SELECT 1 FROM status WHERE status_name = 'NEW');

INSERT INTO status (status_name)
SELECT 'CONFIRMED'
WHERE NOT EXISTS (SELECT 1 FROM status WHERE status_name = 'CONFIRMED');

INSERT INTO status (status_name)
SELECT 'CANCELLED'
WHERE NOT EXISTS (SELECT 1 FROM status WHERE status_name = 'CANCELLED');

INSERT INTO status (status_name)
SELECT 'COMPLETED'
WHERE NOT EXISTS (SELECT 1 FROM status WHERE status_name = 'COMPLETED');

INSERT INTO species (name)
SELECT 'DOG'
WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'DOG');

INSERT INTO species (name)
SELECT 'CAT'
WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'CAT');

INSERT INTO species (name)
SELECT 'BIRD'
WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'BIRD');

INSERT INTO species (name)
SELECT 'FISH'
WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'FISH');

INSERT INTO species (name)
SELECT 'REPTILE'
WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'REPTILE');

INSERT INTO species (name)
SELECT 'OTHER'
WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'OTHER');

INSERT INTO specialization (name)
SELECT 'THERAPIST'
WHERE NOT EXISTS (SELECT 1 FROM specialization WHERE name = 'THERAPIST');

INSERT INTO specialization (name)
SELECT 'SURGEON'
WHERE NOT EXISTS (SELECT 1 FROM specialization WHERE name = 'SURGEON');

INSERT INTO specialization (name)
SELECT 'TRAUMATOLOGIST'
WHERE NOT EXISTS (SELECT 1 FROM specialization WHERE name = 'TRAUMATOLOGIST');

INSERT INTO breed (name, species_id)
SELECT 'GERMAN_SHEPHERD', (SELECT species_id FROM species WHERE name = 'DOG')
WHERE NOT EXISTS (SELECT 1 FROM breed WHERE name = 'GERMAN_SHEPHERD');

INSERT INTO breed (name, species_id)
SELECT 'LABRADOR', (SELECT species_id FROM species WHERE name = 'DOG')
WHERE NOT EXISTS (SELECT 1 FROM breed WHERE name = 'LABRADOR');

INSERT INTO breed (name, species_id)
SELECT 'BULLDOG', (SELECT species_id FROM species WHERE name = 'DOG')
WHERE NOT EXISTS (SELECT 1 FROM breed WHERE name = 'BULLDOG');

INSERT INTO breed (name, species_id)
SELECT 'BEAGLE', (SELECT species_id FROM species WHERE name = 'DOG')
WHERE NOT EXISTS (SELECT 1 FROM breed WHERE name = 'BEAGLE');

INSERT INTO breed (name, species_id)
SELECT 'PERSIAN', (SELECT species_id FROM species WHERE name = 'CAT')
WHERE NOT EXISTS (SELECT 1 FROM breed WHERE name = 'PERSIAN');

INSERT INTO breed (name, species_id)
SELECT 'SIAMESE', (SELECT species_id FROM species WHERE name = 'CAT')
WHERE NOT EXISTS (SELECT 1 FROM breed WHERE name = 'SIAMESE');

INSERT INTO breed (name, species_id)
SELECT 'MAINE_COON', (SELECT species_id FROM species WHERE name = 'CAT')
WHERE NOT EXISTS (SELECT 1 FROM breed WHERE name = 'MAINE_COON');

INSERT INTO breed (name, species_id)
SELECT 'BRITISH_SHORTHAIR', (SELECT species_id FROM species WHERE name = 'CAT')
WHERE NOT EXISTS (SELECT 1 FROM breed WHERE name = 'BRITISH_SHORTHAIR');
