import type { PrismaClient } from "@/src/generated/prisma/client";

export function isAlreadyExistsError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("Duplicate column") ||
    msg.includes("Duplicate key name") ||
    msg.includes("already exists")
  );
}

export async function runStatements(
  prisma: PrismaClient,
  statements: string[],
  label: string,
): Promise<void> {
  for (const sql of statements) {
    try {
      await prisma.$executeRawUnsafe(sql);
      console.log(`[${label}] OK:`, sql.split("\n")[0].trim());
    } catch (err) {
      if (isAlreadyExistsError(err)) {
        console.log(`[${label}] Skip (already exists):`, sql.split("\n")[0].trim());
        continue;
      }
      throw err;
    }
  }
}

/** Prisma schema.prisma 가 사용하는 테이블 (런타임 필수) */
export const PRISMA_RUNTIME_TABLES = [
  "user_master",
  "user_session",
  "password_reset_token",
  "tenant_master",
  "board_master",
  "board_post",
  "audit_log",
  "booking_entry",
  "tenant_visit_log",
] as const;

export type SchemaStepId =
  | "booking-entry"
  | "visit-log"
  | "guest-access"
  | "platform-auth";

export type SchemaStep = {
  id: SchemaStepId;
  label: string;
  statements: string[];
};

const BOOKING_ENTRY_CREATE = `
CREATE TABLE IF NOT EXISTS booking_entry (
  booking_entry_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '예약ID',
  tenant_id BIGINT NOT NULL COMMENT '테넌트ID',
  slot_start DATETIME NOT NULL COMMENT '예약시작일시',
  guest_name VARCHAR(100) NOT NULL COMMENT '예약자명',
  guest_phone VARCHAR(30) NULL COMMENT '연락처',
  member_email VARCHAR(255) NULL COMMENT '회원 예약 시 이메일',
  team_count INT NOT NULL DEFAULT 1 COMMENT '팀수',
  status_code VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED' COMMENT '상태코드',
  use_yn CHAR(1) NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (booking_entry_id),
  KEY idx_booking_entry_01 (tenant_id, slot_start),
  KEY idx_booking_entry_02 (tenant_id, guest_phone),
  KEY idx_booking_entry_03 (tenant_id, member_email),
  CONSTRAINT fk_booking_entry_01 FOREIGN KEY (tenant_id) REFERENCES tenant_master (tenant_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='예약 신청'`;

const BOOKING_ENTRY_ALTER = [
  `ALTER TABLE booking_entry
    ADD COLUMN member_email VARCHAR(255) NULL COMMENT '회원 예약 시 이메일' AFTER guest_phone`,
  `CREATE INDEX idx_booking_entry_02 ON booking_entry (tenant_id, guest_phone)`,
  `CREATE INDEX idx_booking_entry_03 ON booking_entry (tenant_id, member_email)`,
];

const VISIT_LOG_CREATE = `
CREATE TABLE IF NOT EXISTS tenant_visit_log (
  visit_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '접속로그ID',
  tenant_id BIGINT NOT NULL COMMENT '테넌트ID',
  session_key VARCHAR(64) NOT NULL COMMENT '방문자세션키',
  page_path VARCHAR(500) NOT NULL COMMENT '페이지경로',
  referrer_host VARCHAR(253) NULL COMMENT '유입호스트',
  browser_code VARCHAR(32) NOT NULL COMMENT '브라우저코드',
  device_code VARCHAR(16) NOT NULL COMMENT '기기코드',
  os_code VARCHAR(32) NULL COMMENT 'OS코드',
  ip_hash CHAR(64) NULL COMMENT 'IP해시',
  user_agent VARCHAR(500) NULL COMMENT 'UserAgent',
  use_yn CHAR(1) NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '접속일시',
  PRIMARY KEY (visit_id),
  KEY idx_tenant_visit_log_01 (tenant_id, created_at),
  KEY idx_tenant_visit_log_02 (tenant_id, browser_code, created_at),
  KEY idx_tenant_visit_log_03 (tenant_id, device_code, created_at),
  KEY idx_tenant_visit_log_04 (tenant_id, session_key, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='테넌트 접속 로그'`;

const GUEST_ACCESS_ALTER = [
  ...BOOKING_ENTRY_ALTER,
  `ALTER TABLE board_post
    ADD COLUMN writer_name VARCHAR(100) NULL COMMENT '비회원 작성자명' AFTER content`,
  `ALTER TABLE board_post
    ADD COLUMN writer_member_email VARCHAR(255) NULL COMMENT '회원 작성자 이메일' AFTER writer_name`,
];

const PLATFORM_AUTH_ALTER = [
  `ALTER TABLE user_master
    ADD COLUMN totp_secret VARCHAR(64) NULL COMMENT 'TOTP시크릿' AFTER password_hash`,
  `CREATE TABLE IF NOT EXISTS password_reset_token (
    reset_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '재설정ID',
    user_id BIGINT NOT NULL COMMENT '사용자ID',
    token_hash CHAR(64) NOT NULL COMMENT '토큰해시',
    expire_at DATETIME NOT NULL COMMENT '만료일시',
    used_yn CHAR(1) NOT NULL DEFAULT 'N' COMMENT '사용여부',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    PRIMARY KEY (reset_id),
    UNIQUE KEY uk_password_reset_token_01 (token_hash),
    KEY idx_password_reset_01 (user_id, expire_at),
    CONSTRAINT fk_password_reset_token_01 FOREIGN KEY (user_id) REFERENCES user_master (user_id) ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='비밀번호 재설정 토큰'`,
];

export const SCHEMA_STEPS: SchemaStep[] = [
  {
    id: "booking-entry",
    label: "booking_entry",
    statements: [BOOKING_ENTRY_CREATE, ...BOOKING_ENTRY_ALTER],
  },
  {
    id: "visit-log",
    label: "tenant_visit_log",
    statements: [VISIT_LOG_CREATE],
  },
  {
    id: "guest-access",
    label: "guest_access_fields",
    statements: GUEST_ACCESS_ALTER,
  },
  {
    id: "platform-auth",
    label: "platform_auth",
    statements: PLATFORM_AUTH_ALTER,
  },
];

export async function applySchemaSteps(
  prisma: PrismaClient,
  opts?: { only?: SchemaStepId[] },
): Promise<void> {
  const only = opts?.only ? new Set(opts.only) : null;
  for (const step of SCHEMA_STEPS) {
    if (only && !only.has(step.id)) continue;
    await runStatements(prisma, step.statements, step.label);
  }
}

export async function verifyPrismaRuntimeTables(
  prisma: PrismaClient,
): Promise<{ ok: boolean; missing: string[] }> {
  const placeholders = PRISMA_RUNTIME_TABLES.map(() => "?").join(", ");
  const rows = await prisma.$queryRawUnsafe<Array<{ TABLE_NAME: string }>>(
    `SELECT TABLE_NAME
     FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME IN (${placeholders})`,
    ...PRISMA_RUNTIME_TABLES,
  );
  const found = new Set(rows.map((r) => r.TABLE_NAME));
  const missing = PRISMA_RUNTIME_TABLES.filter((t) => !found.has(t));
  return { ok: missing.length === 0, missing: [...missing] };
}
