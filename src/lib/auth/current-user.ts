import "server-only";

import type { User } from "@prisma/client";
import { UserStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { getSession, clearSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

function isActiveUser(user: User | null) {
  return Boolean(user && user.status === UserStatus.ACTIVE && !user.deletedAt && !user.bannedAt);
}

export async function getCurrentUser() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!isActiveUser(user)) {
    await clearSession();
    return null;
  }

  return user;
}

export async function requireActiveUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireActiveAdminUser() {
  const user = await requireActiveUser();

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return user;
}
