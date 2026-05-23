import { PageShell } from "@/components/page-shell";
import { LoginForm } from "@/components/login-form";

export const metadata = {
  title: "登录",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; registered?: string }>;
}) {
  const params = await searchParams;

  return (
    <PageShell
      eyebrow="账号登录"
      title="登录 DJTU DATE"
      description="使用校园邮箱和密码登录，成功后会写入 httpOnly cookie 会话。"
    >
      <div className="mx-auto w-full max-w-2xl">
        <LoginForm next={params.next} registered={params.registered === "1"} />
      </div>
    </PageShell>
  );
}
