"use client";

import { useActionState } from "react";
import { Gender, MatchPreference } from "@prisma/client";
import { registerAction } from "@/app/register/actions";
import { initialFormState } from "@/lib/form-state";

const genderOptions = [
  { value: Gender.MALE, label: "男" },
  { value: Gender.FEMALE, label: "女" },
  { value: Gender.NON_BINARY, label: "非二元" },
  { value: Gender.OTHER, label: "其他" },
  { value: Gender.PREFER_NOT_TO_SAY, label: "暂不填写" },
];

const preferenceOptions = [
  { value: MatchPreference.MEN, label: "男生" },
  { value: MatchPreference.WOMEN, label: "女生" },
  { value: MatchPreference.EVERYONE, label: "不限" },
];

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) {
    return null;
  }

  return <p className="text-sm text-red-600">{errors[0]}</p>;
}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialFormState);

  return (
    <form action={formAction} className="space-y-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-800">校园邮箱</span>
          <input
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900"
            name="email"
            type="email"
            placeholder="请输入校园邮箱，例如 yourname@stu.djtu.edu.cn"
            required
          />
          <FieldError errors={state.errors?.email} />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-800">密码</span>
          <input
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900"
            name="password"
            type="password"
            placeholder="至少 8 位，包含字母和数字"
            required
          />
          <FieldError errors={state.errors?.password} />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-800">确认密码</span>
          <input
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900"
            name="confirmPassword"
            type="password"
            required
          />
          <FieldError errors={state.errors?.confirmPassword} />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-800">昵称</span>
          <input
            className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900"
            name="nickname"
            type="text"
            placeholder="你希望展示的名字"
            required
          />
          <FieldError errors={state.errors?.nickname} />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-800">性别</span>
          <select className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900" name="gender" defaultValue={Gender.PREFER_NOT_TO_SAY}>
            {genderOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError errors={state.errors?.gender} />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-800">希望匹配的对象</span>
          <select className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900" name="preferredGender" defaultValue={MatchPreference.EVERYONE}>
            {preferenceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError errors={state.errors?.preferredGender} />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-800">年级</span>
          <input className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900" name="grade" type="text" placeholder="例如：2024级本科" required />
          <FieldError errors={state.errors?.grade} />
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium text-zinc-800">学院</span>
          <input className="w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900" name="college" type="text" placeholder="例如：软件学院" required />
          <FieldError errors={state.errors?.college} />
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium text-zinc-800">一句话简介</span>
          <textarea className="min-h-28 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-900" name="bio" placeholder="简单介绍一下你自己" required />
          <FieldError errors={state.errors?.bio} />
        </label>
      </div>

      {state.message ? <p className="text-sm text-red-600">{state.message}</p> : null}

      <button className="w-full rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "注册中..." : "完成注册"}
      </button>
    </form>
  );
}
