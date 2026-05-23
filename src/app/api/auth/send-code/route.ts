import { NextResponse } from "next/server";
import { verificationEmailSchema } from "@/lib/auth/validation";
import { issueRegistrationVerificationCode } from "@/lib/verification";
import { getRequestIp } from "@/lib/request";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ message: "公开版不启用验证码流程" }, { status: 410 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "请求格式错误" }, { status: 400 });
  }

  const parsed = verificationEmailSchema.safeParse(body);
  if (!parsed.success) {
    const firstMessage = parsed.error.flatten().fieldErrors.email?.[0] ?? "邮箱格式不正确";
    return NextResponse.json({ message: firstMessage }, { status: 400 });
  }

  const ipAddress = getRequestIp(request);
  const result = await issueRegistrationVerificationCode(parsed.data.email, ipAddress);

  return NextResponse.json({ message: result.message }, { status: result.status });
}
