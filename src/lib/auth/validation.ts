import { Gender, MatchPreference } from "@prisma/client";
import { z } from "zod";
import { isAllowedEmailDomain } from "@/lib/env";

const passwordSchema = z
  .string()
  .min(8, "密码至少需要 8 位")
  .regex(/[A-Za-z]/, "密码需要至少包含一个字母")
  .regex(/[0-9]/, "密码需要至少包含一个数字");

const campusEmailSchema = z
  .email("请输入有效的校园邮箱")
  .transform((value) => value.trim().toLowerCase())
  .refine((value) => isAllowedEmailDomain(value), "该邮箱域名不在允许范围内");

export const registerSchema = z
  .object({
    email: campusEmailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    nickname: z.string().trim().min(2, "昵称至少 2 个字符").max(30, "昵称不能超过 30 个字符"),
    gender: z.nativeEnum(Gender, { error: "请选择性别" }),
    preferredGender: z.nativeEnum(MatchPreference, { error: "请选择希望匹配的对象" }),
    grade: z.string().trim().min(1, "请输入年级").max(30, "年级不能超过 30 个字符"),
    college: z.string().trim().min(1, "请输入学院").max(100, "学院不能超过 100 个字符"),
    bio: z.string().trim().min(1, "请输入一句话简介").max(120, "简介不能超过 120 个字符"),
  })
  .superRefine((value, ctx) => {
    if (value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "两次输入的密码不一致",
      });
    }
  });

export const loginSchema = z.object({
  email: z.email("请输入有效的邮箱").transform((value) => value.trim().toLowerCase()),
  password: z.string().min(1, "请输入密码"),
  next: z.string().optional(),
});

export const verificationEmailSchema = z.object({
  email: campusEmailSchema,
});

export function flattenZodFieldErrors(error: z.ZodError) {
  return error.flatten().fieldErrors as Record<string, string[]>;
}
