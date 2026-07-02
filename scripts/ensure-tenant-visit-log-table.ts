import "dotenv/config";
import { prisma } from "../lib/db";

const CREATE_TABLE = `
CREATE TABLE IF NOT EXISTS \`tenant_visit_log\` (
  \`visit_id\` bigint NOT NULL AUTO_INCREMENT COMMENT '접속로그ID',
  \`tenant_id\` bigint NOT NULL COMMENT '테넌트ID',
  \`session_key\` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '방문자세션키',
  \`page_path\` varchar(500) COLLATE utf8mb4_general_ci NOT NULL COMMENT '페이지경로',
  \`referrer_host\` varchar(253) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '유입호스트',
  \`browser_code\` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '브라우저코드',
  \`device_code\` varchar(16) COLLATE utf8mb4_general_ci NOT NULL COMMENT '기기코드',
  \`os_code\` varchar(32) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'OS코드',
  \`ip_hash\` char(64) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'IP해시',
  \`user_agent\` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'UserAgent',
  \`use_yn\` char(1) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'Y' COMMENT '사용여부',
  \`created_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '접속일시',
  PRIMARY KEY (\`visit_id\`),
  KEY \`idx_tenant_visit_log_01\` (\`tenant_id\`, \`created_at\`),
  KEY \`idx_tenant_visit_log_02\` (\`tenant_id\`, \`browser_code\`, \`created_at\`),
  KEY \`idx_tenant_visit_log_03\` (\`tenant_id\`, \`device_code\`, \`created_at\`),
  KEY \`idx_tenant_visit_log_04\` (\`tenant_id\`, \`session_key\`, \`created_at\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='테넌트 접속 로그'
`;

async function main() {
  await prisma.$executeRawUnsafe(CREATE_TABLE);
  console.log("tenant_visit_log 테이블 준비 완료.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
