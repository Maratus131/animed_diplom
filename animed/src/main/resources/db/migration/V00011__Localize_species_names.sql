UPDATE species SET name = 'Собака' WHERE name = 'DOG';
UPDATE species SET name = 'Кошка' WHERE name = 'CAT';
UPDATE species SET name = 'Птица' WHERE name = 'BIRD';
UPDATE species SET name = 'Рыба' WHERE name = 'FISH';
UPDATE species SET name = 'Рептилия' WHERE name = 'REPTILE';
UPDATE species SET name = 'Другое' WHERE name = 'OTHER';
UPDATE species SET name = 'Грызун' WHERE name = 'RODENT';
UPDATE species SET name = 'Кролик' WHERE name = 'RABBIT';
UPDATE species SET name = 'Хорек' WHERE name = 'FERRET';
UPDATE species SET name = 'Лошадь' WHERE name = 'HORSE';
UPDATE species SET name = 'Сельскохозяйственное животное' WHERE name = 'FARM_ANIMAL';

DELETE FROM species WHERE name = 'Птица';
DELETE FROM species WHERE name = 'Рептилия';
DELETE FROM species WHERE name = 'Сельскохозяйственное животное';
DELETE FROM species WHERE name = 'Лошадь';

INSERT INTO species (name)
SELECT 'Морская свинка'
    WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'Морская свинка');

INSERT INTO species (name)
SELECT 'Хомяк'
    WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'Хомяк');

INSERT INTO species (name)
SELECT 'Шиншилла'
    WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'Шиншилла');

INSERT INTO species (name)
SELECT 'Попугай'
    WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'Попугай');

INSERT INTO species (name)
SELECT 'Черепаха'
    WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'Черепаха');

INSERT INTO species (name)
SELECT 'Змея'
    WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'Змея');

INSERT INTO species (name)
SELECT 'Ящерица'
    WHERE NOT EXISTS (SELECT 1 FROM species WHERE name = 'Ящерица');

