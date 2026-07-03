import { prisma } from "@/lib/db";
import { generateOpaqueToken, hashToken } from "@/lib/platform-auth/token";

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionContext = {
  ip?: string;
  userAgent?: string;
};

export async function createUserSession(
  userId: bigint,
  ctx: SessionContext = {},
): Promise<string> {
  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const expireAt = new Date(Date.now() + SESSION_MS);

  await prisma.userSession.create({
    data: {
      userId,
      sessionTokenHash: tokenHash,
      ipAddress: ctx.ip ?? null,
      userAgent: ctx.userAgent?.slice(0, 500) ?? null,
      expireAt,
    },
  });

  return rawToken;
}

export async function revokeSessionByToken(rawToken: string): Promise<void> {
  const tokenHash = hashToken(rawToken);
  await prisma.userSession.updateMany({
    where: { sessionTokenHash: tokenHash, revokeYn: "N" },
    data: { revokeYn: "Y" },
  });
}

export async function findValidSession(rawToken: string) {
  const tokenHash = hashToken(rawToken);
  const now = new Date();

  return prisma.userSession.findFirst({
    where: {
      sessionTokenHash: tokenHash,
      revokeYn: "N",
      expireAt: { gt: now },
      user: {
        useYn: "Y",
        statusCode: "ACTIVE",
      },
    },
    include: {
      user: true,
    },
  });
}

export function sessionMaxAgeSec(): number {
  return Math.floor(SESSION_MS / 1000);
}
