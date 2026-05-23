"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/login/actions";
import { initialFormState } from "@/lib/form-state";

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) {
    return null;
  }

  return <p className="text-sm text-red-600">{errors[0]}</p>;
}

export function LoginForm({ next, registered }: { next?: string; registered?: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, initialFormState);

  return (
    <form action={formAction} className="space-y-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      {registered ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">注册成功，请使用校园邮箱和密码登录。</p> : null}

      <input type="hidden" name="next" value={next ?? ""} />

      <label className="block space-y-2">
        <span className="text-sm font-medium text-zinc-800">校园邮箱</span>
        <input className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900" name="email" type="email" placeholder="请输入校园邮箱，例如 yourname@stu.djtu.edu.cn" required />
        <FieldError errors={state.errors?.email} />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-zinc-800">密码</span>
        <input className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900" name="password" type="password" required />
        <FieldError errors={state.errors?.password} />
      </label>

      {state.message ? <p className="text-sm text-red-600">{state.message}</p> : null}

      <button className="w-full rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "登录中..." : "登录"}
      </button>
    </form>
  );
}
