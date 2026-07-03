-- =============================================================================
-- Tenant Forge — 플랫폼 인증 보강 (password_reset_token, totp_secret)
--
-- 실행:
--   mysql ... tenant_forge < docs/mysql/08-platform-auth-tables.sql
-- 또는: npm run db:platform-auth-tables
-- =============================================================================

USE tenant_forge;

SET NAMES utf8mb4;

-- 선택 2FA (TOTP) 시크릿
ALTER TABLE `user_master`
  ADD COLUMN `totp_secret` varchar(64) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'TOTP시크릿' AFTER `password_hash`;

-- 비밀번호 재설정 1회용 토큰
CREATE TABLE IF NOT EXISTS `password_reset_token` (
  `reset_id` bigint NOT NULL AUTO_INCREMENT COMMENT '재설정ID',
  `user_id` bigint NOT NULL COMMENT '사용자ID',
  `token_hash` char(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '토큰해시',
  `expire_at` datetime NOT NULL COMMENT '만료일시',
  `used_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'N' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`reset_id`),
  UNIQUE KEY `uk_password_reset_token_01` (`token_hash`),
  KEY `idx_password_reset_01` (`user_id`,`expire_at`),
  CONSTRAINT `fk_password_reset_token_01` FOREIGN KEY (`user_id`) REFERENCES `user_master` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='비밀번호 재설정 토큰';
