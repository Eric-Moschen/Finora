-- 008_seed_default_categories.sql
-- Ensures existing users receive the default Fase 4 category.

ALTER TABLE categories
  ALTER COLUMN name TYPE VARCHAR(50);

DROP INDEX IF EXISTS uq_categories_user_name;

CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);

CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_user_name_active
  ON categories(user_id, name)
  WHERE deleted_at IS NULL;

INSERT INTO categories (user_id, name, color, icon, description)
SELECT
  users.id,
  'Sem Categoria',
  '#9E9E9E',
  'category',
  'Categoria padrao para itens sem classificacao'
FROM users
WHERE NOT EXISTS (
  SELECT 1
  FROM categories
  WHERE categories.user_id = users.id
    AND categories.name = 'Sem Categoria'
    AND categories.deleted_at IS NULL
);
