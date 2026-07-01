-- =============================================================================
-- Tenant Forge — 테이블 DDL (MySQL 8.0)
--
-- 범위: tenant_forge 스키마 전용 모델만 (common DB 테이블 미포함)
-- 작성룰: bigint PK, use_yn, uk_/idx_/fk_ 네이밍, utf8mb4_general_ci,
--         컬럼/테이블 COMMENT, datetime created_at/updated_at
--
-- 실행 (DDL 적용 후):
--   mysql -h <DB_HOST> -P <DB_PORT> -u forge_user -p tenant_forge < 02-ddl-tables.sql
--   mysql -h <DB_HOST> -P <DB_PORT> -u forge_user -p tenant_forge < 03-seed-demo.sql
-- =============================================================================

USE tenant_forge;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- PLATFORM — Tenant Forge 대시보드 사용자
-- =============================================================================

-- tenant_forge.user_master definition

CREATE TABLE `user_master` (
  `user_id` bigint NOT NULL AUTO_INCREMENT COMMENT '사용자ID',
  `user_email` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '이메일',
  `user_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '사용자명',
  `password_hash` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '비밀번호해시',
  `phone_no` varchar(30) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '전화번호',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'ACTIVE' COMMENT '상태코드',
  `last_login_at` datetime DEFAULT NULL COMMENT '최종로그인일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_user_master_01` (`user_email`),
  KEY `idx_user_master_01` (`use_yn`,`status_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='플랫폼 사용자';


-- tenant_forge.user_session definition

CREATE TABLE `user_session` (
  `session_id` bigint NOT NULL AUTO_INCREMENT COMMENT '세션ID',
  `user_id` bigint NOT NULL COMMENT '사용자ID',
  `session_token_hash` char(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '세션토큰해시',
  `ip_address` varchar(45) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'IP주소',
  `user_agent` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'UserAgent',
  `expire_at` datetime NOT NULL COMMENT '만료일시',
  `revoke_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'N' COMMENT '폐기여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`session_id`),
  UNIQUE KEY `uk_user_session_01` (`session_token_hash`),
  KEY `idx_user_session_01` (`user_id`,`expire_at`),
  CONSTRAINT `fk_user_session_01` FOREIGN KEY (`user_id`) REFERENCES `user_master` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='플랫폼 사용자 세션';


-- tenant_forge.organization_master definition

CREATE TABLE `organization_master` (
  `org_id` bigint NOT NULL AUTO_INCREMENT COMMENT '조직ID',
  `org_code` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '조직코드',
  `org_name` varchar(200) COLLATE utf8mb4_general_ci NOT NULL COMMENT '조직명',
  `plan_code` varchar(32) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'FREE' COMMENT '요금제코드',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`org_id`),
  UNIQUE KEY `uk_organization_master_01` (`org_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='조직(워크스페이스)';


-- tenant_forge.organization_member definition

CREATE TABLE `organization_member` (
  `org_member_id` bigint NOT NULL AUTO_INCREMENT COMMENT '조직멤버ID',
  `org_id` bigint NOT NULL COMMENT '조직ID',
  `user_id` bigint NOT NULL COMMENT '사용자ID',
  `role_code` varchar(32) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'MEMBER' COMMENT '역할코드',
  `join_at` datetime DEFAULT NULL COMMENT '가입일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`org_member_id`),
  UNIQUE KEY `uk_organization_member_01` (`org_id`,`user_id`),
  KEY `idx_organization_member_01` (`user_id`,`use_yn`),
  CONSTRAINT `fk_organization_member_01` FOREIGN KEY (`org_id`) REFERENCES `organization_master` (`org_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_organization_member_02` FOREIGN KEY (`user_id`) REFERENCES `user_master` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='조직 멤버';


-- =============================================================================
-- TENANT — 생성된 SaaS 서비스 (현재 Prisma Tenant)
-- =============================================================================

-- tenant_forge.tenant_master definition

CREATE TABLE `tenant_master` (
  `tenant_id` bigint NOT NULL AUTO_INCREMENT COMMENT '테넌트ID',
  `org_id` bigint DEFAULT NULL COMMENT '조직ID',
  `owner_user_id` bigint DEFAULT NULL COMMENT '소유자사용자ID',
  `tenant_slug` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '테넌트슬러그',
  `tenant_name` varchar(200) COLLATE utf8mb4_general_ci NOT NULL COMMENT '테넌트명',
  `service_type_code` varchar(32) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '서비스유형코드',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'DRAFT' COMMENT '상태코드',
  `primary_color` char(7) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '#059669' COMMENT '대표색상',
  `tagline` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '한줄소개',
  `description` text COLLATE utf8mb4_general_ci COMMENT '설명',
  `modules_json` json NOT NULL COMMENT '모듈설정JSON',
  `site_plan_json` json DEFAULT NULL COMMENT '사이트기획JSON',
  `settings_json` json DEFAULT NULL COMMENT '기타설정JSON',
  `published_at` datetime DEFAULT NULL COMMENT '게시일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`tenant_id`),
  UNIQUE KEY `uk_tenant_master_01` (`tenant_slug`),
  KEY `idx_tenant_master_01` (`org_id`,`use_yn`),
  KEY `idx_tenant_master_02` (`owner_user_id`),
  KEY `idx_tenant_master_03` (`status_code`,`updated_at`),
  CONSTRAINT `fk_tenant_master_01` FOREIGN KEY (`org_id`) REFERENCES `organization_master` (`org_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tenant_master_02` FOREIGN KEY (`owner_user_id`) REFERENCES `user_master` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='테넌트(생성된 서비스)';


-- tenant_forge.tenant_module definition

CREATE TABLE `tenant_module` (
  `tenant_module_id` bigint NOT NULL AUTO_INCREMENT COMMENT '테넌트모듈ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `module_code` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '모듈코드',
  `enabled_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '활성여부',
  `config_json` json DEFAULT NULL COMMENT '모듈설정JSON',
  `enabled_at` datetime DEFAULT NULL COMMENT '활성일시',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`tenant_module_id`),
  UNIQUE KEY `uk_tenant_module_01` (`tenant_id`,`module_code`),
  KEY `idx_tenant_module_01` (`tenant_id`,`enabled_yn`),
  CONSTRAINT `fk_tenant_module_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='테넌트 모듈';


-- tenant_forge.tenant_domain definition

CREATE TABLE `tenant_domain` (
  `domain_id` bigint NOT NULL AUTO_INCREMENT COMMENT '도메인ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `domain_host` varchar(253) COLLATE utf8mb4_general_ci NOT NULL COMMENT '도메인호스트',
  `primary_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'N' COMMENT '대표도메인여부',
  `ssl_status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'PENDING' COMMENT 'SSL상태코드',
  `verified_at` datetime DEFAULT NULL COMMENT '검증일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`domain_id`),
  UNIQUE KEY `uk_tenant_domain_01` (`domain_host`),
  KEY `idx_tenant_domain_01` (`tenant_id`,`primary_yn`),
  CONSTRAINT `fk_tenant_domain_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='테넌트 도메인';


-- tenant_forge.tenant_deployment definition

CREATE TABLE `tenant_deployment` (
  `deployment_id` bigint NOT NULL AUTO_INCREMENT COMMENT '배포ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `version_label` varchar(64) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '버전라벨',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'PENDING' COMMENT '상태코드',
  `deploy_user_id` bigint DEFAULT NULL COMMENT '배포자ID',
  `start_at` datetime DEFAULT NULL COMMENT '시작일시',
  `finish_at` datetime DEFAULT NULL COMMENT '종료일시',
  `log_summary` text COLLATE utf8mb4_general_ci COMMENT '로그요약',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`deployment_id`),
  KEY `idx_tenant_deployment_01` (`tenant_id`,`created_at`),
  KEY `idx_tenant_deployment_02` (`status_code`),
  CONSTRAINT `fk_tenant_deployment_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_tenant_deployment_02` FOREIGN KEY (`deploy_user_id`) REFERENCES `user_master` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='테넌트 배포 이력';


-- =============================================================================
-- MEMBER — 테넌트(서비스) end-user (members 모듈)
-- =============================================================================

-- tenant_forge.grade_master definition

CREATE TABLE `grade_master` (
  `grade_id` bigint NOT NULL AUTO_INCREMENT COMMENT '등급ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `grade_code` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '등급코드',
  `grade_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '등급명',
  `grade_level` int NOT NULL DEFAULT '1' COMMENT '등급레벨',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '정렬순서',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`grade_id`),
  UNIQUE KEY `uk_grade_master_01` (`tenant_id`,`grade_code`),
  KEY `idx_grade_master_01` (`tenant_id`,`use_yn`,`sort_order`),
  CONSTRAINT `fk_grade_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='회원 등급';


-- tenant_forge.member_master definition

CREATE TABLE `member_master` (
  `member_id` bigint NOT NULL AUTO_INCREMENT COMMENT '회원ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `member_email` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '이메일',
  `member_name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '회원명',
  `grade_id` bigint DEFAULT NULL COMMENT '등급ID',
  `phone_no` varchar(30) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '전화번호',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'ACTIVE' COMMENT '상태코드',
  `profile_json` json DEFAULT NULL COMMENT '프로필JSON',
  `last_login_at` datetime DEFAULT NULL COMMENT '최종로그인일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`member_id`),
  UNIQUE KEY `uk_member_master_01` (`tenant_id`,`member_email`),
  KEY `idx_member_master_01` (`tenant_id`,`use_yn`,`status_code`),
  KEY `idx_member_master_02` (`grade_id`),
  CONSTRAINT `fk_member_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_member_master_02` FOREIGN KEY (`grade_id`) REFERENCES `grade_master` (`grade_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='테넌트 회원';


-- tenant_forge.member_credential definition

CREATE TABLE `member_credential` (
  `member_id` bigint NOT NULL COMMENT '회원ID',
  `password_hash` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '비밀번호해시',
  `oauth_provider` varchar(32) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'OAuth제공자',
  `oauth_subject` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'OAuth식별자',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`member_id`),
  UNIQUE KEY `uk_member_credential_01` (`oauth_provider`,`oauth_subject`),
  CONSTRAINT `fk_member_credential_01` FOREIGN KEY (`member_id`) REFERENCES `member_master` (`member_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='회원 인증정보';


-- =============================================================================
-- RBAC — 권한 (rbac 모듈)
-- =============================================================================

-- tenant_forge.role_master definition

CREATE TABLE `role_master` (
  `role_id` bigint NOT NULL AUTO_INCREMENT COMMENT '역할ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `role_code` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '역할코드',
  `role_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '역할명',
  `system_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'N' COMMENT '시스템역할여부',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`role_id`),
  UNIQUE KEY `uk_role_master_01` (`tenant_id`,`role_code`),
  CONSTRAINT `fk_role_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='역할';


-- tenant_forge.permission_master definition

CREATE TABLE `permission_master` (
  `permission_id` bigint NOT NULL AUTO_INCREMENT COMMENT '권한ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `resource_code` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '리소스코드',
  `action_code` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '액션코드',
  `permission_name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '권한명',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`permission_id`),
  UNIQUE KEY `uk_permission_master_01` (`tenant_id`,`resource_code`,`action_code`),
  CONSTRAINT `fk_permission_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='권한';


-- tenant_forge.role_permission definition

CREATE TABLE `role_permission` (
  `role_id` bigint NOT NULL COMMENT '역할ID',
  `permission_id` bigint NOT NULL COMMENT '권한ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`role_id`,`permission_id`),
  CONSTRAINT `fk_role_permission_01` FOREIGN KEY (`role_id`) REFERENCES `role_master` (`role_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_role_permission_02` FOREIGN KEY (`permission_id`) REFERENCES `permission_master` (`permission_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='역할-권한 매핑';


-- tenant_forge.member_role definition

CREATE TABLE `member_role` (
  `member_id` bigint NOT NULL COMMENT '회원ID',
  `role_id` bigint NOT NULL COMMENT '역할ID',
  `grant_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '부여일시',
  PRIMARY KEY (`member_id`,`role_id`),
  CONSTRAINT `fk_member_role_01` FOREIGN KEY (`member_id`) REFERENCES `member_master` (`member_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_member_role_02` FOREIGN KEY (`role_id`) REFERENCES `role_master` (`role_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='회원-역할 매핑';


-- =============================================================================
-- BOARD — 게시판 (forum 모듈, Tenant Forge 전용)
-- =============================================================================

-- tenant_forge.board_master definition

CREATE TABLE `board_master` (
  `board_id` bigint NOT NULL AUTO_INCREMENT COMMENT '게시판ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `board_code` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '게시판코드',
  `board_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '게시판명',
  `board_desc` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '게시판설명',
  `attach_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '첨부파일사용여부',
  `comment_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '댓글사용여부',
  `notice_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '공지사용여부',
  `secret_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'N' COMMENT '비밀글사용여부',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`board_id`),
  UNIQUE KEY `uk_board_master_01` (`tenant_id`,`board_code`),
  KEY `idx_board_master_01` (`tenant_id`,`use_yn`),
  CONSTRAINT `fk_board_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='게시판';


-- tenant_forge.board_post definition

CREATE TABLE `board_post` (
  `post_id` bigint NOT NULL AUTO_INCREMENT COMMENT '게시글ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `board_id` bigint NOT NULL COMMENT '게시판ID',
  `title` varchar(300) COLLATE utf8mb4_general_ci NOT NULL COMMENT '제목',
  `content` longtext COLLATE utf8mb4_general_ci COMMENT '내용',
  `writer_member_id` bigint DEFAULT NULL COMMENT '작성회원ID',
  `writer_user_id` bigint DEFAULT NULL COMMENT '작성플랫폼사용자ID',
  `writer_name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '작성자명',
  `notice_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'N' COMMENT '공지여부',
  `secret_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'N' COMMENT '비밀글여부',
  `view_count` int NOT NULL DEFAULT '0' COMMENT '조회수',
  `start_dt` datetime DEFAULT NULL COMMENT '게시시작일시',
  `end_dt` datetime DEFAULT NULL COMMENT '게시종료일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`post_id`),
  KEY `idx_board_post_01` (`tenant_id`,`board_id`,`use_yn`,`created_at`),
  KEY `idx_board_post_02` (`writer_member_id`),
  KEY `idx_board_post_03` (`writer_user_id`),
  KEY `idx_board_post_04` (`notice_yn`,`use_yn`,`created_at`),
  CONSTRAINT `fk_board_post_01` FOREIGN KEY (`board_id`) REFERENCES `board_master` (`board_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_board_post_02` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_board_post_03` FOREIGN KEY (`writer_member_id`) REFERENCES `member_master` (`member_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_board_post_04` FOREIGN KEY (`writer_user_id`) REFERENCES `user_master` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='게시글';


-- tenant_forge.board_comment definition

CREATE TABLE `board_comment` (
  `comment_id` bigint NOT NULL AUTO_INCREMENT COMMENT '댓글ID',
  `post_id` bigint NOT NULL COMMENT '게시글ID',
  `parent_comment_id` bigint DEFAULT NULL COMMENT '상위댓글ID',
  `writer_member_id` bigint DEFAULT NULL COMMENT '작성회원ID',
  `writer_name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '작성자명',
  `content` text COLLATE utf8mb4_general_ci NOT NULL COMMENT '내용',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`comment_id`),
  KEY `idx_board_comment_01` (`post_id`,`use_yn`,`created_at`),
  KEY `idx_board_comment_02` (`parent_comment_id`),
  CONSTRAINT `fk_board_comment_01` FOREIGN KEY (`post_id`) REFERENCES `board_post` (`post_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_board_comment_02` FOREIGN KEY (`parent_comment_id`) REFERENCES `board_comment` (`comment_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_board_comment_03` FOREIGN KEY (`writer_member_id`) REFERENCES `member_master` (`member_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='게시판 댓글';


-- tenant_forge.board_attach definition

CREATE TABLE `board_attach` (
  `attach_id` bigint NOT NULL AUTO_INCREMENT COMMENT '첨부ID',
  `post_id` bigint NOT NULL COMMENT '게시글ID',
  `file_name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT '파일명',
  `file_path` varchar(500) COLLATE utf8mb4_general_ci NOT NULL COMMENT '파일경로',
  `file_size` bigint NOT NULL DEFAULT '0' COMMENT '파일크기',
  `mime_type` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'MIME타입',
  `download_count` int NOT NULL DEFAULT '0' COMMENT '다운로드수',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
  PRIMARY KEY (`attach_id`),
  KEY `idx_board_attach_01` (`post_id`,`use_yn`),
  CONSTRAINT `fk_board_attach_01` FOREIGN KEY (`post_id`) REFERENCES `board_post` (`post_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='게시판 첨부파일';


-- =============================================================================
-- CMS — Headless CMS (cms 모듈)
-- =============================================================================

-- tenant_forge.content_type_master definition

CREATE TABLE `content_type_master` (
  `content_type_id` bigint NOT NULL AUTO_INCREMENT COMMENT '콘텐츠타입ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `type_code` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '타입코드',
  `type_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '타입명',
  `schema_json` json NOT NULL COMMENT '스키마JSON',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`content_type_id`),
  UNIQUE KEY `uk_content_type_master_01` (`tenant_id`,`type_code`),
  CONSTRAINT `fk_content_type_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='CMS 콘텐츠 타입';


-- tenant_forge.content_entry definition

CREATE TABLE `content_entry` (
  `entry_id` bigint NOT NULL AUTO_INCREMENT COMMENT '엔트리ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `content_type_id` bigint NOT NULL COMMENT '콘텐츠타입ID',
  `entry_slug` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '슬러그',
  `entry_title` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '제목',
  `data_json` json NOT NULL COMMENT '데이터JSON',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'DRAFT' COMMENT '상태코드',
  `published_at` datetime DEFAULT NULL COMMENT '게시일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`entry_id`),
  KEY `idx_content_entry_01` (`tenant_id`,`content_type_id`,`status_code`),
  KEY `idx_content_entry_02` (`content_type_id`,`updated_at`),
  CONSTRAINT `fk_content_entry_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_content_entry_02` FOREIGN KEY (`content_type_id`) REFERENCES `content_type_master` (`content_type_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='CMS 엔트리';


-- tenant_forge.media_file definition

CREATE TABLE `media_file` (
  `media_id` bigint NOT NULL AUTO_INCREMENT COMMENT '미디어ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `file_name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT '파일명',
  `mime_type` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'MIME타입',
  `file_size` bigint NOT NULL DEFAULT '0' COMMENT '파일크기',
  `storage_path` varchar(500) COLLATE utf8mb4_general_ci NOT NULL COMMENT '저장경로',
  `alt_text` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '대체텍스트',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`media_id`),
  KEY `idx_media_file_01` (`tenant_id`,`use_yn`,`created_at`),
  CONSTRAINT `fk_media_file_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='미디어 파일';


-- =============================================================================
-- BOOKING — 예약 (booking 모듈)
-- =============================================================================

-- tenant_forge.booking_service_master definition

CREATE TABLE `booking_service_master` (
  `service_id` bigint NOT NULL AUTO_INCREMENT COMMENT '예약서비스ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `service_code` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '서비스코드',
  `service_name` varchar(200) COLLATE utf8mb4_general_ci NOT NULL COMMENT '서비스명',
  `duration_min` int NOT NULL DEFAULT '60' COMMENT '소요분',
  `capacity` int NOT NULL DEFAULT '1' COMMENT '수용인원',
  `price_amount` bigint DEFAULT NULL COMMENT '금액',
  `currency_code` char(3) COLLATE utf8mb4_general_ci DEFAULT 'KRW' COMMENT '통화코드',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`service_id`),
  UNIQUE KEY `uk_booking_service_master_01` (`tenant_id`,`service_code`),
  KEY `idx_booking_service_master_01` (`tenant_id`,`use_yn`),
  CONSTRAINT `fk_booking_service_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='예약 서비스';


-- tenant_forge.booking_slot definition

CREATE TABLE `booking_slot` (
  `slot_id` bigint NOT NULL AUTO_INCREMENT COMMENT '슬롯ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `service_id` bigint NOT NULL COMMENT '예약서비스ID',
  `start_dt` datetime NOT NULL COMMENT '시작일시',
  `end_dt` datetime NOT NULL COMMENT '종료일시',
  `capacity` int NOT NULL DEFAULT '1' COMMENT '수용인원',
  `booked_count` int NOT NULL DEFAULT '0' COMMENT '예약수',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`slot_id`),
  KEY `idx_booking_slot_01` (`service_id`,`start_dt`),
  KEY `idx_booking_slot_02` (`tenant_id`,`start_dt`),
  CONSTRAINT `fk_booking_slot_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_booking_slot_02` FOREIGN KEY (`service_id`) REFERENCES `booking_service_master` (`service_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='예약 슬롯';


-- tenant_forge.booking_reservation definition

CREATE TABLE `booking_reservation` (
  `reservation_id` bigint NOT NULL AUTO_INCREMENT COMMENT '예약ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `slot_id` bigint NOT NULL COMMENT '슬롯ID',
  `member_id` bigint DEFAULT NULL COMMENT '회원ID',
  `guest_name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '비회원명',
  `guest_email` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '비회원이메일',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'CONFIRMED' COMMENT '상태코드',
  `note_text` text COLLATE utf8mb4_general_ci COMMENT '비고',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`reservation_id`),
  KEY `idx_booking_reservation_01` (`slot_id`),
  KEY `idx_booking_reservation_02` (`member_id`),
  KEY `idx_booking_reservation_03` (`tenant_id`,`created_at`),
  CONSTRAINT `fk_booking_reservation_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_booking_reservation_02` FOREIGN KEY (`slot_id`) REFERENCES `booking_slot` (`slot_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_booking_reservation_03` FOREIGN KEY (`member_id`) REFERENCES `member_master` (`member_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='예약';


-- tenant_forge.booking_entry definition (동적 슬롯 + 예약 신청)

CREATE TABLE IF NOT EXISTS `booking_entry` (
  `booking_entry_id` bigint NOT NULL AUTO_INCREMENT COMMENT '예약ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `slot_start` datetime NOT NULL COMMENT '예약시작일시',
  `guest_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '예약자명',
  `guest_phone` varchar(30) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '연락처',
  `team_count` int NOT NULL DEFAULT '1' COMMENT '팀수',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'CONFIRMED' COMMENT '상태코드',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`booking_entry_id`),
  KEY `idx_booking_entry_01` (`tenant_id`,`slot_start`),
  CONSTRAINT `fk_booking_entry_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='예약 신청';


-- =============================================================================
-- PAYMENT — 결제 (payments 모듈)
-- =============================================================================

-- tenant_forge.product_master definition

CREATE TABLE `product_master` (
  `product_id` bigint NOT NULL AUTO_INCREMENT COMMENT '상품ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `product_code` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '상품코드',
  `product_name` varchar(200) COLLATE utf8mb4_general_ci NOT NULL COMMENT '상품명',
  `price_amount` bigint NOT NULL COMMENT '금액',
  `currency_code` char(3) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'KRW' COMMENT '통화코드',
  `billing_cycle_code` varchar(16) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '결제주기코드',
  `metadata_json` json DEFAULT NULL COMMENT '메타JSON',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`product_id`),
  UNIQUE KEY `uk_product_master_01` (`tenant_id`,`product_code`),
  CONSTRAINT `fk_product_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='결제 상품';


-- tenant_forge.subscription_master definition

CREATE TABLE `subscription_master` (
  `subscription_id` bigint NOT NULL AUTO_INCREMENT COMMENT '구독ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `member_id` bigint DEFAULT NULL COMMENT '회원ID',
  `product_id` bigint NOT NULL COMMENT '상품ID',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'ACTIVE' COMMENT '상태코드',
  `external_id` varchar(128) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '외부구독ID',
  `period_start_at` datetime DEFAULT NULL COMMENT '구독시작일시',
  `period_end_at` datetime DEFAULT NULL COMMENT '구독종료일시',
  `cancel_at` datetime DEFAULT NULL COMMENT '해지일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`subscription_id`),
  KEY `idx_subscription_master_01` (`tenant_id`,`status_code`),
  KEY `idx_subscription_master_02` (`member_id`),
  CONSTRAINT `fk_subscription_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_subscription_master_02` FOREIGN KEY (`member_id`) REFERENCES `member_master` (`member_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_subscription_master_03` FOREIGN KEY (`product_id`) REFERENCES `product_master` (`product_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='구독';


-- tenant_forge.payment_transaction definition

CREATE TABLE `payment_transaction` (
  `transaction_id` bigint NOT NULL AUTO_INCREMENT COMMENT '거래ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `subscription_id` bigint DEFAULT NULL COMMENT '구독ID',
  `member_id` bigint DEFAULT NULL COMMENT '회원ID',
  `amount` bigint NOT NULL COMMENT '금액',
  `currency_code` char(3) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'KRW' COMMENT '통화코드',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL COMMENT '상태코드',
  `provider_code` varchar(32) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'PG코드',
  `external_id` varchar(128) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '외부거래ID',
  `idempotency_key` varchar(64) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '멱등키',
  `paid_at` datetime DEFAULT NULL COMMENT '결제일시',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`transaction_id`),
  UNIQUE KEY `uk_payment_transaction_01` (`tenant_id`,`idempotency_key`),
  KEY `idx_payment_transaction_01` (`tenant_id`,`created_at`),
  CONSTRAINT `fk_payment_transaction_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_payment_transaction_02` FOREIGN KEY (`subscription_id`) REFERENCES `subscription_master` (`subscription_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_payment_transaction_03` FOREIGN KEY (`member_id`) REFERENCES `member_master` (`member_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='결제 거래';


-- =============================================================================
-- DATA MODEL / API — dataModel, apiGen 모듈
-- =============================================================================

-- tenant_forge.data_model_master definition

CREATE TABLE `data_model_master` (
  `model_id` bigint NOT NULL AUTO_INCREMENT COMMENT '모델ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `model_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '모델명',
  `table_name` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '물리테이블명',
  `version_no` int NOT NULL DEFAULT '1' COMMENT '버전',
  `schema_json` json NOT NULL COMMENT '스키마JSON',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'DRAFT' COMMENT '상태코드',
  `applied_at` datetime DEFAULT NULL COMMENT '적용일시',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`model_id`),
  UNIQUE KEY `uk_data_model_master_01` (`tenant_id`,`table_name`),
  CONSTRAINT `fk_data_model_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='사용자 정의 데이터 모델';


-- tenant_forge.api_key_master definition

CREATE TABLE `api_key_master` (
  `api_key_id` bigint NOT NULL AUTO_INCREMENT COMMENT 'API키ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `key_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '키명',
  `key_prefix` varchar(16) COLLATE utf8mb4_general_ci NOT NULL COMMENT '키접두어',
  `key_hash` char(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '키해시',
  `scope_json` json DEFAULT NULL COMMENT '스코프JSON',
  `last_used_at` datetime DEFAULT NULL COMMENT '최종사용일시',
  `expire_at` datetime DEFAULT NULL COMMENT '만료일시',
  `revoke_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'N' COMMENT '폐기여부',
  `create_user_id` bigint DEFAULT NULL COMMENT '생성자ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`api_key_id`),
  UNIQUE KEY `uk_api_key_master_01` (`key_hash`),
  KEY `idx_api_key_master_01` (`tenant_id`,`revoke_yn`),
  CONSTRAINT `fk_api_key_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_api_key_master_02` FOREIGN KEY (`create_user_id`) REFERENCES `user_master` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='API 키';


-- tenant_forge.webhook_master definition

CREATE TABLE `webhook_master` (
  `webhook_id` bigint NOT NULL AUTO_INCREMENT COMMENT '웹훅ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `webhook_url` varchar(500) COLLATE utf8mb4_general_ci NOT NULL COMMENT '웹훅URL',
  `secret_hash` char(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '시크릿해시',
  `event_json` json NOT NULL COMMENT '이벤트JSON',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`webhook_id`),
  KEY `idx_webhook_master_01` (`tenant_id`,`use_yn`),
  CONSTRAINT `fk_webhook_master_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='웹훅';


-- tenant_forge.webhook_delivery definition

CREATE TABLE `webhook_delivery` (
  `delivery_id` bigint NOT NULL AUTO_INCREMENT COMMENT '전송ID',
  `webhook_id` bigint NOT NULL COMMENT '웹훅ID',
  `event_type` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '이벤트유형',
  `payload_json` json NOT NULL COMMENT '페이로드JSON',
  `response_status` smallint DEFAULT NULL COMMENT '응답상태',
  `attempt_count` tinyint NOT NULL DEFAULT '0' COMMENT '시도횟수',
  `next_retry_at` datetime DEFAULT NULL COMMENT '재시도일시',
  `delivered_at` datetime DEFAULT NULL COMMENT '전송완료일시',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`delivery_id`),
  KEY `idx_webhook_delivery_01` (`webhook_id`,`created_at`),
  CONSTRAINT `fk_webhook_delivery_01` FOREIGN KEY (`webhook_id`) REFERENCES `webhook_master` (`webhook_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='웹훅 전송 이력';


-- =============================================================================
-- NOTIFICATION — 알림 (notifications 모듈)
-- =============================================================================

-- tenant_forge.notification_template definition

CREATE TABLE `notification_template` (
  `template_id` bigint NOT NULL AUTO_INCREMENT COMMENT '템플릿ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `template_code` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '템플릿코드',
  `channel_code` varchar(16) COLLATE utf8mb4_general_ci NOT NULL COMMENT '채널코드',
  `subject_text` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '제목',
  `body_template` text COLLATE utf8mb4_general_ci NOT NULL COMMENT '본문템플릿',
  `use_yn` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (`template_id`),
  UNIQUE KEY `uk_notification_template_01` (`tenant_id`,`template_code`,`channel_code`),
  CONSTRAINT `fk_notification_template_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='알림 템플릿';


-- tenant_forge.notification_delivery definition

CREATE TABLE `notification_delivery` (
  `delivery_id` bigint NOT NULL AUTO_INCREMENT COMMENT '발송ID',
  `tenant_id` bigint NOT NULL COMMENT '테넌트ID',
  `template_id` bigint DEFAULT NULL COMMENT '템플릿ID',
  `recipient` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT '수신자',
  `channel_code` varchar(16) COLLATE utf8mb4_general_ci NOT NULL COMMENT '채널코드',
  `status_code` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'QUEUED' COMMENT '상태코드',
  `payload_json` json DEFAULT NULL COMMENT '페이로드JSON',
  `sent_at` datetime DEFAULT NULL COMMENT '발송일시',
  `error_message` text COLLATE utf8mb4_general_ci COMMENT '오류메시지',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`delivery_id`),
  KEY `idx_notification_delivery_01` (`tenant_id`,`created_at`),
  KEY `idx_notification_delivery_02` (`status_code`,`created_at`),
  CONSTRAINT `fk_notification_delivery_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_notification_delivery_02` FOREIGN KEY (`template_id`) REFERENCES `notification_template` (`template_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='알림 발송 이력';


-- =============================================================================
-- AUDIT — 감사 로그 (현재 AuditLog)
-- =============================================================================

-- tenant_forge.audit_log definition

CREATE TABLE `audit_log` (
  `log_id` bigint NOT NULL AUTO_INCREMENT COMMENT '로그ID',
  `tenant_id` bigint DEFAULT NULL COMMENT '테넌트ID',
  `actor_user_id` bigint DEFAULT NULL COMMENT '플랫폼사용자ID',
  `actor_member_id` bigint DEFAULT NULL COMMENT '회원ID',
  `action_code` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '액션코드',
  `resource_type` varchar(64) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '리소스유형',
  `resource_id` bigint DEFAULT NULL COMMENT '리소스ID',
  `detail_text` text COLLATE utf8mb4_general_ci COMMENT '상세내용',
  `ip_address` varchar(45) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'IP주소',
  `user_agent` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'UserAgent',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (`log_id`),
  KEY `idx_audit_log_01` (`tenant_id`,`created_at`),
  KEY `idx_audit_log_02` (`action_code`,`created_at`),
  CONSTRAINT `fk_audit_log_01` FOREIGN KEY (`tenant_id`) REFERENCES `tenant_master` (`tenant_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_audit_log_02` FOREIGN KEY (`actor_user_id`) REFERENCES `user_master` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_audit_log_03` FOREIGN KEY (`actor_member_id`) REFERENCES `member_master` (`member_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='감사 로그';


SET FOREIGN_KEY_CHECKS = 1;
