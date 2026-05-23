import bcrypt from 'bcrypt';
import {
  PrismaClient,
  Role,
  UserStatus,
  Gender,
  MatchPreference,
  QuestionnaireVersionStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

type QuestionSeed = {
  key: string;
  prompt: string;
  dimension: string;
};

type UserSeed = {
  email: string;
  nickname: string;
  role: Role;
  gender: Gender;
  preferredGender: MatchPreference;
  grade: string;
  college: string;
  bio: string;
  matchOptIn: boolean;
};

const QUESTIONNAIRE: QuestionSeed[] = [
  { key: 'q1', prompt: '我更喜欢稳定、长期的关系，而不是短暂热烈的关系。', dimension: '价值观' },
  { key: 'q2', prompt: '我希望和对方保持较高频率的聊天。', dimension: '关系期待' },
  { key: 'q3', prompt: '我更看重共同价值观，而不是共同兴趣。', dimension: '价值观' },
  { key: 'q4', prompt: '遇到矛盾时，我倾向于马上沟通解决。', dimension: '沟通风格' },
  { key: 'q5', prompt: '我更喜欢安静、低压力的相处方式。', dimension: '生活方式' },
  { key: 'q6', prompt: '我可以接受对方有较强的个人空间需求。', dimension: '关系期待' },
  { key: 'q7', prompt: '我希望对方在学习或未来规划上比较上进。', dimension: '价值观' },
  { key: 'q8', prompt: '我更喜欢线下见面，而不是长期线上聊天。', dimension: '生活方式' },
  { key: 'q9', prompt: '我在关系中比较主动。', dimension: '沟通风格' },
  { key: 'q10', prompt: '我更看重真诚表达，而不是完美人设。', dimension: '价值观' },
  { key: 'q11', prompt: '我能接受慢慢了解，不急于确定关系。', dimension: '关系期待' },
  { key: 'q12', prompt: '我希望匹配结果能给出具体的共同点和破冰话题。', dimension: '沟通风格' },
];

const USERS: UserSeed[] = [
  { email: 'admin@stu.djtu.edu.cn', nickname: 'Admin', role: Role.ADMIN, gender: Gender.MALE, preferredGender: MatchPreference.EVERYONE, grade: '2024级本科', college: '软件学院', bio: '管理员账号', matchOptIn: false },
  { email: 'alice@stu.djtu.edu.cn', nickname: 'Alice', role: Role.USER, gender: Gender.FEMALE, preferredGender: MatchPreference.MEN, grade: '2024级本科', college: '软件学院', bio: '喜欢慢慢熟悉彼此', matchOptIn: true },
  { email: 'bob@stu.djtu.edu.cn', nickname: 'Bob', role: Role.USER, gender: Gender.MALE, preferredGender: MatchPreference.WOMEN, grade: '2024级本科', college: '软件学院', bio: '偏好稳定关系', matchOptIn: true },
  { email: 'carol@stu.djtu.edu.cn', nickname: 'Carol', role: Role.USER, gender: Gender.FEMALE, preferredGender: MatchPreference.MEN, grade: '2023级本科', college: '信息学院', bio: '喜欢低压力相处', matchOptIn: true },
  { email: 'dave@stu.djtu.edu.cn', nickname: 'Dave', role: Role.USER, gender: Gender.MALE, preferredGender: MatchPreference.WOMEN, grade: '2023级本科', college: '信息学院', bio: '喜欢线下见面', matchOptIn: true },
  { email: 'erin@stu.djtu.edu.cn', nickname: 'Erin', role: Role.USER, gender: Gender.FEMALE, preferredGender: MatchPreference.EVERYONE, grade: '2022级本科', college: '外国语学院', bio: '沟通偏直接', matchOptIn: false },
  { email: 'frank@stu.djtu.edu.cn', nickname: 'Frank', role: Role.USER, gender: Gender.MALE, preferredGender: MatchPreference.EVERYONE, grade: '2022级本科', college: '外国语学院', bio: '喜欢真诚表达', matchOptIn: true },
  { email: 'grace@stu.djtu.edu.cn', nickname: 'Grace', role: Role.USER, gender: Gender.FEMALE, preferredGender: MatchPreference.MEN, grade: '2024级本科', college: '软件学院', bio: '重视未来规划', matchOptIn: true },
  { email: 'henry@stu.djtu.edu.cn', nickname: 'Henry', role: Role.USER, gender: Gender.MALE, preferredGender: MatchPreference.WOMEN, grade: '2024级本科', college: '软件学院', bio: '慢热但愿意沟通', matchOptIn: true },
  { email: 'ivy@stu.djtu.edu.cn', nickname: 'Ivy', role: Role.USER, gender: Gender.FEMALE, preferredGender: MatchPreference.EVERYONE, grade: '2021级本科', college: '管理学院', bio: '喜欢安静的相处方式', matchOptIn: false },
];

function buildAnswers(index: number) {
  return QUESTIONNAIRE.map((question, questionIndex) => ({
    key: question.key,
    answerValue: ((index + questionIndex) % 5) + 1,
  }));
}

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.matchContactExchange.deleteMany();
  await prisma.report.deleteMany();
  await prisma.block.deleteMany();
  await prisma.match.deleteMany();
  await prisma.matchRound.deleteMany();
  await prisma.questionnaireAnswer.deleteMany();
  await prisma.questionnaireSubmission.deleteMany();
  await prisma.question.deleteMany();
  await prisma.questionnaireVersion.deleteMany();
  await prisma.emailVerificationCode.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Test1234', 10);

  const questionnaire = await prisma.questionnaireVersion.create({
    data: {
      title: 'DJTU DATE Core Questionnaire v1',
      description: 'Seeded questionnaire',
      status: QuestionnaireVersionStatus.ACTIVE,
      publishedAt: new Date(),
      questions: {
        create: QUESTIONNAIRE.map((question, index) => ({
          ...question,
          sortOrder: index + 1,
          minValue: 1,
          maxValue: 5,
        })),
      },
    },
    include: { questions: true },
  });

  for (const [index, userInput] of USERS.entries()) {
    const user = await prisma.user.create({
      data: {
        email: userInput.email,
        passwordHash,
        nickname: userInput.nickname,
        role: userInput.role,
        gender: userInput.gender,
        preferredGender: userInput.preferredGender,
        grade: userInput.grade,
        college: userInput.college,
        bio: userInput.bio,
        emailVerified: true,
        status: UserStatus.ACTIVE,
        questionnaireCompletedAt: userInput.role === Role.ADMIN ? null : new Date(),
        matchOptIn: userInput.matchOptIn,
        termsAcceptedAt: new Date(),
        privacyAcceptedAt: new Date(),
        sensitiveConsentAt: new Date(),
      },
    });

    if (user.role === Role.USER) {
      const submission = await prisma.questionnaireSubmission.create({
        data: {
          userId: user.id,
          versionId: questionnaire.id,
        },
      });

      const answers = buildAnswers(index);
      await prisma.questionnaireAnswer.createMany({
        data: questionnaire.questions.map((question) => {
          const answer = answers.find((item) => item.key === question.key);
          if (!answer) {
            throw new Error(`Missing answer for question ${question.key}`);
          }

          return {
            submissionId: submission.id,
            questionId: question.id,
            answerValue: answer.answerValue,
          };
        }),
      });
    }
  }

  console.log('Seed complete. Admin: admin@stu.djtu.edu.cn / Test1234');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
