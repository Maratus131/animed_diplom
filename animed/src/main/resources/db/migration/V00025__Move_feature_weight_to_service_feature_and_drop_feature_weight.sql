ALTER TABLE service_feature
ADD COLUMN IF NOT EXISTS weight INTEGER NOT NULL DEFAULT 1;

-- If previous schema had feature.weight, copy it to the link table.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'feature'
          AND column_name = 'weight'
    ) THEN
        UPDATE service_feature sf
        SET weight = f.weight
        FROM feature f
        WHERE f.id = sf.feature_id
          AND f.weight IS NOT NULL;
    END IF;
END $$;

-- Make some links stronger/weaker (tune as needed).
-- Emergency-like signals should prioritize surgery higher than primary exam.
UPDATE service_feature sf
SET weight = 6
FROM service_catalog s, feature f
WHERE sf.service_id = s.id
  AND sf.feature_id = f.id
  AND s.name = 'Хирургическая консультация'
  AND f.code IN ('TRAUMA', 'BLEEDING');

UPDATE service_feature sf
SET weight = 3
FROM service_catalog s, feature f
WHERE sf.service_id = s.id
  AND sf.feature_id = f.id
  AND s.name = 'Первичный осмотр'
  AND f.code IN ('TRAUMA', 'BLEEDING');

UPDATE service_feature sf
SET weight = 5
FROM service_catalog s, feature f
WHERE sf.service_id = s.id
  AND sf.feature_id = f.id
  AND s.name = 'Вакцинация'
  AND f.code IN ('VACCINATION');

UPDATE service_feature sf
SET weight = 5
FROM service_catalog s, feature f
WHERE sf.service_id = s.id
  AND sf.feature_id = f.id
  AND s.name = 'Стоматологический осмотр'
  AND f.code IN ('DENTAL');

ALTER TABLE feature
DROP COLUMN IF EXISTS weight;

