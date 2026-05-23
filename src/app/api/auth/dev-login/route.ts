import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth/session";
import { isDevelopmentAuthEnabled } from "@/lib/env";

export async function POST(request: Request) {
  if (!isDevelopmentAuthEnabled()) {
    return NextResponse.json({ error: "Development auth is disabled." }, { status: 403 });
  }

  const formData = await request.formData();
  const role = formData.get("role");
  const redirectToValue = formData.get("redirectTo");
  const redirectTo = typeof redirectToValue === "string" && redirectToValue.startsWith("/") ? redirectToValue : "/dashboard";

  const normalizedRole = role === "ADMIN" ? "ADMIN" : "USER";

  await createSession({
    userId: normalizedRole === "ADMIN" ? "phase1-admin" : "phase1-user",
    role: normalizedRole,
    nickname: normalizedRole === "ADMIN" ? "DJTU DATE Admin" : "DJTU DATE User",
  });

  return NextResponse.redirect(new URL(redirectTo, request.url), 303);
}
