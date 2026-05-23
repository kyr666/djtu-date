import { PageShell } from "@/components/page-shell";

export const metadata = {
  title: "关于我们",
};

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="关于 DJTU DATE"
      title="关于 DJTU DATE"
      description="DJTU DATE 是一个校园实名问卷匹配平台，强调慢节奏认识、真实表达与在校园场景中的自然相遇。"
    >
      <section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm text-sm leading-7 text-zinc-600">
        在这个本地演示版中，你可以体验注册、问卷、进入匹配池、管理员触发匹配、双方确认以及联系方式后置解锁的完整 MVP 流程。
      </section>
    </PageShell>
  );
}
