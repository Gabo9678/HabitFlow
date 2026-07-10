"use client";

import { useState, useActionState } from "react";
import type { HabitFormState } from "@/lib/actions/habits";
import type { HabitData } from "./HabitList";
import { calculateStreaks } from "@/lib/streaks";
import { useLocalToday } from "@/lib/use-local-today";

type HabitRowProps = {
  habit: HabitData;
  // True while this row plays the just-completed "settle" animation; the
  // list owns it because it also delays the row's move to the done section.
  settling?: boolean;
  onToggle: (habitId: string, date: string, done: boolean) => Promise<void>;
  onDelete: (habitId: string) => Promise<void>;
  renameAction: (
    prevState: HabitFormState,
    formData: FormData,
  ) => Promise<HabitFormState>;
};

export default function HabitRow({
  habit,
  settling = false,
  onToggle,
  onDelete,
  renameAction,
}: HabitRowProps) {
  const { id, name, entryDates } = habit;
  const [editing, setEditing] = useState(false);

  const today = useLocalToday();

  async function saveAndClose(prevState: HabitFormState, formData: FormData) {
    const result = await renameAction(prevState, formData);
    if (!result.error) setEditing(false);
    return result;
  }

  const [state, formAction, pending] = useActionState(saveAndClose, {});

  const streaks = today ? calculateStreaks(entryDates, today) : null;
  const doneToday = streaks?.doneToday ?? false;

  const actionButtonClasses =
    "text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep";

  return (
    <li
      className={`rounded-[18px] px-5 py-4 shadow-[0_2px_16px_rgba(59,64,58,.06)] ${
        doneToday ? "bg-honey-wash" : "bg-surface"
      } ${settling ? "motion-safe:animate-settle" : ""}`}
    >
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
          <div className="flex items-center gap-3">
            <form
              action={() => {
                if (today) return onToggle(id, today, !doneToday);
              }}
            >
              <button
                type="submit"
                disabled={!today}
                aria-label={
                  doneToday ? `Mark ${name} as not done` : `Mark ${name} as done`
                }
                aria-pressed={doneToday}
                className={`block size-5.5 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep ${
                  doneToday
                    ? "bg-honey shadow-[inset_0_0_0_3px_rgba(255,255,255,.85)]"
                    : "border-2 border-sage-tint hover:border-sage"
                }`}
              />
            </form>
            <span className="font-semibold text-ink">{name}</span>
          </div>
          <div className="flex items-center gap-4">
            {streaks && streaks.current > 0 && (
              <span className="rounded-full bg-bg px-3 py-1 text-xs font-extrabold text-sage-deep">
                {streaks.current}-day streak
              </span>
            )}
            {streaks && streaks.longest > streaks.current && (
              <span className="text-xs font-bold text-label-mute">
                best {streaks.longest}
              </span>
            )}
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={`${actionButtonClasses} text-label-mute hover:text-sage-deep`}
            >
              Edit
            </button>
            <form action={() => onDelete(id)}>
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
