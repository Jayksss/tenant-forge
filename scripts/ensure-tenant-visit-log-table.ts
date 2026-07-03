import "dotenv/config";
import { prisma } from "../lib/db";
import { applySchemaSteps } from "./db-schema-steps";

async function main() {
  await applySchemaSteps(prisma, { only: ["visit-log"] });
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
