import { isDevelopmentAuthEnabled } from "@/lib/env";
import type { SessionPayload } from "@/lib/auth/token";

interface DevAuthPanelProps {
  session: SessionPayload | null;
}

export function DevAuthPanel({ session }: DevAuthPanelProps) {
  const devAuthEnabled = isDevelopmentAuthEnabled();

  if (!devAuthEnabled) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-4 text-sm text-zinc-600">
        开发辅助登录已关闭。如需本地调试临时身份，请将 ENABLE_DEV_AUTH 设为 true。
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-semibold text-zinc-900">开发辅助登录</p>
          <p className="text-sm text-zinc-600">该面板仅用于本地调试受保护路由，不属于正式演示流程的一部分。</p>
        </div>

        {session ? (
          <div className="rounded-xl bg-zinc-100 px-3 py-2 text-sm text-zinc-700">
            当前临时身份：<span className="font-medium">{session.nickname ?? session.userId}</span>（{session.role === "ADMIN" ? "管理员" : "用户"}）
          </div>
        ) : (
          <div className="rounded-xl bg-zinc-100 px-3 py-2 text-sm text-zinc-700">当前没有临时会话。</div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <form action="/api/auth/dev-login" method="post" className="flex-1">
            <input type="hidden" name="role" value="USER" />
            <input type="hidden" name="redirectTo" value="/dashboard" />
            <button className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700" type="submit">
              以用户身份登录
            </button>
          </form>

          <form action="/api/auth/dev-login" method="post" className="flex-1">
            <input type="hidden" name="role" value="ADMIN" />
            <input type="hidden" name="redirectTo" value="/admin" />
            <button className="w-full rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100" type="submit">
              以管理员身份登录
            </button>
          </form>
        </div>

        <form action="/api/auth/logout" method="post">
          <input type="hidden" name="redirectTo" value="/login" />
          <button className="w-full rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100" type="submit">
            清除临时会话
          </button>
        </form>
      </div>
    </div>
  );
}
