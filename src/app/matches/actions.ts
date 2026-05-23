"use server";

import { revalidatePath } from "next/cache";
import { requireActiveUser } from "@/lib/auth/current-user";
import { getRequestIpFromHeaders } from "@/lib/request";
import { respondToMatch, submitMatchContact, getLatestUserMatch } from "@/lib/match/match-service";
import { createReport } from "@/lib/moderation/report-service";
import { blockUserFromMatch } from "@/lib/moderation/block-service";
import type { FormState } from "@/lib/form-state";

export async function acceptMatchAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActiveUser();
  const matchId = formData.get("matchId")?.toString();
  if (!matchId) {
    return { success: false, message: "缺少匹配记录" };
  }

  try {
    await respondToMatch(user.id, matchId, "accept", await getRequestIpFromHeaders());
    revalidatePath("/matches");
    return { success: true, message: "你已选择愿意继续了解。" };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "操作失败" };
  }
}

export async function declineMatchAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActiveUser();
  const matchId = formData.get("matchId")?.toString();
  if (!matchId) {
    return { success: false, message: "缺少匹配记录" };
  }

  try {
    await respondToMatch(user.id, matchId, "decline", await getRequestIpFromHeaders());
    revalidatePath("/matches");
    return { success: true, message: "你已选择暂不继续。" };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "操作失败" };
  }
}

export async function submitContactAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActiveUser();
  const matchId = formData.get("matchId")?.toString();
  const contactInfo = formData.get("contactInfo")?.toString().trim();

  if (!matchId || !contactInfo) {
    return { success: false, message: "请填写联系方式说明" };
  }

  try {
    await submitMatchContact(user.id, matchId, contactInfo, await getRequestIpFromHeaders());
    revalidatePath("/matches");
    return { success: true, message: "联系方式已保存，仅对当前匹配双方可见。" };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "操作失败" };
  }
}

export async function createReportAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActiveUser();
  const matchId = formData.get("matchId")?.toString();
  const reason = formData.get("reason")?.toString().trim();
  if (!matchId || !reason) {
    return { success: false, message: "请填写举报原因" };
  }

  const match = await getLatestUserMatch(user.id);
  if (!match || match.id !== matchId) {
    return { success: false, message: "当前没有可举报的匹配对象" };
  }

  const reportedUserId = match.userAId === user.id ? match.userBId : match.userAId;

  try {
    await createReport(user.id, reportedUserId, matchId, reason, await getRequestIpFromHeaders());
    revalidatePath("/matches");
    revalidatePath("/admin");
    return { success: true, message: "举报已提交，后台将进行审核。" };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "操作失败" };
  }
}

export async function blockUserAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireActiveUser();
  const matchId = formData.get("matchId")?.toString();
  if (!matchId) {
    return { success: false, message: "缺少匹配记录" };
  }

  const match = await getLatestUserMatch(user.id);
  if (!match || match.id !== matchId) {
    return { success: false, message: "当前没有可拉黑的匹配对象" };
  }

  const blockedUserId = match.userAId === user.id ? match.userBId : match.userAId;

  try {
    await blockUserFromMatch(user.id, blockedUserId, matchId, await getRequestIpFromHeaders());
    revalidatePath("/matches");
    revalidatePath("/admin");
    return { success: true, message: "已拉黑对方，当前匹配已中止。" };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "操作失败" };
  }
}
