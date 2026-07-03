import { prisma } from "@/lib/db";
import { hashPassword, validatePassword } from "@/lib/platform-auth/password";
import { generateOpaqueToken, hashToken } from "@/lib/platform-auth/token";

const RESET_MS = 60 * 60 * 1000;

export async function createPasswordResetToken(email: string): Promise<string | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  const user = await prisma.user.findFirst({
    where: {
      email: normalized,
      useYn: "Y",
      statusCode: "ACTIVE",
    },
  });

  if (!user) return null;

  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const expireAt = new Date(Date.now() + RESET_MS);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expireAt,
    },
  });

  return rawToken;
}

export async function resetPasswordWithToken(
  rawToken: string,
  newPassword: string,
): Promise<"ok" | "invalid" | "weak_password"> {
  const weak = validatePassword(newPassword);
  if (weak) return "weak_password";

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const row = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedYn: "N",
      expireAt: { gt: now },
      user: { useYn: "Y", statusCode: "ACTIVE" },
    },
    include: { user: true },
  });

  if (!row) return "invalid";

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: row.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: row.id },
      data: { usedYn: "Y" },
    }),
    prisma.userSession.updateMany({
      where: { userId: row.userId, revokeYn: "N" },
      data: { revokeYn: "Y" },
    }),
  ]);

  return "ok";
}
