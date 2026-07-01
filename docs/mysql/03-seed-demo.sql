-- =============================================================================
-- Tenant Forge — 당장 사용하는 테이블 더미 데이터
-- 대상: user_master, tenant_master, tenant_module, board_master, board_post, audit_log
--
-- 실행 (DDL 적용 후):
--   mysql -h <DB_HOST> -P <DB_PORT> -u forge_user -p tenant_forge < 03-seed-demo.sql
--
-- SQLite prisma/seed.ts 와 동일한 데모 구성 (demo-restaurant, demo-company)
-- =============================================================================

USE tenant_forge;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 기존 더미 재적재 시 (선택)
TRUNCATE TABLE `audit_log`;
TRUNCATE TABLE `board_attach`;
TRUNCATE TABLE `board_comment`;
TRUNCATE TABLE `board_post`;
TRUNCATE TABLE `board_master`;
TRUNCATE TABLE `tenant_module`;
TRUNCATE TABLE `tenant_deployment`;
TRUNCATE TABLE `tenant_domain`;
TRUNCATE TABLE `tenant_master`;
TRUNCATE TABLE `user_session`;
TRUNCATE TABLE `user_master`;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. 플랫폼 사용자 (대시보드 로그인 — 향후 연동)
-- -----------------------------------------------------------------------------
INSERT INTO `user_master` (
  `user_id`, `user_email`, `user_name`, `password_hash`, `status_code`, `use_yn`
) VALUES (
  1,
  'admin@tenant-forge.local',
  '데모 관리자',
  NULL,
  'ACTIVE',
  'Y'
);

-- -----------------------------------------------------------------------------
-- 2. 테넌트 (생성된 서비스)
-- -----------------------------------------------------------------------------
INSERT INTO `tenant_master` (
  `tenant_id`, `owner_user_id`, `tenant_slug`, `tenant_name`, `service_type_code`,
  `status_code`, `primary_color`, `tagline`, `description`,
  `modules_json`, `site_plan_json`, `published_at`, `use_yn`
) VALUES
(
  1,
  1,
  'demo-restaurant',
  '데모 음식점',
  'WEBSITE',
  'PUBLISHED',
  '#059669',
  '동네에서 가장 맛있는 한 끼',
  '예약·게시판·회원 모듈이 켜진 데모 음식점 서비스',
  '{"forum":true,"members":true,"payments":false,"booking":true,"cms":false,"rbac":false,"notifications":false,"dataModel":false,"apiGen":false,"admin":true}',
  '{"version":1,"home":{"headline":"맛있는 한 끼, 우리 동네 식당","subheadline":"데모 음식점","intro":"아래 메뉴에서 필요한 서비스로 이동할 수 있습니다.","slides":[{"url":"https://picsum.photos/seed/restaurant1/1200/500","caption":"따뜻한 매장 분위기"},{"url":"https://picsum.photos/seed/restaurant2/1200/500","caption":"신선한 재료"},{"url":"https://picsum.photos/seed/restaurant3/1200/500","caption":"시즌 한정 메뉴"}]},"pages":[{"id":"home","type":"home","label":"홈","path":"","inNav":true,"order":0},{"id":"mod-forum","type":"module","label":"게시판","path":"forum","moduleId":"forum","inNav":true,"order":1},{"id":"mod-booking","type":"module","label":"예약","path":"booking","moduleId":"booking","inNav":true,"order":2},{"id":"mod-members","type":"module","label":"회원 / 로그인","path":"members","moduleId":"members","inNav":true,"order":3},{"id":"custom-about","type":"custom","label":"매장 소개","path":"about","customBody":"정성껏 준비한 재료로 매일 신선한 메뉴를 제공합니다.","imageUrl":"https://picsum.photos/seed/restaurant-about/1200/400","inNav":true,"order":4}]}',
  NOW(),
  'Y'
),
(
  2,
  1,
  'demo-company',
  '데모 회사 소개',
  'WEBSITE',
  'PUBLISHED',
  '#2563eb',
  '우리 팀을 소개합니다',
  '게시판 모듈만 켜진 회사 소개 데모',
  '{"forum":true,"members":false,"payments":false,"booking":false,"cms":false,"rbac":false,"notifications":false,"dataModel":false,"apiGen":false,"admin":true}',
  '{"version":1,"home":{"headline":"우리 팀을 소개합니다","subheadline":"데모 회사 소개","intro":"아래 메뉴에서 필요한 서비스로 이동할 수 있습니다.","slides":[]},"pages":[{"id":"home","type":"home","label":"홈","path":"","inNav":true,"order":0},{"id":"mod-forum","type":"module","label":"게시판","path":"forum","moduleId":"forum","inNav":true,"order":1}]}',
  NOW(),
  'Y'
);

-- -----------------------------------------------------------------------------
-- 3. 테넌트 모듈 (활성 모듈만)
-- -----------------------------------------------------------------------------
INSERT INTO `tenant_module` (`tenant_module_id`, `tenant_id`, `module_code`, `enabled_yn`, `enabled_at`) VALUES
(1, 1, 'forum',   'Y', NOW()),
(2, 1, 'members', 'Y', NOW()),
(3, 1, 'booking', 'Y', NOW()),
(4, 1, 'admin',   'Y', NOW()),
(5, 2, 'forum',   'Y', NOW()),
(6, 2, 'admin',   'Y', NOW());

-- -----------------------------------------------------------------------------
-- 4. 게시판 마스터 (테넌트당 기본 게시판 1개)
-- -----------------------------------------------------------------------------
INSERT INTO `board_master` (
  `board_id`, `tenant_id`, `board_code`, `board_name`, `board_desc`,
  `attach_yn`, `comment_yn`, `notice_yn`, `secret_yn`, `use_yn`
) VALUES
(1, 1, 'default', '공지·소식', '데모 음식점 기본 게시판', 'Y', 'Y', 'Y', 'N', 'Y'),
(2, 2, 'default', '공지·소식', '데모 회사 기본 게시판', 'Y', 'Y', 'Y', 'N', 'Y');

-- -----------------------------------------------------------------------------
-- 5. 게시글 (현재 ForumPost 대응)
-- -----------------------------------------------------------------------------
INSERT INTO `board_post` (
  `post_id`, `tenant_id`, `board_id`, `title`, `content`,
  `writer_user_id`, `writer_name`, `notice_yn`, `view_count`, `use_yn`
) VALUES
(
  1, 1, 1,
  '영업 시간 안내',
  '평일 09:00–18:00, 주말 휴무입니다.',
  1, '데모 관리자', 'N', 12, 'Y'
),
(
  2, 1, 1,
  '신메뉴 출시',
  '시즌 한정 음료를 만나보세요.',
  1, '데모 관리자', 'N', 5, 'Y'
),
(
  3, 2, 2,
  '채용 공고',
  '프론트엔드·백엔드 개발자를 모집합니다.',
  1, '데모 관리자', 'N', 3, 'Y'
);

-- -----------------------------------------------------------------------------
-- 6. 감사 로그
-- -----------------------------------------------------------------------------
INSERT INTO `audit_log` (
  `log_id`, `tenant_id`, `actor_user_id`, `action_code`, `resource_type`, `detail_text`
) VALUES
(1, NULL, 1, 'seed.completed', 'system', 'demo-restaurant, demo-company'),
(2, 1, 1, 'tenant.published', 'tenant_master', 'tenant_id=1 slug=demo-restaurant'),
(3, 2, 1, 'tenant.published', 'tenant_master', 'tenant_id=2 slug=demo-company');
