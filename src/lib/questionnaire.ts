import { QuestionnaireVersionStatus, type Question, type QuestionnaireSubmission, type QuestionnaireVersion } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const defaultQuestionnaire = {
  title: "DJTU DATE Core Questionnaire v1",
  description: "Phase 2 campus matching questionnaire",
  questions: [
    { key: "q1", prompt: "我更喜欢稳定、长期的关系，而不是短暂热烈的关系。", dimension: "价值观" },
    { key: "q2", prompt: "我希望和对方保持较高频率的聊天。", dimension: "关系期待" },
    { key: "q3", prompt: "我更看重共同价值观，而不是共同兴趣。", dimension: "价值观" },
    { key: "q4", prompt: "遇到矛盾时，我倾向于马上沟通解决。", dimension: "沟通风格" },
    { key: "q5", prompt: "我更喜欢安静、低压力的相处方式。", dimension: "生活方式" },
    { key: "q6", prompt: "我可以接受对方有较强的个人空间需求。", dimension: "关系期待" },
    { key: "q7", prompt: "我希望对方在学习或未来规划上比较上进。", dimension: "价值观" },
    { key: "q8", prompt: "我更喜欢线下见面，而不是长期线上聊天。", dimension: "生活方式" },
    { key: "q9", prompt: "我在关系中比较主动。", dimension: "沟通风格" },
    { key: "q10", prompt: "我更看重真诚表达，而不是完美人设。", dimension: "价值观" },
    { key: "q11", prompt: "我能接受慢慢了解，不急于确定关系。", dimension: "关系期待" },
    { key: "q12", prompt: "我希望匹配结果能给出具体的共同点和破冰话题。", dimension: "沟通风格" },
  ],
};

export type ActiveQuestionnaire = QuestionnaireVersion & {
  questions: Question[];
};

export async function getOrCreateActiveQuestionnaire(): Promise<ActiveQuestionnaire> {
  const existing = await prisma.questionnaireVersion.findFirst({
    where: { status: QuestionnaireVersionStatus.ACTIVE },
    include: { questions: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  if (existing) {
    return existing;
  }

  return prisma.questionnaireVersion.create({
    data: {
      title: defaultQuestionnaire.title,
      description: defaultQuestionnaire.description,
      status: QuestionnaireVersionStatus.ACTIVE,
      publishedAt: new Date(),
      questions: {
        create: defaultQuestionnaire.questions.map((question, index) => ({
          ...question,
          sortOrder: index + 1,
          minValue: 1,
          maxValue: 5,
        })),
      },
    },
    include: { questions: { orderBy: { sortOrder: "asc" } } },
  });
}

export async function getUserSubmissionForVersion(userId: string, versionId: string) {
  return prisma.questionnaireSubmission.findUnique({
    where: {
      userId_versionId: {
        userId,
        versionId,
      },
    },
    include: {
      answers: true,
    },
  });
}

export function buildAnswerMap(submission: (QuestionnaireSubmission & { answers: { questionId: string; answerValue: number }[] }) | null) {
  return new Map(submission?.answers.map((answer) => [answer.questionId, answer.answerValue]) ?? []);
}
