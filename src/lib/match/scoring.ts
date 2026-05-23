import type { CandidateUser, PairScore, QuestionnaireQuestion } from "@/lib/match/types";
import { buildCommonPoints, buildIcebreaker } from "@/lib/match/rules";

const MAX_QUESTIONNAIRE_SCORE = 70;
const MAX_PROFILE_SCORE = 20;
const MAX_TIEBREAKER_SCORE = 10;

export function calculatePairScore(
  userA: CandidateUser,
  userB: CandidateUser,
  questions: QuestionnaireQuestion[],
  randomSeed: number,
): PairScore {
  const answerMapA = new Map(userA.answers.map((answer) => [answer.questionId, answer.answerValue]));
  const answerMapB = new Map(userB.answers.map((answer) => [answer.questionId, answer.answerValue]));

  const maxDistance = questions.reduce((sum, question) => sum + (question.maxValue - question.minValue), 0);
  let actualDistance = 0;

  for (const question of questions) {
    const a = answerMapA.get(question.id) ?? question.minValue;
    const b = answerMapB.get(question.id) ?? question.minValue;
    actualDistance += Math.abs(a - b);
  }

  const questionnaireScore = maxDistance === 0 ? MAX_QUESTIONNAIRE_SCORE : ((maxDistance - actualDistance) / maxDistance) * MAX_QUESTIONNAIRE_SCORE;

  let profileScore = 0;
  if (userA.grade && userB.grade && userA.grade === userB.grade) {
    profileScore += 10;
  }
  if (userA.college && userB.college && userA.college === userB.college) {
    profileScore += 6;
  }
  if (userA.college && userB.college && userA.college !== userB.college) {
    profileScore += 4;
  }
  profileScore = Math.min(MAX_PROFILE_SCORE, profileScore);

  // Randomness is only used as a light tie-breaker after candidates already pass the questionnaire quality threshold.
  const tieBreakerScore = randomSeed * MAX_TIEBREAKER_SCORE;
  const totalScore = questionnaireScore + profileScore;
  const commonPoints = buildCommonPoints(userA, userB, questions);

  return {
    totalScore,
    questionnaireScore,
    profileScore,
    tieBreakerScore,
    commonPoints,
    icebreaker: buildIcebreaker(commonPoints, {
      totalScore,
      questionnaireScore,
      profileScore,
      tieBreakerScore,
      commonPoints,
      icebreaker: "",
    }),
  };
}
