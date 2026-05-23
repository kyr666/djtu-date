import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";

export async function blockUserFromMatch(
  blockerId: string,
  blockedUserId: string,
  matchId: string,
  ipAddress?: string | null,
) {
  return prisma.$transaction(async (tx) => {
    await tx.block.upsert({
      where: {
        blockerId_blockedUserId: {
          blockerId,
          blockedUserId,
        },
      },
      update: {},
      create: {
        blockerId,
        blockedUserId,
      },
    });

    await tx.match.updateMany({
      where: { id: matchId },
      data: { status: "INTERRUPTED" },
    });

    await writeAuditLog(
      {
        action: "user.blocked",
        userId: blockerId,
        ipAddress,
        detail: { blockedUserId, matchId },
      },
      tx,
    );

    await writeAuditLog(
      {
        action: "match.interrupted",
        userId: blockerId,
        ipAddress,
        detail: { matchId, blockedUserId, reason: "blocked" },
      },
      tx,
    );
  });
}
