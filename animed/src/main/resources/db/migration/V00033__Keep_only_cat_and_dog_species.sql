DELETE FROM breed
WHERE species_id IN (
    SELECT species_id
    FROM species
    WHERE name NOT IN ('Кошка', 'Собака', 'CAT', 'DOG')
);

DELETE FROM species
WHERE name NOT IN ('Кошка', 'Собака', 'CAT', 'DOG');
