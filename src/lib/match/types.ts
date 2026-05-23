import type { Match, MatchContactExchange, MatchRound, QuestionnaireAnswer, Question, User } from "@prisma/client";

export type CandidateUser = Pick<
  User,
  | "id"
  | "email"
  | "nickname"
  | "gender"
  | "preferredGender"
  | "grade"
  | "college"
  | "bio"
  | "emailVerified"
  | "matchOptIn"
  | "status"
  | "questionnaireCompletedAt"
  | "deletedAt"
  | "bannedAt"
  | "lastMatchedAt"
> & {
  submissionId: string;
  answers: Array<Pick<QuestionnaireAnswer, "questionId" | "answerValue">>;
};

export type QuestionnaireQuestion = Pick<Question, "id" | "prompt" | "dimension" | "minValue" | "maxValue" | "sortOrder">;

export type PairScore = {
  totalScore: number;
  questionnaireScore: number;
  profileScore: number;
  tieBreakerScore: number;
  commonPoints: string[];
  icebreaker: string;
};

export type MatchRoundResult = {
  round: MatchRound;
  eligibleCount: number;
  matchedCount: number;
  unmatchedCount: number;
  excludedCount: number;
  createdMatches: Match[];
};

export type UserMatchView = Match & {
  userA: Pick<User, "id" | "nickname" | "grade" | "college" | "bio">;
  userB: Pick<User, "id" | "nickname" | "grade" | "college" | "bio">;
  contactExchange: MatchContactExchange | null;
};
