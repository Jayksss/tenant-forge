import "dotenv/config";
import { prisma } from "../lib/db";
import {
  applySchemaSteps,
  verifyPrismaRuntimeTables,
} from "./db-schema-steps";

async function main() {
  console.log("Applying Prisma runtime schema steps...");
  await applySchemaSteps(prisma);

  const check = await verifyPrismaRuntimeTables(prisma);
  if (!check.ok) {
    console.warn(
      "Warning: missing tables (run docs/mysql/02-ddl-tables.sql first):",
      check.missing.join(", "),
    );
    process.exitCode = 1;
  } else {
    console.log("All Prisma runtime tables are present.");
  }

  console.log("Schema ensure completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
