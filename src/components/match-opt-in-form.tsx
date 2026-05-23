"use client";

import { useActionState } from "react";
import { updateMatchOptInAction } from "@/app/dashboard/actions";
import { initialFormState } from "@/lib/form-state";

export function MatchOptInForm({
  matchOptIn,
  canEnable,
}: {
  matchOptIn: boolean;
  canEnable: boolean;
}) {
  const [state, formAction, pending] = useActionState(updateMatchOptInAction, initialFormState);

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      <input type="hidden" name="matchOptIn" value={matchOptIn ? "false" : "true"} />

      <div>
        <h2 className="text-xl font-semibold text-zinc-950">进入匹配池</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-600">
          当前状态：<span className="font-medium text-zinc-950">{matchOptIn ? "已开启" : "未开启"}</span>
        </p>
      </div>

      {state.message ? (
        <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p>
      ) : null}

      <button
        className="w-full rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending || (!matchOptIn && !canEnable)}
        type="submit"
      >
        {pending ? "提交中..." : matchOptIn ? "暂停进入匹配池" : "开启进入匹配池"}
      </button>
    </form>
  );
}
