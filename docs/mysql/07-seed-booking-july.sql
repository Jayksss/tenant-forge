-- =============================================================================
-- 7월 예약 임시 데이터 (약 10건)
-- 대상: demo-restaurant (tenant_id = 1)
-- 실행: mysql -u forge_user -p tenant_forge < docs/mysql/07-seed-booking-july.sql
-- =============================================================================

USE tenant_forge;

SET NAMES utf8mb4;

-- tenant_id 확인 (slug = demo-restaurant)
-- SELECT tenant_id, tenant_slug FROM tenant_master WHERE tenant_slug = 'demo-restaurant';

INSERT INTO `booking_entry` (
  `tenant_id`,
  `slot_start`,
  `guest_name`,
  `guest_phone`,
  `member_email`,
  `team_count`,
  `status_code`,
  `use_yn`,
  `created_at`
) VALUES
(1, '2026-07-03 11:00:00', '김민수',   '010-1111-2222', NULL,                    1, 'CONFIRMED', 'Y', '2026-06-28 10:15:00'),
(1, '2026-07-03 14:30:00', '이서연',   '010-3333-4444', NULL,                    2, 'CONFIRMED', 'Y', '2026-06-29 09:20:00'),
(1, '2026-07-05 12:00:00', '박준호',   '010-5555-6666', 'junho@example.com',     1, 'CONFIRMED', 'Y', '2026-07-01 14:00:00'),
(1, '2026-07-08 18:00:00', '최유진',   '010-7777-8888', NULL,                    1, 'CONFIRMED', 'Y', '2026-07-02 11:30:00'),
(1, '2026-07-12 10:30:00', '정하늘',   '010-9999-0000', 'haneul@example.com',    1, 'CONFIRMED', 'Y', '2026-07-05 16:45:00'),
(1, '2026-07-15 13:00:00', '한지우',   '010-2222-3333', NULL,                    3, 'CONFIRMED', 'Y', '2026-07-06 08:10:00'),
(1, '2026-07-18 17:30:00', '오세훈',   '010-4444-5555', NULL,                    1, 'CONFIRMED', 'Y', '2026-07-10 19:00:00'),
(1, '2026-07-22 11:30:00', '윤다은',   '010-6666-7777', 'daeun@example.com',     2, 'CONFIRMED', 'Y', '2026-07-12 13:25:00'),
(1, '2026-07-25 15:00:00', '임태양',   '010-8888-9999', NULL,                    1, 'CONFIRMED', 'Y', '2026-07-15 10:00:00'),
(1, '2026-07-29 19:00:00', '강소희',   '010-1234-5678', 'sohee@example.com',     1, 'CONFIRMED', 'Y', '2026-07-20 17:50:00');

-- 확인
SELECT
  booking_entry_id,
  slot_start,
  guest_name,
  guest_phone,
  member_email,
  team_count
FROM booking_entry
WHERE tenant_id = 1
  AND slot_start >= '2026-07-01'
  AND slot_start <  '2026-08-01'
ORDER BY slot_start;
