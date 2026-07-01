import { prisma } from "./db";
import { parseOptionalDbId } from "./db-id";

export async function logAudit(
  action: string,
  detail?: string,
  tenantId?: string,
): Promise<void> {
  await prisma.auditLog.create({
    data: {
      action,
      detail: detail ?? null,
      tenantId: parseOptionalDbId(tenantId),
    },
  });
}
