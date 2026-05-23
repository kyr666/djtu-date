import { MatchPreference } from "@prisma/client";
import type { CandidateUser, PairScore, QuestionnaireQuestion } from "@/lib/match/types";

const icebreakerTemplates = [
  "可以聊聊你们理想中的校园周末怎么过。",
  "可以聊聊最近让你觉得放松的一件小事。",
  "可以聊聊你们更喜欢怎样的相处节奏。",
];

export function arePreferencesCompatible(userA: CandidateUser, userB: CandidateUser) {
  return matchesPreference(userA.preferredGender, userB) && matchesPreference(userB.preferredGender, userA);
}

function matchesPreference(preference: MatchPreference, candidate: CandidateUser) {
  if (preference === MatchPreference.EVERYONE) {
    return true;
  }

  if (preference === MatchPreference.MEN) {
    return candidate.gender === "MALE";
  }

  if (preference === MatchPreference.WOMEN) {
    return candidate.gender === "FEMALE";
  }

  return false;
}

export function buildCommonPoints(
  userA: CandidateUser,
  userB: CandidateUser,
  questions: QuestionnaireQuestion[],
): string[] {
  const answerMapA = new Map(userA.answers.map((answer) => [answer.questionId, answer.answerValue]));
  const answerMapB = new Map(userB.answers.map((answer) => [answer.questionId, answer.answerValue]));
  const commonPoints: string[] = [];

  if (userA.grade && userB.grade && userA.grade === userB.grade) {
    commonPoints.push(`你们都来自 ${userA.grade}`);
  }

  if (userA.college && userB.college && userA.college === userB.college) {
    commonPoints.push(`你们都来自 ${userA.college}`);
  }

  for (const question of questions) {
    const a = answerMapA.get(question.id);
    const b = answerMapB.get(question.id);
    if (a == null || b == null) {
      continue;
    }

    if (Math.abs(a - b) <= 1 && a >= 4 && b >= 4) {
      commonPoints.push(`你们在“${question.prompt}”上都给出了较高认同`);
    }

    if (commonPoints.length >= 3) {
      break;
    }
  }

  if (commonPoints.length === 0) {
    commonPoints.push("你们的整体问卷节奏比较接近，适合先从轻松聊天开始。\n");
  }

  return commonPoints.map((item) => item.replace(/\n/g, ""));
}

export function buildIcebreaker(commonPoints: string[], score: PairScore) {
  if (commonPoints.some((point) => point.includes("周末") || point.includes("相处"))) {
    return icebreakerTemplates[0];
  }

  if (score.questionnaireScore >= 60) {
    return icebreakerTemplates[2];
  }

  return icebreakerTemplates[1];
}
