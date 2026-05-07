-- Minimal initial features and bindings for decision support.
-- You can safely edit/extend this list for your clinic.

INSERT INTO feature (code, name, weight)
SELECT 'VOMITING', 'Рвота', 2
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'VOMITING');

INSERT INTO feature (code, name, weight)
SELECT 'DIARRHEA', 'Диарея', 2
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'DIARRHEA');

INSERT INTO feature (code, name, weight)
SELECT 'LETHARGY', 'Вялость/апатия', 2
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'LETHARGY');

INSERT INTO feature (code, name, weight)
SELECT 'COUGH', 'Кашель', 1
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'COUGH');

INSERT INTO feature (code, name, weight)
SELECT 'ITCHING', 'Зуд/чесание', 1
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'ITCHING');

INSERT INTO feature (code, name, weight)
SELECT 'EAR_PAIN', 'Проблемы с ушами (боль/выделения)', 1
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'EAR_PAIN');

INSERT INTO feature (code, name, weight)
SELECT 'DENTAL', 'Проблемы с зубами/полостью рта', 2
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'DENTAL');

INSERT INTO feature (code, name, weight)
SELECT 'VACCINATION', 'Вопрос по вакцинации', 3
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'VACCINATION');

INSERT INTO feature (code, name, weight)
SELECT 'TRAUMA', 'Травма', 3
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'TRAUMA');

INSERT INTO feature (code, name, weight)
SELECT 'BLEEDING', 'Кровотечение', 3
WHERE NOT EXISTS (SELECT 1 FROM feature WHERE code = 'BLEEDING');

-- Bindings to existing seeded services (V00018).
-- "Первичный осмотр" is a catch-all service for most symptom features.
INSERT INTO service_feature (service_id, feature_id)
SELECT s.id, f.id
FROM service_catalog s
JOIN feature f ON f.code IN ('VOMITING', 'DIARRHEA', 'LETHARGY', 'COUGH', 'ITCHING', 'EAR_PAIN', 'TRAUMA', 'BLEEDING')
WHERE s.name = 'Первичный осмотр'
ON CONFLICT DO NOTHING;

INSERT INTO service_feature (service_id, feature_id)
SELECT s.id, f.id
FROM service_catalog s
JOIN feature f ON f.code = 'VACCINATION'
WHERE s.name = 'Вакцинация'
ON CONFLICT DO NOTHING;

INSERT INTO service_feature (service_id, feature_id)
SELECT s.id, f.id
FROM service_catalog s
JOIN feature f ON f.code IN ('TRAUMA', 'BLEEDING')
WHERE s.name = 'Хирургическая консультация'
ON CONFLICT DO NOTHING;

INSERT INTO service_feature (service_id, feature_id)
SELECT s.id, f.id
FROM service_catalog s
JOIN feature f ON f.code = 'DENTAL'
WHERE s.name = 'Стоматологический осмотр'
ON CONFLICT DO NOTHING;

