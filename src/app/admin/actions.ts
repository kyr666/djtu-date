"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth/guards";
import { getRequestIpFromHeaders } from "@/lib/request";
import { triggerMatchRound } from "@/lib/match/match-service";
import { banUser, unbanUser } from "@/lib/moderation/user-moderation-service";
import { resolveReport } from "@/lib/moderation/report-service";
import type { FormState } from "@/lib/form-state";

export async function triggerMatchRoundAction(): Promise<FormState> {
  const admin = await requireAdminSession();
  const ipAddress = await getRequestIpFromHeaders();
  const result = await triggerMatchRound(admin.id, ipAddress);

  revalidatePath("/admin");
  revalidatePath("/matches");

  return {
    success: true,
    message: `本轮匹配完成：候选 ${result.eligibleCount} 人，生成 ${result.matchedCount} 组，等待 ${result.unmatchedCount} 人。`,
  };
}

export async function resolveReportAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdminSession();
  const reportId = formData.get("reportId")?.toString();
  const action = formData.get("action")?.toString() as "dismiss" | "review" | "ban" | "clear" | undefined;
  const note = formData.get("note")?.toString() ?? "";
  if (!reportId || !action) {
    return { success: false, message: "缺少举报处理参数" };
  }

  try {
    await resolveReport(admin.id, reportId, action, note, await getRequestIpFromHeaders());
    revalidatePath("/admin");
    revalidatePath("/matches");
    return { success: true, message: "举报处理结果已保存。" };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "操作失败" };
  }
}

export async function banUserAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdminSession();
  const userId = formData.get("userId")?.toString();
  if (!userId) {
    return { success: false, message: "缺少用户 ID" };
  }

  await banUser(admin.id, userId, await getRequestIpFromHeaders());
  revalidatePath("/admin");
  revalidatePath("/matches");
  revalidatePath("/dashboard");
  return { success: true, message: "用户已封禁。" };
}

export async function unbanUserAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdminSession();
  const userId = formData.get("userId")?.toString();
  if (!userId) {
    return { success: false, message: "缺少用户 ID" };
  }

  await unbanUser(admin.id, userId, await getRequestIpFromHeaders());
  revalidatePath("/admin");
  revalidatePath("/matches");
  revalidatePath("/dashboard");
  return { success: true, message: "用户已解除封禁。" };
}
