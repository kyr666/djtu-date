"use client";

import { useActionState } from "react";
import { banUserAction, unbanUserAction } from "@/app/admin/actions";
import { initialFormState } from "@/lib/form-state";

export function UserBanForm({ userId, banned }: { userId: string; banned: boolean }) {
  const [banState, banAction, banning] = useActionState(banUserAction, initialFormState);
  const [unbanState, unbanAction, unbanning] = useActionState(unbanUserAction, initialFormState);

  return banned ? (
    <form action={unbanAction} className="space-y-2">
      <input type="hidden" name="userId" value={userId} />
      {unbanState.message ? <p className={`text-sm ${unbanState.success ? "text-emerald-600" : "text-red-600"}`}>{unbanState.message}</p> : null}
      <button className="w-full rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60" disabled={unbanning} type="submit">
        {unbanning ? "处理中..." : "解除封禁"}
      </button>
    </form>
  ) : (
    <form action={banAction} className="space-y-2">
      <input type="hidden" name="userId" value={userId} />
      {banState.message ? <p className={`text-sm ${banState.success ? "text-emerald-600" : "text-red-600"}`}>{banState.message}</p> : null}
      <button className="w-full rounded-xl border border-red-300 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60" disabled={banning} type="submit">
        {banning ? "处理中..." : "封禁用户"}
      </button>
    </form>
  );
}
