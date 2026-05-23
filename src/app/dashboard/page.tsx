import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { MatchOptInForm } from "@/components/match-opt-in-form";
import { DeleteAccountForm } from "@/components/dashboard/delete-account-form";
import { requireActiveUser } from "@/lib/auth/current-user";

export const metadata = {
  title: "我的大厅",
};

export default async function DashboardPage() {
  const user = await requireActiveUser();
  const canEnableMatchPool = Boolean(user.emailVerified && user.questionnaireCompletedAt);

  return (
    <PageShell
      eyebrow="我的大厅"
      title={`欢迎回来，${user.nickname}`}
      description="在这里查看你的账号状态、问卷完成情况，以及是否进入当前匹配池。"
    >
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="space-y-6">
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">账号状态</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-zinc-100 p-4 text-sm text-zinc-700">
                <p className="font-medium text-zinc-950">校园邮箱</p>
                <p className="mt-2">{user.email}</p>
              </div>
              <div className="rounded-2xl bg-zinc-100 p-4 text-sm text-zinc-700">
                <p className="font-medium text-zinc-950">邮箱验证</p>
                <p className="mt-2">{user.emailVerified ? "已验证" : "未验证"}</p>
              </div>
              <div className="rounded-2xl bg-zinc-100 p-4 text-sm text-zinc-700">
                <p className="font-medium text-zinc-950">问卷状态</p>
                <p className="mt-2">{user.questionnaireCompletedAt ? "已完成" : "未完成"}</p>
              </div>
              <div className="rounded-2xl bg-zinc-100 p-4 text-sm text-zinc-700">
                <p className="font-medium text-zinc-950">匹配池状态</p>
                <p className="mt-2">{user.matchOptIn ? "已开启" : "未开启"}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">问卷完成进度</h2>
            {user.questionnaireCompletedAt ? (
              <p className="mt-4 text-sm leading-7 text-emerald-600">你已完成当前问卷，可以开启进入匹配池。</p>
            ) : (
              <div className="mt-4 space-y-4 text-sm leading-7 text-zinc-600">
                <p>你还没有完成问卷，暂时无法进入匹配池。</p>
                <Link className="inline-flex rounded-2xl bg-zinc-900 px-4 py-2 font-medium text-white transition hover:bg-zinc-700" href="/questionnaire">
                  先去完成问卷
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-6">
          <MatchOptInForm matchOptIn={user.matchOptIn} canEnable={canEnableMatchPool} />
          <DeleteAccountForm />

          <form action="/api/auth/logout" method="post" className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <input type="hidden" name="redirectTo" value="/login" />
            <button className="w-full rounded-2xl border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100" type="submit">
              退出登录
            </button>
          </form>
        </section>
      </div>
    </PageShell>
  );
}
