-- =============================================================================
-- tenant_visit_log — 테넌트 공개 사이트 접속 로그 (접속 통계)
--
-- 선행: tenant_master 테이블 필요 (02-ddl-tables.sql)
--
-- 실행 (권장, 셸):
--   mysql -h HOST -P PORT -u USER -p --default-character-set=utf8mb4 tenant_forge < docs/mysql/05-tenant-visit-log.sql
--
-- 대화형 mysql (Ubuntu) 주의:
--   - ERROR 1317 = Ctrl+C 로 중단한 것 (SQL 오류 아님)
--   - "->" 에서 멈춘 것 같으면: \c 입력 후 Enter 로 취소
--   - 붙여넣기 후 ; 를 새 줄에 한 번 더 입력
--   - 또는 mysql> source /전체경로/05-tenant-visit-log.sql;
-- =============================================================================

-- 0단계: 확인 (필요 시 하나씩 실행)
-- SELECT DATABASE();
-- SHOW TABLES LIKE 'tenant_master';
-- SHOW TABLES LIKE 'tenant_visit_log';
-- SHOW PROCESSLIST;

-- 1단계: 테이블 생성 (FK 없음 — 락 대기 방지, 앱은 FK 없이도 동작)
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

-- 2단계: 외래키 (선택, 멈추면 생략 가능)
-- 이미 있으면 duplicate 에러 — 무시
-- ALTER TABLE `tenant_visit_log`
--   ADD CONSTRAINT `fk_tenant_visit_log_01`
--   FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`)
--   ON DELETE CASCADE ON UPDATE CASCADE;

-- 3단계: 생성 확인
-- SHOW CREATE TABLE `tenant_visit_log`;
