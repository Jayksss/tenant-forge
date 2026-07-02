-- 비회원·회원 기능용 컬럼 추가
-- Prisma schema와 동기화 (booking_entry, board_post)
--
-- ※ ERROR 1060 Duplicate column / ERROR 1061 Duplicate key name
--   → 이미 적용된 상태입니다. 추가 작업 없이 아래 「확인」만 실행하세요.
--   (npm run db:guest-access-fields 를 이미 실행했다면 동일합니다.)
--
-- 실행 전 dev 서버·Prisma 연결을 잠시 중지하면 metadata lock을 피하기 쉽습니다.

USE tenant_forge;

-- ── 확인: 컬럼 (3행이면 OK) ──
SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND (
    (TABLE_NAME = 'booking_entry' AND COLUMN_NAME = 'member_email')
    OR (TABLE_NAME = 'board_post' AND COLUMN_NAME IN ('writer_name', 'writer_member_email'))
  )
ORDER BY TABLE_NAME, COLUMN_NAME;

-- ── 확인: 인덱스 (2행이면 OK) ──
SELECT TABLE_NAME, INDEX_NAME, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS cols
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'booking_entry'
  AND INDEX_NAME IN ('idx_booking_entry_02', 'idx_booking_entry_03')
GROUP BY TABLE_NAME, INDEX_NAME;

-- ── 아래는 최초 1회만 실행 (이미 있으면 위 Duplicate 오류 무시) ──

-- 1) 예약: 회원 이메일 + 연락처 조회 인덱스
ALTER TABLE booking_entry
  ADD COLUMN member_email VARCHAR(255) NULL COMMENT '회원 예약 시 이메일' AFTER guest_phone;

CREATE INDEX idx_booking_entry_02 ON booking_entry (tenant_id, guest_phone);
CREATE INDEX idx_booking_entry_03 ON booking_entry (tenant_id, member_email);

-- 2) 게시판: 작성자 표시
ALTER TABLE board_post
  ADD COLUMN writer_name VARCHAR(100) NULL COMMENT '비회원 작성자명' AFTER content,
  ADD COLUMN writer_member_email VARCHAR(255) NULL COMMENT '회원 작성자 이메일' AFTER writer_name;
