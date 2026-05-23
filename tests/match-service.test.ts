import { describe, expect, it } from 'vitest';
import { calculatePairScore } from '../src/lib/match/scoring';

type TestQuestion = {
  id: string;
  prompt: string;
  dimension: string;
  minValue: number;
  maxValue: number;
  sortOrder: number;
};

type TestCandidate = {
  id: string;
  email: string;
  nickname: string;
  gender: string;
  preferredGender: string;
  grade: string;
  college: string;
  bio: string;
  emailVerified: boolean;
  matchOptIn: boolean;
  status: string;
  questionnaireCompletedAt: Date;
  deletedAt: null;
  bannedAt: null;
  lastMatchedAt: null;
  submissionId: string;
  answers: Array<{ questionId: string; answerValue: number }>;
};

describe('match scoring', () => {
  it('keeps questionnaire and profile score as the main score', () => {
    const questions: TestQuestion[] = [
      { id: 'q1', prompt: 'q1', dimension: 'd', minValue: 1, maxValue: 5, sortOrder: 1 },
      { id: 'q2', prompt: 'q2', dimension: 'd', minValue: 1, maxValue: 5, sortOrder: 2 },
    ];

    const userA: TestCandidate = {
      id: 'a', email: 'a@x.com', nickname: 'A', gender: 'MALE', preferredGender: 'EVERYONE', grade: '2024', college: '软件学院', bio: 'a', emailVerified: true, matchOptIn: true, status: 'ACTIVE', questionnaireCompletedAt: new Date(), deletedAt: null, bannedAt: null, lastMatchedAt: null, submissionId: 'sa', answers: [{ questionId: 'q1', answerValue: 5 }, { questionId: 'q2', answerValue: 5 }],
    };

    const userB: TestCandidate = {
      id: 'b', email: 'b@x.com', nickname: 'B', gender: 'FEMALE', preferredGender: 'EVERYONE', grade: '2024', college: '软件学院', bio: 'b', emailVerified: true, matchOptIn: true, status: 'ACTIVE', questionnaireCompletedAt: new Date(), deletedAt: null, bannedAt: null, lastMatchedAt: null, submissionId: 'sb', answers: [{ questionId: 'q1', answerValue: 5 }, { questionId: 'q2', answerValue: 4 }],
    };

    const score = calculatePairScore(userA as never, userB as never, questions as never, 0.5);
    expect(score.questionnaireScore).toBeGreaterThan(0);
    expect(score.profileScore).toBeGreaterThan(0);
    expect(score.totalScore).toBe(score.questionnaireScore + score.profileScore);
  });
});
