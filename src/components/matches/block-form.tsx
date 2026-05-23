"use client";

import { useActionState } from "react";
import { blockUserAction } from "@/app/matches/actions";
import { initialFormState } from "@/lib/form-state";

export function BlockForm({ matchId }: { matchId: string }) {
  const [state, formAction, pending] = useActionState(blockUserAction, initialFormState);

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      <input type="hidden" name="matchId" value={matchId} />
      <div>
        <h2 className="text-xl font-semibold text-zinc-950">拉黑当前匹配对象</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-600">拉黑后会立即中止当前匹配，并且未来轮次永远不会再把你们配到一起。</p>
      </div>
      {state.message ? <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p> : null}
      <button className="w-full rounded-2xl border border-red-300 px-5 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "处理中..." : "确认拉黑"}
      </button>
    </form>
  );
}
