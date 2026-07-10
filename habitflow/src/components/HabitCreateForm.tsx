"use client";

import { useRef } from "react";
import { useActionState } from "react";
import { createHabit, type HabitFormState } from "@/lib/actions/habits";

export default function HabitCreateForm() {
  const formRef = useRef<HTMLFormElement>(null);

  async function createAndReset(prevState: HabitFormState, formData: FormData) {
    const result = await createHabit(prevState, formData);
    if (!result.error) formRef.current?.reset();
    return result;
  }

  const [state, formAction, pending] = useActionState(createAndReset, {});

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-2">
      <div className="flex gap-3">
        <input
          type="text"
          name="name"
          required
          maxLength={60}
          placeholder="A new habit, e.g. Read 20 minutes"
          className="w-full rounded-xl border-2 border-hairline bg-surface px-4 py-2.5 text-ink placeholder:text-label-mute outline-none focus:border-sage"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-xl bg-sage px-5 py-2.5 font-bold text-surface transition-colors hover:bg-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add habit"}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm font-semibold text-sage-deep">
          {state.error}
        </p>
      )}
    </form>
  );
}
