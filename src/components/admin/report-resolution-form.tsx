"use client";

import { useActionState } from "react";
import { resolveReportAction } from "@/app/admin/actions";
import { initialFormState } from "@/lib/form-state";

export function ReportResolutionForm({ reportId }: { reportId: string }) {
  const [state, formAction, pending] = useActionState(resolveReportAction, initialFormState);

  return (
    <form action={formAction} className="space-y-3 rounded-2xl border border-zinc-200 p-4">
      <input type="hidden" name="reportId" value={reportId} />
      <select className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" name="action" defaultValue="review">
        <option value="dismiss">忽略 / 驳回</option>
        <option value="review">警告 / 标记</option>
        <option value="ban">封禁用户</option>
        <option value="clear">解除限制</option>
      </select>
      <textarea className="min-h-20 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" name="note" placeholder="处理备注（可选）" />
      {state.message ? <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p> : null}
      <button className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "处理中..." : "提交处理结果"}
      </button>
    </form>
  );
}
