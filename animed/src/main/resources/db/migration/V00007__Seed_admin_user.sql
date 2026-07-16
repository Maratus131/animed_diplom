INSERT INTO users (user_id, login, password_hash)
SELECT
    '11111111-1111-1111-1111-111111111111',
    'admin',
    '$2a$10$DowJonesIndexx2Y6d2M8f7eOUwJ8puG1HsfrN7kYM/qfNwCuWHa3gwG'
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE login = 'admin'
);

INSERT INTO user_role (user_id, role_id)
SELECT
    '11111111-1111-1111-1111-111111111111',
    r.role_id
FROM role r
WHERE r.name = 'Admin'
  AND EXISTS (
      SELECT 1 FROM users WHERE user_id = '11111111-1111-1111-1111-111111111111'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM user_role ur
      WHERE ur.user_id = '11111111-1111-1111-1111-111111111111'
        AND ur.role_id = r.role_id
  );
