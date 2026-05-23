"use client";

import { useActionState } from "react";
import { deleteAccountAction } from "@/app/dashboard/actions";
import { initialFormState } from "@/lib/form-state";

export function DeleteAccountForm() {
  const [state, formAction, pending] = useActionState(deleteAccountAction, initialFormState);

  return (
    <form action={formAction} className="rounded-3xl border border-red-200 bg-white p-8 shadow-sm">
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-zinc-950">注销账号</h2>
          <p className="mt-3 text-sm leading-7 text-zinc-600">注销会把你的账号标记为已删除，并停止后续匹配资格。</p>
        </div>
        {state.message ? <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p> : null}
        <button className="w-full rounded-2xl border border-red-300 px-5 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "处理中..." : "确认注销账号"}
        </button>
      </div>
    </form>
  );
}
