import "server-only";

export {
  getCurrentUser,
  requireActiveAdminUser as requireAdminSession,
  requireActiveUser as requireUserSession,
} from "@/lib/auth/current-user";
