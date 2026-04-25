UPDATE specialization SET name = 'Терапевт'
WHERE name = 'THERAPIST';

UPDATE specialization SET name = 'Хирург'
WHERE name = 'SURGEON';

UPDATE specialization SET name = 'Травматолог'
WHERE name = 'TRAUMATOLOGIST';

INSERT INTO specialization (name)
SELECT 'Стоматолог'
    WHERE NOT EXISTS (SELECT 1 FROM specialization WHERE name = 'Стоматолог');

INSERT INTO specialization (name)
SELECT 'Кардиолог'
    WHERE NOT EXISTS (SELECT 1 FROM specialization WHERE name = 'Кардиолог');

INSERT INTO specialization (name)
SELECT 'Рентгенолог'
    WHERE NOT EXISTS (SELECT 1 FROM specialization WHERE name = 'Рентгенолог');

INSERT INTO specialization (name)
SELECT 'Офтальмолог'
    WHERE NOT EXISTS (SELECT 1 FROM specialization WHERE name = 'Офтальмолог');
