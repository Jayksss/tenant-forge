-- =============================================================================
-- Tenant Forge — Prisma 런타임 증분 DDL (04~08 통합)
--
-- 선행: docs/mysql/02-ddl-tables.sql (또는 동일 스키마)
-- 앱/CI 권장: npm run db:ensure-schema  (멱등, Duplicate 오류 무시)
--
-- 수동 실행:
--   mysql ... tenant_forge < docs/mysql/09-prisma-runtime-incremental.sql
-- =============================================================================

USE tenant_forge;

SET NAMES utf8mb4;

-- booking_entry (04 + member_email)
CREATE TABLE IF NOT EXISTS `booking_entry` (
  `booking_entry_id` bigint NOT NULL AUTO_INCREMENT COMMENT '예약ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `slot_start` datetime NOT NULL COMMENT '예약시작일시',
  `guest_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '예약자명',
  `guest_phone` varchar(30) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '연락처',
  `member_email` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '회원 예약 시 이메일',
  `team_count` int NOT NULL DEFAULT '1' COMMENT '팀수',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'CONFIRMED' COMMENT '상태코드',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`booking_entry_id`),
  KEY `idx_booking_entry_01` (`tenant_id`,`slot_start`),
  KEY `idx_booking_entry_02` (`tenant_id`,`guest_phone`),
  KEY `idx_booking_entry_03` (`tenant_id`,`member_email`),
  CONSTRAINT `fk_booking_entry_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='예약 신청';

-- 기존 booking_entry 에 member_email 없을 때만 (Duplicate 시 무시)
ALTER TABLE `booking_entry`
  ADD COLUMN `member_email` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '회원 예약 시 이메일' AFTER `guest_phone`;

-- tenant_visit_log (05)
CREATE TABLE IF NOT EXISTS `tenant_visit_log` (
  `visit_id` bigint NOT NULL AUTO_INCREMENT COMMENT '접속로그ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `session_key` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '방문자세션키',
  `page_path` varchar(500) COLLATE utf8mb4_general_ci NOT NULL COMMENT '페이지경로',
  `referrer_host` varchar(253) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '유입호스트',
  `browser_code` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '브라우저코드',
  `device_code` varchar(16) COLLATE utf8mb4_general_ci NOT NULL COMMENT '기기코드',
  `os_code` varchar(32) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'OS코드',
  `ip_hash` char(64) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'IP해시',
  `user_agent` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'UserAgent',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '접속일시',
  PRIMARY KEY (`visit_id`),
  KEY `idx_tenant_visit_log_01` (`tenant_id`, `created_at`),
  KEY `idx_tenant_visit_log_02` (`tenant_id`, `browser_code`, `created_at`),
  KEY `idx_tenant_visit_log_03` (`tenant_id`, `device_code`, `created_at`),
  KEY `idx_tenant_visit_log_04` (`tenant_id`, `session_key`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='테넌트 접속 로그';

-- guest access (06) — writer_name 은 02 DDL 에 있을 수 있음
ALTER TABLE `board_post`
  ADD COLUMN `writer_name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '비회원 작성자명' AFTER `content`;

ALTER TABLE `board_post`
  ADD COLUMN `writer_member_email` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '회원 작성자 이메일' AFTER `writer_name`;

-- platform auth (08)
ALTER TABLE `user_master`
  ADD COLUMN `totp_secret` varchar(64) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'TOTP시크릿' AFTER `password_hash`;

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
