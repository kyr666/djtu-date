"use server";

import bcrypt from "bcrypt";
import { UserStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { createSession } from "@/lib/auth/session";
import { loginSchema, flattenZodFieldErrors } from "@/lib/auth/validation";
import { writeAuditLog } from "@/lib/audit";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";
import { getRequestIpFromHeaders, sanitizeInternalRedirect } from "@/lib/request";

export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next")?.toString(),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "请先修正登录信息",
      errors: flattenZodFieldErrors(parsed.error),
    };
  }

  const { email, password, next } = parsed.data;
  const ipAddress = await getRequestIpFromHeaders();
  const redirectTo = sanitizeInternalRedirect(next, "/dashboard");

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return {
      success: false,
      message: "邮箱或密码错误",
    };
  }

  if (user.status === UserStatus.BANNED || user.status === UserStatus.DELETED || user.bannedAt || user.deletedAt) {
    return {
      success: false,
      message: "该账号当前不可登录",
    };
  }

  const passwordMatched = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatched) {
    return {
      success: false,
      message: "邮箱或密码错误",
    };
  }

  await createSession({
    userId: user.id,
    role: user.role,
    nickname: user.nickname,
  });

  await writeAuditLog({
    action: "auth.logged_in",
    userId: user.id,
    ipAddress,
    detail: { email: user.email },
  });

  redirect(redirectTo);
}
