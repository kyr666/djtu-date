"use client";

import { useActionState } from "react";
import { createReportAction } from "@/app/matches/actions";
import { initialFormState } from "@/lib/form-state";

export function ReportForm({ matchId }: { matchId: string }) {
  const [state, formAction, pending] = useActionState(createReportAction, initialFormState);

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      <input type="hidden" name="matchId" value={matchId} />
      <div>
        <h2 className="text-xl font-semibold text-zinc-950">举报当前匹配对象</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-600">举报会进入后台审核流程，并会中止当前这条匹配记录。</p>
      </div>
      <textarea
        className="min-h-24 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900"
        name="reason"
        placeholder="请说明举报原因"
        required
      />
      {state.message ? <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p> : null}
      <button className="w-full rounded-2xl border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "提交中..." : "提交举报"}
      </button>
    </form>
  );
}
