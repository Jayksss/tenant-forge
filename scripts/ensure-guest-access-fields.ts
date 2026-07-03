import "dotenv/config";
import { prisma } from "../lib/db";
import { applySchemaSteps } from "./db-schema-steps";

async function main() {
  await applySchemaSteps(prisma, { only: ["guest-access"] });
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
