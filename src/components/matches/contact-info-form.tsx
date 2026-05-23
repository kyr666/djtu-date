"use client";

import { useActionState } from "react";
import { submitContactAction } from "@/app/matches/actions";
import { initialFormState } from "@/lib/form-state";

export function ContactInfoForm({
  matchId,
  defaultValue,
}: {
  matchId: string;
  defaultValue?: string | null;
}) {
  const [state, formAction, pending] = useActionState(submitContactAction, initialFormState);

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      <input type="hidden" name="matchId" value={matchId} />
      <div>
        <h2 className="text-xl font-semibold text-zinc-950">填写联系方式</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-600">仅当双方都确认愿意继续了解后，才会在当前匹配双方之间展示这里的内容。</p>
      </div>

      <textarea
        className="min-h-28 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900"
        name="contactInfo"
        defaultValue={defaultValue ?? ""}
        placeholder="例如：微信号 / QQ / 其他联系说明"
        required
      />

      {state.message ? (
        <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p>
      ) : null}

      <button className="w-full rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "保存中..." : "保存联系方式"}
      </button>
    </form>
  );
}
