import { UserStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { interruptActiveMatchesForUser } from "@/lib/moderation/match-interrupt";

export async function banUser(adminUserId: string, targetUserId: string, ipAddress?: string | null) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: targetUserId },
      data: {
        status: UserStatus.BANNED,
        bannedAt: new Date(),
        matchOptIn: false,
      },
    });

    await interruptActiveMatchesForUser(tx, targetUserId, "banned", adminUserId, ipAddress);

    await writeAuditLog(
      {
        action: "user.banned",
        userId: adminUserId,
        ipAddress,
        detail: { targetUserId },
      },
      tx,
    );

    return user;
  });
}

export async function unbanUser(adminUserId: string, targetUserId: string, ipAddress?: string | null) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: targetUserId },
      data: {
        status: UserStatus.ACTIVE,
        bannedAt: null,
      },
    });

    await writeAuditLog(
      {
        action: "user.unbanned",
        userId: adminUserId,
        ipAddress,
        detail: { targetUserId },
      },
      tx,
    );

    return user;
  });
}

export async function softDeleteUser(userId: string, ipAddress?: string | null) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        status: UserStatus.DELETED,
        deletedAt: new Date(),
        matchOptIn: false,
      },
    });

    await interruptActiveMatchesForUser(tx, userId, "deleted", userId, ipAddress);

    await writeAuditLog(
      {
        action: "user.deleted",
        userId,
        ipAddress,
        detail: { targetUserId: userId },
      },
      tx,
    );

    return user;
  });
}
