import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth/session";

export async function POST(request: Request) {
  const formData = await request.formData();
  const redirectToValue = formData.get("redirectTo");
  const redirectTo = typeof redirectToValue === "string" && redirectToValue.startsWith("/") ? redirectToValue : "/login";

  await clearSession();

  return NextResponse.redirect(new URL(redirectTo, request.url), 303);
}
