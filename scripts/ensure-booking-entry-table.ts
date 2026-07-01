import "dotenv/config";
import { prisma } from "../lib/db";

const SQL = `
CREATE TABLE IF NOT EXISTS \`booking_entry\` (
  \`booking_entry_id\` bigint NOT NULL AUTO_INCREMENT COMMENT '예약ID',
  \`tenant_id\` bigint NOT NULL COMMENT '테넌트ID',
  \`slot_start\` datetime NOT NULL COMMENT '예약시작일시',
  \`guest_name\` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '예약자명',
  \`guest_phone\` varchar(30) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '연락처',
  \`team_count\` int NOT NULL DEFAULT '1' COMMENT '팀수',
  \`status_code\` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'CONFIRMED' COMMENT '상태코드',
  \`use_yn\` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  PRIMARY KEY (\`booking_entry_id\`),
  KEY \`idx_booking_entry_01\` (\`tenant_id\`,\`slot_start\`),
  CONSTRAINT \`fk_booking_entry_01\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_master\` (\`tenant_id\`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='예약 신청'
`;

async function main() {
  await prisma.$executeRawUnsafe(SQL);
  console.log("booking_entry table is ready.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
