"use client";

import { useState, useActionState } from "react";
import {
  deleteHabit,
  updateHabit,
  type HabitFormState,
} from "@/lib/actions/habits";

type HabitRowProps = { id: string; name: string };

export default function HabitRow({ id, name }: HabitRowProps) {
  const [editing, setEditing] = useState(false);

  async function saveAndClose(prevState: HabitFormState, formData: FormData) {
    const result = await updateHabit(prevState, formData);
    if (!result.error) setEditing(false);
    return result;
  }

  const [state, formAction, pending] = useActionState(saveAndClose, {});

  const actionButtonClasses =
    "text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep";

  return (
    <li className="rounded-[18px] bg-surface px-5 py-4 shadow-[0_2px_16px_rgba(59,64,58,.06)]">
      {editing ? (
        <form action={formAction} className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <input type="hidden" name="habitId" value={id} />
            <input
              type="text"
              name="name"
              defaultValue={name}
              required
              maxLength={60}
              autoFocus
              className="w-full rounded-xl border-2 border-hairline bg-bg px-3 py-1.5 text-ink outline-none focus:border-sage"
            />
            <button
              type="submit"
              disabled={pending}
              className={`${actionButtonClasses} text-sage-deep disabled:opacity-60`}
            >
              {pending ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className={`${actionButtonClasses} text-label-mute hover:text-ink`}
            >
              Cancel
            </button>
          </div>
          {state.error && (
            <p role="alert" className="text-sm font-semibold text-sage-deep">
              {state.error}
            </p>
          )}
        </form>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-ink">{name}</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={`${actionButtonClasses} text-label-mute hover:text-sage-deep`}
            >
              Edit
            </button>
            <form action={deleteHabit}>
              <input type="hidden" name="habitId" value={id} />
              <button
                type="submit"
                className={`${actionButtonClasses} text-label-mute hover:text-sage-deep`}
              >
                Delete
              </button>
            </form>
          </div>
        </div>
      )}
    </li>
  );
}
