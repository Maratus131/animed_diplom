ALTER TABLE pet
ADD CONSTRAINT pet_gender_check
CHECK (gender IN ('MALE', 'FEMALE'));