INSERT INTO users (user_id, login, password_hash)
SELECT
    gen_random_uuid(),
    'admin',
    '$2a$10$5aHGOVxw5AAK/8GTiYrI7.9.ERW4GRnn7O.figk92Edpx5NDWJsgC'
    WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE login = 'admin'
);

-- назначаем роль, если ещё не назначена
INSERT INTO user_role (user_id, role_id)
SELECT
    u.user_id,
    r.role_id
FROM users u
         JOIN role r ON r.name = 'Admin'
WHERE u.login = 'admin'
  AND NOT EXISTS (
    SELECT 1
    FROM user_role ur
    WHERE ur.user_id = u.user_id
      AND ur.role_id = r.role_id
);