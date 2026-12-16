-- =============================================================================
-- Tenant Forge — MySQL 8.0 스키마 + 전용 유저
--   스키마 : tenant_forge
--   유저   : forge_user (비밀번호는 실행 전 직접 지정)
--
-- 실행 (root):
--   mysql -h <DB_HOST> -P <DB_PORT> -u root -p < 01-init-schema-and-user.sql
-- =============================================================================

CREATE DATABASE IF NOT EXISTS tenant_forge
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

CREATE USER IF NOT EXISTS 'forge_user'@'%'
  IDENTIFIED BY '<CHANGE_ME>';

GRANT ALL PRIVILEGES ON tenant_forge.* TO 'forge_user'@'%';

FLUSH PRIVILEGES;

USE tenant_forge;

-- 다음: 02-ddl-tables.sql → 03-seed-demo.sql
-- =============================================================================
-- Tenant Forge — MySQL 8.0 스키마 + 전용 유저
--   스키마 : tenant_forge
--   유저   : forge_user / <CHANGE_ME>  (avocado_chat + chat_user 패턴)
--
-- 실행 (root):
--   mysql -h <DB_HOST> -P <DB_PORT> -u root -p < 01-init-schema-and-user.sql
-- =============================================================================

CREATE DATABASE IF NOT EXISTS tenant_forge
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

CREATE USER IF NOT EXISTS 'forge_user'@'%'
  IDENTIFIED BY '<CHANGE_ME>';

GRANT ALL PRIVILEGES ON tenant_forge.* TO 'forge_user'@'%';

FLUSH PRIVILEGES;

USE tenant_forge;

-- 다음: 02-ddl-tables.sql → 03-seed-demo.sql
