import { APP_NAME } from "@/lib/site";

function splitCsv(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function getAllowedEmailDomains() {
  return splitCsv(process.env.ALLOWED_EMAIL_DOMAINS);
}

export function isAllowedEmailDomain(email: string) {
  const domain = email.split("@").pop()?.toLowerCase();
  if (!domain) {
    return false;
  }

  return getAllowedEmailDomains().includes(domain);
}

export function getAllowedEmailDomainsLabel() {
  const domains = getAllowedEmailDomains();
  return domains.length > 0 ? domains.join(", ") : `${APP_NAME} 尚未配置允许的邮箱域名`;
}

export function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("SESSION_SECRET is not set.");
  }

  return secret;
}

export function isDevelopmentAuthEnabled() {
  return process.env.NODE_ENV !== "production" && process.env.ENABLE_DEV_AUTH === "true";
}
