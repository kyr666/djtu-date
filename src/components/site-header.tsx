import Link from "next/link";
import { APP_NAME } from "@/lib/site";
import { getSession } from "@/lib/auth/session";

const navItems = [
  { href: "/", label: "首页" },
  { href: "/about", label: "关于我们" },
  { href: "/privacy", label: "隐私协议" },
  { href: "/register", label: "注册" },
  { href: "/login", label: "登录" },
  { href: "/dashboard", label: "我的大厅" },
  { href: "/questionnaire", label: "问卷" },
  { href: "/matches", label: "匹配结果" },
  { href: "/admin", label: "管理后台" },
];

function sessionLabel(role: string | undefined) {
  if (role === "ADMIN") {
    return "当前身份：管理员";
  }

  if (role === "USER") {
    return "当前身份：用户";
  }

  return "当前身份：访客";
}

export async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="text-xl font-semibold tracking-tight text-zinc-950">
              {APP_NAME}
            </Link>
            <p className="text-sm text-zinc-500">校园实名问卷匹配平台 · 本地演示版</p>
          </div>

          <div className="rounded-full border border-zinc-200 px-3 py-1 text-sm text-zinc-600">
            {sessionLabel(session?.role)}
          </div>
        </div>

        <nav className="flex flex-wrap gap-2 text-sm">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full border border-zinc-200 px-3 py-1.5 text-zinc-700 transition hover:bg-zinc-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
