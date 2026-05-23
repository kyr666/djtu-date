import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { getAllowedEmailDomainsLabel } from "@/lib/env";

export const metadata = {
  title: "首页",
};

export default function HomePage() {
  return (
    <PageShell
      eyebrow="DJTU DATE"
      title="校园实名问卷匹配平台"
      description="DJTU DATE 当前提供本地演示版体验，支持注册、登录、问卷填写、进入匹配池与管理员手动触发匹配。"
    >
      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-zinc-950">当前可体验内容</h2>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-zinc-600">
            <li>• 校园邮箱注册与验证码校验</li>
            <li>• 邮箱密码登录</li>
            <li>• 当前问卷版本填写与提交</li>
            <li>• 完成问卷后开启或暂停进入匹配池</li>
            <li>• 管理员触发匹配、双方确认与联系方式后置解锁</li>
            <li>• 举报、拉黑、封禁、注销等基础风控流程</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700" href="/register">
              立即注册
            </Link>
            <Link className="rounded-2xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100" href="/login">
              去登录
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">允许的邮箱域名</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">{getAllowedEmailDomainsLabel()}</p>
          </div>
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">当前说明</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">这是 DJTU DATE 的 MVP 本地演示版，重点用于展示校园实名问卷匹配、双方确认与基础风控的完整流程。</p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
