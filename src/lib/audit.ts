import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type AuditDb = PrismaClient | Prisma.TransactionClient;

interface AuditLogInput {
  action: string;
  userId?: string | null;
  ipAddress?: string | null;
  detail?: Prisma.InputJsonValue;
}

export async function writeAuditLog(input: AuditLogInput, db: AuditDb = prisma) {
  await db.auditLog.create({
    data: {
      action: input.action,
      userId: input.userId ?? undefined,
      ipAddress: input.ipAddress ?? undefined,
      detail: input.detail,
    },
  });
}
