"use client";

import { useActionState } from "react";
import { triggerMatchRoundAction } from "@/app/admin/actions";
import { initialFormState } from "@/lib/form-state";

export function TriggerMatchRoundForm() {
  const [state, formAction, pending] = useActionState(triggerMatchRoundAction, initialFormState);

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold text-zinc-950">手动触发一轮匹配</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-600">系统会读取当前符合条件的用户、执行硬筛选、计算分数，并生成本轮匹配结果。</p>
      </div>

      {state.message ? (
        <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p>
      ) : null}

      <button className="w-full rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "匹配中..." : "开始匹配"}
      </button>
    </form>
  );
}
