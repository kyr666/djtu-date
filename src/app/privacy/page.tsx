import { PageShell } from "@/components/page-shell";

export const metadata = {
  title: "隐私协议",
};

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="隐私说明"
      title="隐私协议"
      description="DJTU DATE 在本地演示版中会使用校园邮箱、基础资料、问卷答案和匹配结果来完成账号验证、匹配展示与基础风控流程。"
    >
      <section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm text-sm leading-7 text-zinc-600">
        本页面用于说明本地演示环境中的数据使用范围。当前版本主要覆盖注册验证、问卷匹配、双方确认、联系方式后置解锁以及举报拉黑等基础风控能力。
      </section>
    </PageShell>
  );
}
