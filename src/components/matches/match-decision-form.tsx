"use client";

import { useActionState } from "react";
import { acceptMatchAction, declineMatchAction } from "@/app/matches/actions";
import { initialFormState } from "@/lib/form-state";

export function MatchDecisionForm({
  matchId,
  canRespond,
}: {
  matchId: string;
  canRespond: boolean;
}) {
  const [acceptState, acceptAction, acceptPending] = useActionState(acceptMatchAction, initialFormState);
  const [declineState, declineAction, declinePending] = useActionState(declineMatchAction, initialFormState);

  return (
    <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      <h2 className="text-xl font-semibold text-zinc-950">回应这次匹配</h2>
      <p className="text-sm leading-7 text-zinc-600">只有双方都点击“愿意继续了解”，系统才会开放联系方式填写与查看。</p>

      {acceptState.message ? (
        <p className={`text-sm ${acceptState.success ? "text-emerald-600" : "text-red-600"}`}>{acceptState.message}</p>
      ) : null}
      {declineState.message ? (
        <p className={`text-sm ${declineState.success ? "text-emerald-600" : "text-red-600"}`}>{declineState.message}</p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <form action={acceptAction} className="flex-1">
          <input type="hidden" name="matchId" value={matchId} />
          <button
            className="w-full rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!canRespond || acceptPending || declinePending}
            type="submit"
          >
            {acceptPending ? "提交中..." : "愿意继续了解"}
          </button>
        </form>

        <form action={declineAction} className="flex-1">
          <input type="hidden" name="matchId" value={matchId} />
          <button
            className="w-full rounded-2xl border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!canRespond || acceptPending || declinePending}
            type="submit"
          >
            {declinePending ? "提交中..." : "暂不继续"}
          </button>
        </form>
      </div>
    </div>
  );
}
