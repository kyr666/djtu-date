import { MatchStatus } from "@prisma/client";
import type { Prisma, PrismaClient } from "@prisma/client";
import { writeAuditLog } from "@/lib/audit";

type ModerationDb = PrismaClient | Prisma.TransactionClient;

export async function interruptActiveMatchesForUser(
  db: ModerationDb,
  userId: string,
  reason: string,
  actorUserId?: string | null,
  ipAddress?: string | null,
) {
  const activeMatches = await db.match.findMany({
    where: {
      OR: [{ userAId: userId }, { userBId: userId }],
      status: {
        in: [
          MatchStatus.PENDING_RESPONSES,
          MatchStatus.ONE_SIDED_ACCEPTED,
          MatchStatus.MUTUAL_ACCEPTED,
          MatchStatus.CONTACT_UNLOCKED,
        ],
      },
    },
    select: { id: true },
  });

  if (activeMatches.length === 0) {
    return;
  }

  await db.match.updateMany({
    where: { id: { in: activeMatches.map((match) => match.id) } },
    data: { status: MatchStatus.INTERRUPTED },
  });

  for (const match of activeMatches) {
    await writeAuditLog(
      {
        action: "match.interrupted",
        userId: actorUserId ?? undefined,
        ipAddress,
        detail: { matchId: match.id, targetUserId: userId, reason },
      },
      db,
    );
  }
}
