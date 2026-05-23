"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { requireActiveUser } from "@/lib/auth/current-user";
import { clearSession } from "@/lib/auth/session";
import { getRequestIpFromHeaders } from "@/lib/request";
import { softDeleteUser } from "@/lib/moderation/user-moderation-service";
import type { FormState } from "@/lib/form-state";

export async function updateMatchOptInAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActiveUser();
  const desiredValue = formData.get("matchOptIn") === "true";

  if (desiredValue && (!user.emailVerified || !user.questionnaireCompletedAt)) {
    return {
      success: false,
      message: "请先完成邮箱验证和问卷，之后才能进入匹配池。",
    };
  }

  const ipAddress = await getRequestIpFromHeaders();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      matchOptIn: desiredValue,
    },
  });

  await writeAuditLog({
    action: "match.opt_in_toggled",
    userId: user.id,
    ipAddress,
    detail: { matchOptIn: desiredValue },
  });

  revalidatePath("/dashboard");

  return {
    success: true,
    message: desiredValue ? "你已进入匹配池。" : "你已暂停进入匹配池。",
  };
}

export async function deleteAccountAction(): Promise<FormState> {
  const user = await requireActiveUser();
  const ipAddress = await getRequestIpFromHeaders();

  await softDeleteUser(user.id, ipAddress);
  await clearSession();
  revalidatePath("/dashboard");
  revalidatePath("/matches");

  return {
    success: true,
    message: "账号已注销。",
  };
}
