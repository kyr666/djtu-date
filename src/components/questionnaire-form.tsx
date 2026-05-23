"use client";

import { useActionState } from "react";
import type { Question } from "@prisma/client";
import { submitQuestionnaireAction } from "@/app/questionnaire/actions";
import { initialFormState } from "@/lib/form-state";

export function QuestionnaireForm({
  questions,
  answerMap,
}: {
  questions: Question[];
  answerMap: Map<string, number>;
}) {
  const [state, formAction, pending] = useActionState(submitQuestionnaireAction, initialFormState);

  return (
    <form action={formAction} className="space-y-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
      {questions.map((question, index) => (
        <fieldset key={question.id} className="space-y-3 rounded-2xl border border-zinc-200 p-5">
          <legend className="px-1 text-base font-semibold text-zinc-950">
            {index + 1}. {question.prompt}
          </legend>
          <p className="text-sm text-zinc-500">维度：{question.dimension}</p>
          <div className="flex flex-wrap gap-3">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className="flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-2 text-sm text-zinc-700">
                <input
                  type="radio"
                  name={`question:${question.id}`}
                  value={value}
                  defaultChecked={answerMap.get(question.id) === value}
                  required
                />
                {value} 分
              </label>
            ))}
          </div>
          {state.errors?.[question.id]?.[0] ? <p className="text-sm text-red-600">{state.errors[question.id][0]}</p> : null}
        </fieldset>
      ))}

      {state.message ? (
        <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p>
      ) : null}

      <button className="w-full rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "提交中..." : "提交问卷"}
      </button>
    </form>
  );
}
