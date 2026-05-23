import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { RegisterForm } from "@/components/register-form";
import { getAllowedEmailDomainsLabel } from "@/lib/env";

export const metadata = {
  title: "注册",
};

export default function RegisterPage() {
  return (
    <PageShell
      eyebrow="账号注册"
      title="注册 DJTU DATE 账号"
      description="使用校园邮箱完成注册，系统只接受允许域名。联系方式不会在注册阶段收集。"
    >
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <RegisterForm />

        <section className="space-y-6">
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">允许的邮箱域名</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">{getAllowedEmailDomainsLabel()}</p>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">注册后你可以做什么</h2>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-zinc-600">
              <li>1. 使用校园邮箱和密码完成注册。</li>
              <li>2. 填写基础资料并完成注册。</li>
              <li>3. 前往登录页登录账号。</li>
              <li>4. 完成 12 道问卷后开启进入匹配池。</li>
            </ul>
            <p className="mt-6 text-sm text-zinc-600">
              已有账号？<Link className="font-medium text-zinc-950 underline" href="/login">去登录</Link>
            </p>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
