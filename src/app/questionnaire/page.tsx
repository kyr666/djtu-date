import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { QuestionnaireForm } from "@/components/questionnaire-form";
import { requireActiveUser } from "@/lib/auth/current-user";
import { buildAnswerMap, getOrCreateActiveQuestionnaire, getUserSubmissionForVersion } from "@/lib/questionnaire";

export const metadata = {
  title: "问卷",
};

export default async function QuestionnairePage() {
  const user = await requireActiveUser();
  const questionnaire = await getOrCreateActiveQuestionnaire();
  const submission = await getUserSubmissionForVersion(user.id, questionnaire.id);
  const answerMap = buildAnswerMap(submission);

  return (
    <PageShell
      eyebrow="问卷填写"
      title="完成问卷"
      description="当前活跃问卷共有 12 题，每题 1-5 分。问卷会绑定到当前版本，并用于后续是否可以进入匹配池。"
    >
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <QuestionnaireForm questions={questionnaire.questions} answerMap={answerMap} />

        <section className="space-y-6">
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">当前版本</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">{questionnaire.title}</p>
            <p className="mt-2 text-sm leading-7 text-zinc-500">版本编号：{questionnaire.id}</p>
            {submission ? <p className="mt-4 text-sm text-emerald-600">你已经提交过这份问卷，重新提交会覆盖当前版本答案。</p> : null}
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">完成后</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">提交成功后，系统会记录问卷完成时间，你就可以回到大厅开启进入匹配池。</p>
            <p className="mt-6 text-sm text-zinc-600">
              返回<Link className="font-medium text-zinc-950 underline" href="/dashboard">我的大厅</Link>
            </p>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
