import {
  MatchDecision,
  MatchRoundStatus,
  MatchStatus,
  type Match,
  type Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { getOrCreateActiveQuestionnaire } from "@/lib/questionnaire";
import { calculatePairScore } from "@/lib/match/scoring";
import { arePreferencesCompatible } from "@/lib/match/rules";
import type { CandidateUser, MatchRoundResult, QuestionnaireQuestion, UserMatchView } from "@/lib/match/types";

const RECENT_MATCH_LOOKBACK_DAYS = 60;
const RESPONSE_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
const MATCH_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

type MatchDb = typeof prisma | Prisma.TransactionClient;

type ScoredPair = {
  userA: CandidateUser;
  userB: CandidateUser;
  totalScore: number;
  questionnaireScore: number;
  profileScore: number;
  tieBreakerScore: number;
  reason: string;
  icebreaker: string;
};

function getCutoffDate() {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - RECENT_MATCH_LOOKBACK_DAYS);
  return cutoff;
}

function sortPairIds(userAId: string, userBId: string) {
  return [userAId, userBId].sort();
}

function buildPairKey(userAId: string, userBId: string) {
  return sortPairIds(userAId, userBId).join(":");
}

function pseudoRandomFromIds(a: string, b: string) {
  const seed = buildPairKey(a, b);
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) % 1000;
  }
  return hash / 1000;
}

async function getEligibleCandidates(questionnaireId: string) {
  const users = await prisma.user.findMany({
    where: {
      emailVerified: true,
      status: "ACTIVE",
      deletedAt: null,
      bannedAt: null,
      questionnaireCompletedAt: { not: null },
      matchOptIn: true,
      questionnaireSubmissions: {
        some: {
          versionId: questionnaireId,
        },
      },
    },
    select: {
      id: true,
      email: true,
      nickname: true,
      gender: true,
      preferredGender: true,
      grade: true,
      college: true,
      bio: true,
      emailVerified: true,
      matchOptIn: true,
      status: true,
      questionnaireCompletedAt: true,
      deletedAt: true,
      bannedAt: true,
      lastMatchedAt: true,
      questionnaireSubmissions: {
        where: { versionId: questionnaireId },
        orderBy: { submittedAt: "desc" },
        take: 1,
        include: {
          answers: true,
        },
      },
    },
  });

  return users
    .map((user) => {
      const submission = user.questionnaireSubmissions[0];
      if (!submission) {
        return null;
      }

      if (submission.answers.length !== 12) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        gender: user.gender,
        preferredGender: user.preferredGender,
        grade: user.grade,
        college: user.college,
        bio: user.bio,
        emailVerified: user.emailVerified,
        matchOptIn: user.matchOptIn,
        status: user.status,
        questionnaireCompletedAt: user.questionnaireCompletedAt,
        deletedAt: user.deletedAt,
        bannedAt: user.bannedAt,
        lastMatchedAt: user.lastMatchedAt,
        submissionId: submission.id,
        answers: submission.answers.map((answer) => ({
          questionId: answer.questionId,
          answerValue: answer.answerValue,
        })),
      } satisfies CandidateUser;
    })
    .filter((user): user is CandidateUser => Boolean(user));
}

async function getBlockPairs() {
  const blocks = await prisma.block.findMany({
    select: {
      blockerId: true,
      blockedUserId: true,
    },
  });

  return new Set(blocks.map((block) => `${block.blockerId}:${block.blockedUserId}`));
}

async function getRecentMatchPairs() {
  const cutoff = getCutoffDate();
  const matches = await prisma.match.findMany({
    where: {
      createdAt: { gte: cutoff },
    },
    select: {
      userAId: true,
      userBId: true,
    },
  });

  return new Set(
    matches.flatMap((match) => [`${match.userAId}:${match.userBId}`, `${match.userBId}:${match.userAId}`]),
  );
}

function buildPairReason(commonPoints: string[]) {
  return commonPoints.join("；");
}

function buildPairPool(
  candidates: CandidateUser[],
  questions: QuestionnaireQuestion[],
  blockedPairs: Set<string>,
  recentPairs: Set<string>,
) {
  const scoredPairs: ScoredPair[] = [];
  let excludedCount = 0;

  for (let i = 0; i < candidates.length; i += 1) {
    for (let j = i + 1; j < candidates.length; j += 1) {
      const userA = candidates[i];
      const userB = candidates[j];
      const forwardKey = `${userA.id}:${userB.id}`;
      const reverseKey = `${userB.id}:${userA.id}`;

      if (blockedPairs.has(forwardKey) || blockedPairs.has(reverseKey)) {
        excludedCount += 1;
        continue;
      }

      if (recentPairs.has(forwardKey) || recentPairs.has(reverseKey)) {
        excludedCount += 1;
        continue;
      }

      if (!arePreferencesCompatible(userA, userB)) {
        excludedCount += 1;
        continue;
      }

      const randomSeed = pseudoRandomFromIds(userA.id, userB.id);
      const score = calculatePairScore(userA, userB, questions, randomSeed);
      if (score.questionnaireScore < 40) {
        excludedCount += 1;
        continue;
      }

      scoredPairs.push({
        userA,
        userB,
        totalScore: Number(score.totalScore.toFixed(2)),
        questionnaireScore: Number(score.questionnaireScore.toFixed(2)),
        profileScore: Number(score.profileScore.toFixed(2)),
        tieBreakerScore: Number(score.tieBreakerScore.toFixed(2)),
        reason: buildPairReason(score.commonPoints),
        icebreaker: score.icebreaker,
      });
    }
  }

  scoredPairs.sort((left, right) => {
    if (right.totalScore !== left.totalScore) {
      return right.totalScore - left.totalScore;
    }

    if (right.questionnaireScore !== left.questionnaireScore) {
      return right.questionnaireScore - left.questionnaireScore;
    }

    if (right.profileScore !== left.profileScore) {
      return right.profileScore - left.profileScore;
    }

    return right.tieBreakerScore - left.tieBreakerScore;
  });

  return { scoredPairs, excludedCount };
}

function allocatePairs(scoredPairs: ScoredPair[]) {
  const usedUserIds = new Set<string>();
  const selectedPairs: ScoredPair[] = [];

  for (const pair of scoredPairs) {
    if (usedUserIds.has(pair.userA.id) || usedUserIds.has(pair.userB.id)) {
      continue;
    }

    selectedPairs.push(pair);
    usedUserIds.add(pair.userA.id);
    usedUserIds.add(pair.userB.id);
  }

  return selectedPairs;
}

export async function refreshExpiredMatches(db: MatchDb = prisma) {
  const now = new Date();
  await db.match.updateMany({
    where: {
      status: {
        in: [MatchStatus.PENDING_RESPONSES, MatchStatus.ONE_SIDED_ACCEPTED],
      },
      respondBy: { not: null, lt: now },
    },
    data: {
      status: MatchStatus.EXPIRED,
    },
  });

  await db.match.updateMany({
    where: {
      status: {
        in: [MatchStatus.MUTUAL_ACCEPTED, MatchStatus.CONTACT_UNLOCKED],
      },
      expiresAt: { not: null, lt: now },
    },
    data: {
      status: MatchStatus.EXPIRED,
    },
  });
}

export async function triggerMatchRound(adminUserId: string, ipAddress?: string | null): Promise<MatchRoundResult> {
  await refreshExpiredMatches();
  const questionnaire = await getOrCreateActiveQuestionnaire();
  const candidates = await getEligibleCandidates(questionnaire.id);
  const blockedPairs = await getBlockPairs();
  const recentPairs = await getRecentMatchPairs();
  const questions = questionnaire.questions.map((question) => ({
    id: question.id,
    prompt: question.prompt,
    dimension: question.dimension,
    minValue: question.minValue,
    maxValue: question.maxValue,
    sortOrder: question.sortOrder,
  }));

  const { scoredPairs, excludedCount } = buildPairPool(candidates, questions, blockedPairs, recentPairs);
  const selectedPairs = allocatePairs(scoredPairs);

  const now = new Date();
  const respondBy = new Date(now.getTime() + RESPONSE_WINDOW_MS);
  const expiresAt = new Date(now.getTime() + MATCH_EXPIRY_MS);

  const result = await prisma.$transaction(async (tx) => {
    const round = await tx.matchRound.create({
      data: {
        roundName: `Round ${now.toISOString()}`,
        scheduledAt: now,
        startedAt: now,
        completedAt: now,
        status: MatchRoundStatus.COMPLETED,
      },
    });

    await writeAuditLog(
      {
        action: "match.round_created",
        userId: adminUserId,
        ipAddress,
        detail: { roundId: round.id, eligibleCount: candidates.length },
      },
      tx,
    );

    const createdMatches: Match[] = [];
    for (const pair of selectedPairs) {
      const [userAId, userBId] = sortPairIds(pair.userA.id, pair.userB.id);
      const match = await tx.match.create({
        data: {
          roundId: round.id,
          userAId,
          userBId,
          pairKey: buildPairKey(pair.userA.id, pair.userB.id),
          score: pair.totalScore,
          reason: pair.reason,
          icebreaker: pair.icebreaker,
          status: MatchStatus.PENDING_RESPONSES,
          respondBy,
          expiresAt,
        },
      });
      createdMatches.push(match);

      await tx.user.updateMany({
        where: { id: { in: [pair.userA.id, pair.userB.id] } },
        data: { lastMatchedAt: now },
      });

      await writeAuditLog(
        {
          action: "match.created",
          userId: adminUserId,
          ipAddress,
          detail: {
            matchId: match.id,
            roundId: round.id,
            userAId: pair.userA.id,
            userBId: pair.userB.id,
            score: pair.totalScore,
          },
        },
        tx,
      );
    }

    await writeAuditLog(
      {
        action: "match.round_triggered",
        userId: adminUserId,
        ipAddress,
        detail: {
          roundId: round.id,
          eligibleCount: candidates.length,
          matchedCount: createdMatches.length,
          excludedCount,
        },
      },
      tx,
    );

    return {
      round,
      createdMatches,
    };
  });

  return {
    round: result.round,
    eligibleCount: candidates.length,
    matchedCount: result.createdMatches.length,
    unmatchedCount: Math.max(0, candidates.length - result.createdMatches.length * 2),
    excludedCount,
    createdMatches: result.createdMatches,
  };
}

export async function getLatestUserMatch(userId: string): Promise<UserMatchView | null> {
  await refreshExpiredMatches();

  return prisma.match.findFirst({
    where: {
      OR: [{ userAId: userId }, { userBId: userId }],
      status: {
        in: [
          MatchStatus.PENDING_RESPONSES,
          MatchStatus.ONE_SIDED_ACCEPTED,
          MatchStatus.MUTUAL_ACCEPTED,
          MatchStatus.CONTACT_UNLOCKED,
          MatchStatus.EXPIRED,
          MatchStatus.REJECTED,
          MatchStatus.INTERRUPTED,
        ],
      },
    },
    orderBy: [{ createdAt: "desc" }],
    include: {
      userA: { select: { id: true, nickname: true, grade: true, college: true, bio: true } },
      userB: { select: { id: true, nickname: true, grade: true, college: true, bio: true } },
      contactExchange: true,
    },
  });
}

function computeStatusAfterDecision(match: Pick<Match, "userAId" | "userBId"> & {
  userADecision: MatchDecision;
  userBDecision: MatchDecision;
}) {
  if (match.userADecision === MatchDecision.DECLINED || match.userBDecision === MatchDecision.DECLINED) {
    return MatchStatus.REJECTED;
  }

  if (match.userADecision === MatchDecision.ACCEPTED && match.userBDecision === MatchDecision.ACCEPTED) {
    return MatchStatus.MUTUAL_ACCEPTED;
  }

  if (match.userADecision === MatchDecision.ACCEPTED || match.userBDecision === MatchDecision.ACCEPTED) {
    return MatchStatus.ONE_SIDED_ACCEPTED;
  }

  return MatchStatus.PENDING_RESPONSES;
}

export async function respondToMatch(
  userId: string,
  matchId: string,
  decision: "accept" | "decline",
  ipAddress?: string | null,
) {
  return prisma.$transaction(async (tx) => {
    const match = await tx.match.findUnique({
      where: { id: matchId },
      include: {
        userA: { select: { id: true, nickname: true, grade: true, college: true, bio: true } },
        userB: { select: { id: true, nickname: true, grade: true, college: true, bio: true } },
        contactExchange: true,
      },
    });

    if (!match || (match.userAId !== userId && match.userBId !== userId)) {
      throw new Error("匹配记录不存在或你无权操作");
    }

    const allowedStatuses = new Set<MatchStatus>([MatchStatus.PENDING_RESPONSES, MatchStatus.ONE_SIDED_ACCEPTED]);
    if (!allowedStatuses.has(match.status)) {
      throw new Error("该匹配当前不可继续回应");
    }

    if (match.respondBy && match.respondBy < new Date()) {
      await tx.match.updateMany({
        where: {
          id: match.id,
          status: { in: [MatchStatus.PENDING_RESPONSES, MatchStatus.ONE_SIDED_ACCEPTED] },
        },
        data: { status: MatchStatus.EXPIRED },
      });
      throw new Error("该匹配已超时，无法继续回应");
    }

    const isUserA = match.userAId === userId;
    const currentDecision = isUserA ? match.userADecision : match.userBDecision;
    if (currentDecision !== MatchDecision.PENDING) {
      throw new Error("你已经回应过这次匹配");
    }

    const nextDecision = decision === "accept" ? MatchDecision.ACCEPTED : MatchDecision.DECLINED;
    const decisionField = isUserA ? "userADecision" : "userBDecision";

    const updateResult = await tx.match.updateMany({
      where: {
        id: match.id,
        status: { in: [MatchStatus.PENDING_RESPONSES, MatchStatus.ONE_SIDED_ACCEPTED] },
        updatedAt: match.updatedAt,
        ...(isUserA ? { userADecision: MatchDecision.PENDING } : { userBDecision: MatchDecision.PENDING }),
      },
      data: {
        [decisionField]: nextDecision,
      },
    });

    if (updateResult.count !== 1) {
      const latest = await tx.match.findUnique({ where: { id: match.id } });
      if (!latest) {
        throw new Error("匹配记录不存在或已变化");
      }
      throw new Error("匹配状态已变化，请刷新后重试");
    }

    const latestMatch = await tx.match.findUnique({
      where: { id: match.id },
      include: {
        userA: { select: { id: true, nickname: true, grade: true, college: true, bio: true } },
        userB: { select: { id: true, nickname: true, grade: true, college: true, bio: true } },
        contactExchange: true,
      },
    });

    if (!latestMatch) {
      throw new Error("匹配记录不存在或已变化");
    }

    const finalStatus = computeStatusAfterDecision({
      userAId: latestMatch.userAId,
      userBId: latestMatch.userBId,
      userADecision: latestMatch.userADecision,
      userBDecision: latestMatch.userBDecision,
    });

    const statusUpdateResult = await tx.match.updateMany({
      where: {
        id: latestMatch.id,
        status: { in: [MatchStatus.PENDING_RESPONSES, MatchStatus.ONE_SIDED_ACCEPTED] },
      },
      data: {
        status: finalStatus,
        ...(finalStatus === MatchStatus.MUTUAL_ACCEPTED && !latestMatch.contactUnlockedAt
          ? { contactUnlockedAt: new Date() }
          : {}),
      },
    });

    if (statusUpdateResult.count !== 1) {
      throw new Error("匹配状态已变化，请刷新后重试");
    }

    const finalized = await tx.match.findUnique({
      where: { id: latestMatch.id },
      include: {
        userA: { select: { id: true, nickname: true, grade: true, college: true, bio: true } },
        userB: { select: { id: true, nickname: true, grade: true, college: true, bio: true } },
        contactExchange: true,
      },
    });

    if (!finalized) {
      throw new Error("匹配记录不存在或已变化");
    }

    await writeAuditLog(
      {
        action: decision === "accept" ? "match.accepted" : "match.rejected",
        userId,
        ipAddress,
        detail: { matchId: finalized.id, status: finalized.status },
      },
      tx,
    );

    return finalized;
  });
}

export async function submitMatchContact(
  userId: string,
  matchId: string,
  contactInfo: string,
  ipAddress?: string | null,
) {
  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match || (match.userAId !== userId && match.userBId !== userId)) {
    throw new Error("匹配记录不存在或你无权操作");
  }

  if (!new Set<MatchStatus>([MatchStatus.MUTUAL_ACCEPTED, MatchStatus.CONTACT_UNLOCKED]).has(match.status)) {
    throw new Error("只有双方互相确认后才能填写联系方式");
  }

  if (match.expiresAt && match.expiresAt < new Date()) {
    await prisma.match.update({
      where: { id: match.id },
      data: { status: MatchStatus.EXPIRED },
    });
    throw new Error("该匹配已过期，无法填写联系方式");
  }

  const data =
    match.userAId === userId
      ? {
          userAContactInfo: contactInfo,
          userASubmittedAt: new Date(),
        }
      : {
          userBContactInfo: contactInfo,
          userBSubmittedAt: new Date(),
        };

  await prisma.matchContactExchange.upsert({
    where: { matchId: match.id },
    update: data,
    create: {
      matchId: match.id,
      ...data,
    },
  });

  await prisma.match.update({
    where: { id: match.id },
    data: {
      status: MatchStatus.CONTACT_UNLOCKED,
      contactUnlockedAt: match.contactUnlockedAt ?? new Date(),
    },
  });

  await writeAuditLog({
    action: "match.contact_submitted",
    userId,
    ipAddress,
    detail: { matchId: match.id },
  });
}

export async function getAdminMatchDashboardData() {
  await refreshExpiredMatches();

  const [userCount, questionnaireCompletedCount, optedInCount, roundCount, latestRound, recentRounds, recentMatches] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { questionnaireCompletedAt: { not: null } } }),
      prisma.user.count({ where: { matchOptIn: true } }),
      prisma.matchRound.count(),
      prisma.matchRound.findFirst({ orderBy: { createdAt: "desc" }, include: { matches: true } }),
      prisma.matchRound.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { matches: true } }),
      prisma.match.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          userA: { select: { nickname: true } },
          userB: { select: { nickname: true } },
          contactExchange: {
            select: {
              userASubmittedAt: true,
              userBSubmittedAt: true,
            },
          },
        },
      }),
    ]);

  return {
    userCount,
    questionnaireCompletedCount,
    optedInCount,
    roundCount,
    latestRound,
    recentRounds,
    recentMatches,
  };
}
