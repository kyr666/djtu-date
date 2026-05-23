import { headers } from "next/headers";

function pickClientIp(forwarded: string | null) {
  return forwarded?.split(",")[0]?.trim() || null;
}

export async function getRequestIpFromHeaders() {
  const headersList = await headers();
  return (
    pickClientIp(headersList.get("x-forwarded-for")) ??
    headersList.get("x-real-ip") ??
    "127.0.0.1"
  );
}

export function getRequestIp(request: Request) {
  return pickClientIp(request.headers.get("x-forwarded-for")) ?? request.headers.get("x-real-ip") ?? "127.0.0.1";
}

export function sanitizeInternalRedirect(value: FormDataEntryValue | string | null | undefined, fallback = "/dashboard") {
  const raw = typeof value === "string" ? value : value?.toString();

  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return fallback;
  }

  return raw;
}
