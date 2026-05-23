import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { consumeRateLimit } from "@/lib/rate-limit";

const VERIFICATION_TTL_MS = 5 * 60 * 1000;
const EMAIL_COOLDOWN_MS = 60 * 1000;
const IP_SEND_LIMIT = 5;
const IP_SEND_WINDOW_MS = 10 * 60 * 1000;

type VerificationDb = typeof prisma | Prisma.TransactionClient;

export function generateVerificationCode() {
  return `${Math.floor(100000 + Math.random() * 900000)}`;
}

export async function issueRegistrationVerificationCode(email: string, ipAddress: string) {
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    return { ok: false as const, status: 409, message: "该邮箱已注册" };
  }

  const ipResult = consumeRateLimit(`verification:${ipAddress}`, IP_SEND_LIMIT, IP_SEND_WINDOW_MS);
  if (!ipResult.allowed) {
    return {
      ok: false as const,
      status: 429,
      message: `请求过于频繁，请 ${Math.ceil(ipResult.retryAfterMs / 1000)} 秒后再试`,
    };
  }

  const latestCode = await prisma.emailVerificationCode.findFirst({
    where: { email },
    orderBy: { createdAt: "desc" },
  });

  if (latestCode) {
    const retryAfterMs = EMAIL_COOLDOWN_MS - (Date.now() - latestCode.createdAt.getTime());
    if (retryAfterMs > 0) {
      return {
        ok: false as const,
        status: 429,
        message: `验证码发送过于频繁，请 ${Math.ceil(retryAfterMs / 1000)} 秒后重试`,
      };
    }
  }

  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

  await prisma.emailVerificationCode.create({
    data: {
      email,
      code,
      expiresAt,
    },
  });

  await writeAuditLog({
    action: "auth.verification_code_sent",
    ipAddress,
    detail: { email, expiresAt: expiresAt.toISOString() },
  });

  console.info(`[DJTU DATE] verification code for ${email}: ${code}`);

  return {
    ok: true as const,
    status: 200,
    message: "验证码已发送，请查看服务器控制台输出",
  };
}

export async function consumeRegistrationVerificationCode(
  email: string,
  code: string,
  db: VerificationDb = prisma,
) {
  const record = await db.emailVerificationCode.findFirst({
    where: {
      email,
      code,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    return { ok: false as const, message: "验证码无效或已过期" };
  }

  const consumedAt = new Date();
  const updated = await db.emailVerificationCode.updateMany({
    where: {
      id: record.id,
      usedAt: null,
    },
    data: {
      usedAt: consumedAt,
    },
  });

  if (updated.count !== 1) {
    return { ok: false as const, message: "验证码已被使用，请重新获取" };
  }

  return {
    ok: true as const,
    record,
    consumedAt,
  };
}
