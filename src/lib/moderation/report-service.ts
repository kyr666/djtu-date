import { ReportStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { interruptActiveMatchesForUser } from "@/lib/moderation/match-interrupt";

export async function createReport(
  reporterId: string,
  reportedUserId: string,
  matchId: string,
  reason: string,
  ipAddress?: string | null,
) {
  return prisma.$transaction(async (tx) => {
    const report = await tx.report.create({
      data: {
        reporterId,
        reportedUserId,
        matchId,
        reason,
        status: ReportStatus.OPEN,
      },
    });

    await tx.match.updateMany({
      where: { id: matchId, status: { not: "EXPIRED" } },
      data: { status: "INTERRUPTED" },
    });

    await writeAuditLog(
      {
        action: "report.created",
        userId: reporterId,
        ipAddress,
        detail: { reportId: report.id, matchId, reportedUserId },
      },
      tx,
    );

    await writeAuditLog(
      {
        action: "match.interrupted",
        userId: reporterId,
        ipAddress,
        detail: { matchId, reportedUserId, reason: "reported" },
      },
      tx,
    );

    return report;
  });
}

export async function resolveReport(
  adminUserId: string,
  reportId: string,
  action: "dismiss" | "review" | "ban" | "clear",
  note: string,
  ipAddress?: string | null,
) {
  return prisma.$transaction(async (tx) => {
    const report = await tx.report.findUnique({ where: { id: reportId } });
    if (!report) {
      throw new Error("举报记录不存在");
    }

    let nextStatus = report.status;
    if (action === "dismiss") {
      nextStatus = ReportStatus.DISMISSED;
    } else if (action === "review") {
      nextStatus = ReportStatus.REVIEWING;
    } else {
      nextStatus = ReportStatus.RESOLVED;
    }

    const updated = await tx.report.update({
      where: { id: reportId },
      data: {
        status: nextStatus,
        resolutionNote: note || null,
      },
    });

    await writeAuditLog(
      {
        action: "report.resolved",
        userId: adminUserId,
        ipAddress,
        detail: { reportId, action, status: nextStatus },
      },
      tx,
    );

    if (action === "ban") {
      await tx.user.update({
        where: { id: report.reportedUserId },
        data: {
          status: "BANNED",
          bannedAt: new Date(),
          matchOptIn: false,
        },
      });

      await interruptActiveMatchesForUser(tx, report.reportedUserId, "banned_from_report", adminUserId, ipAddress);

      await writeAuditLog(
        {
          action: "user.banned",
          userId: adminUserId,
          ipAddress,
          detail: { targetUserId: report.reportedUserId, source: "report", reportId },
        },
        tx,
      );
    }

    if (action === "clear") {
      await tx.user.update({
        where: { id: report.reportedUserId },
        data: {
          status: "ACTIVE",
          bannedAt: null,
        },
      });

      await writeAuditLog(
        {
          action: "user.unbanned",
          userId: adminUserId,
          ipAddress,
          detail: { targetUserId: report.reportedUserId, source: "report", reportId },
        },
        tx,
      );
    }

    return updated;
  });
}
