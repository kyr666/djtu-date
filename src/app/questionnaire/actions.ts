"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireActiveUser } from "@/lib/auth/current-user";
import { getRequestIpFromHeaders } from "@/lib/request";
import { getOrCreateActiveQuestionnaire } from "@/lib/questionnaire";
import { writeAuditLog } from "@/lib/audit";
import type { FormState } from "@/lib/form-state";

function extractQuestionAnswers(formData: FormData) {
  return Object.fromEntries(
    Array.from(formData.entries())
      .filter(([key]) => key.startsWith("question:"))
      .map(([key, value]) => [key.replace("question:", ""), Number(value)]),
  ) as Record<string, number>;
}

export async function submitQuestionnaireAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActiveUser();
  const ipAddress = await getRequestIpFromHeaders();
  const questionnaire = await getOrCreateActiveQuestionnaire();
  const answersByQuestionId = extractQuestionAnswers(formData);

  const errors: Record<string, string[]> = {};

  for (const question of questionnaire.questions) {
    const value = answersByQuestionId[question.id];
    if (!Number.isInteger(value) || value < question.minValue || value > question.maxValue) {
      errors[question.id] = [`请为题目选择 ${question.minValue} 到 ${question.maxValue} 分`];
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: "请完整填写所有问卷题目",
      errors,
    };
  }

  await prisma.$transaction(async (tx) => {
    const submission = await tx.questionnaireSubmission.upsert({
      where: {
        userId_versionId: {
          userId: user.id,
          versionId: questionnaire.id,
        },
      },
      update: {
        submittedAt: new Date(),
      },
      create: {
        userId: user.id,
        versionId: questionnaire.id,
      },
    });

    await tx.questionnaireAnswer.deleteMany({
      where: { submissionId: submission.id },
    });

    await tx.questionnaireAnswer.createMany({
      data: questionnaire.questions.map((question) => ({
        submissionId: submission.id,
        questionId: question.id,
        answerValue: answersByQuestionId[question.id],
      })),
    });

    await tx.user.update({
      where: { id: user.id },
      data: {
        questionnaireCompletedAt: new Date(),
      },
    });

    await writeAuditLog(
      {
        action: "questionnaire.submitted",
        userId: user.id,
        ipAddress,
        detail: {
          versionId: questionnaire.id,
          questionCount: questionnaire.questions.length,
        },
      },
      tx,
    );
  });

  revalidatePath("/questionnaire");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: "问卷已提交，你现在可以回到大厅开启进入匹配池。",
  };
}
