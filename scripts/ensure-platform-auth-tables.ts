import "dotenv/config";
import { prisma } from "../lib/db";
import { applySchemaSteps } from "./db-schema-steps";

async function main() {
  await applySchemaSteps(prisma, { only: ["platform-auth"] });
  console.log("Platform auth DB tables are ready.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
