import "dotenv/config";
import { prisma } from "../lib/db";

const statements = [
  `ALTER TABLE booking_entry
    ADD COLUMN member_email VARCHAR(255) NULL COMMENT '회원 예약 시 이메일' AFTER guest_phone`,
  `CREATE INDEX idx_booking_entry_02 ON booking_entry (tenant_id, guest_phone)`,
  `CREATE INDEX idx_booking_entry_03 ON booking_entry (tenant_id, member_email)`,
  `ALTER TABLE board_post
    ADD COLUMN writer_name VARCHAR(100) NULL COMMENT '비회원 작성자명' AFTER content`,
  `ALTER TABLE board_post
    ADD COLUMN writer_member_email VARCHAR(255) NULL COMMENT '회원 작성자 이메일' AFTER writer_name`,
];

function isAlreadyExistsError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("Duplicate column") ||
    msg.includes("Duplicate key name") ||
    msg.includes("already exists")
  );
}

async function main() {
  for (const sql of statements) {
    try {
      await prisma.$executeRawUnsafe(sql);
      console.log("OK:", sql.split("\n")[0].trim());
    } catch (err) {
      if (isAlreadyExistsError(err)) {
        console.log("Skip (already exists):", sql.split("\n")[0].trim());
        continue;
      }
      throw err;
    }
  }
  console.log("Guest access DB fields are ready.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
