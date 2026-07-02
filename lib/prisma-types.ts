import type { prisma } from "./db";

/** Prisma interactive transaction client */
export type DbTx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
