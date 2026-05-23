"use server";

import bcrypt from "bcrypt";
import { Prisma, UserStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { registerSchema, flattenZodFieldErrors } from "@/lib/auth/validation";
import { getRequestIpFromHeaders } from "@/lib/request";
import type { FormState } from "@/lib/form-state";

export async function registerAction(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    nickname: formData.get("nickname"),
    gender: formData.get("gender"),
    preferredGender: formData.get("preferredGender"),
    grade: formData.get("grade"),
    college: formData.get("college"),
    bio: formData.get("bio"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "请先修正表单中的问题",
      errors: flattenZodFieldErrors(parsed.error),
    };
  }

  const ipAddress = await getRequestIpFromHeaders();
  const data = parsed.data;

  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
    select: { id: true },
  });

  if (existingUser) {
    return {
      success: false,
      errors: {
        email: ["该邮箱已注册"],
      },
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const passwordHash = await bcrypt.hash(data.password, 10);
      const now = new Date();

      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          nickname: data.nickname,
          gender: data.gender,
          preferredGender: data.preferredGender,
          grade: data.grade,
          college: data.college,
          bio: data.bio,
          emailVerified: true,
          status: UserStatus.ACTIVE,
          termsAcceptedAt: now,
          privacyAcceptedAt: now,
          sensitiveConsentAt: now,
        },
      });

      await writeAuditLog(
        {
          action: "auth.verification_code_verified",
          userId: user.id,
          ipAddress,
          detail: { email: data.email },
        },
        tx,
      );

      await writeAuditLog(
        {
          action: "auth.registered",
          userId: user.id,
          ipAddress,
          detail: {
            email: data.email,
            grade: data.grade,
            college: data.college,
          },
        },
        tx,
      );
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        success: false,
        errors: {
          email: ["该邮箱已注册"],
        },
      };
    }

    if (error instanceof Error) {
      return {
        success: false,
        message: error.message,
      };
    }

    return {
      success: false,
      message: "注册失败，请稍后重试",
    };
  }

  redirect("/login?registered=1");
}
