"use client";

import { useOptimistic, useRef, useState } from "react";
import HabitRow from "./HabitRow";
import Quilt from "./Quilt";
import StatCards from "./StatCards";
import { useLocalToday } from "@/lib/use-local-today";
import {
  deleteHabit,
  toggleHabitDone,
  updateHabit,
  type HabitFormState,
} from "@/lib/actions/habits";

export type HabitData = {
  id: string;
  name: string;
  entryDates: string[];
  createdDate: string;
};

type OptimisticAction =
  | { type: "toggle"; habitId: string; date: string; done: boolean }
  | { type: "rename"; habitId: string; name: string }
  | { type: "delete"; habitId: string };

// Predicts what the server state will look like after the action succeeds.
// Toggling edits entryDates, so doneToday AND the streak numbers update
// instantly (rows derive both from this array).
function optimisticReducer(
  habits: HabitData[],
  action: OptimisticAction,
): HabitData[] {
  switch (action.type) {
    case "toggle":
      return habits.map((habit) =>
        habit.id === action.habitId
          ? {
              ...habit,
              entryDates: action.done
                ? [...habit.entryDates, action.date]
                : habit.entryDates.filter((date) => date !== action.date),
            }
          : habit,
      );
    case "rename":
      return habits.map((habit) =>
        habit.id === action.habitId ? { ...habit, name: action.name } : habit,
      );
    case "delete":
      return habits.filter((habit) => habit.id !== action.habitId);
  }
}

type HabitListProps = {
  habits: HabitData[];
  // Slot for the create form (a server-page concern) so this component can
  // place it inside the two-column layout.
  createForm?: React.ReactNode;
};

export default function HabitList({ habits, createForm }: HabitListProps) {
  // `habits` (fresh server truth) is the base; the reducer's guesses sit on
  // top only while an action is in flight. Success: revalidated props match
  // the guess. Failure: no new props, React discards the guess — automatic,
  // clean revert with no manual rollback code.
  const [optimisticHabits, applyOptimistic] = useOptimistic(
    habits,
    optimisticReducer,
  );

  async function handleToggle(habitId: string, date: string, done: boolean) {
    if (done) celebrateCompletion(habitId);
    applyOptimistic({ type: "toggle", habitId, date, done });
    const formData = new FormData();
    formData.set("habitId", habitId);
    formData.set("date", date);
    formData.set("done", String(done));
    try {
      await toggleHabitDone(formData);
    } catch {
      // Swallow: the optimistic layer reverts by itself when the
      // transition ends without fresh server state.
    }
  }

  async function handleDelete(habitId: string) {
    applyOptimistic({ type: "delete", habitId });
    const formData = new FormData();
    formData.set("habitId", habitId);
    try {
      await deleteHabit(formData);
    } catch {
      // Swallow: see handleToggle.
    }
  }

  async function renameAction(
    prevState: HabitFormState,
    formData: FormData,
  ): Promise<HabitFormState> {
    const habitId = String(formData.get("habitId") ?? "");
    const name = String(formData.get("name") ?? "").trim();
    if (name) applyOptimistic({ type: "rename", habitId, name });
    return updateHabit(prevState, formData);
  }

  const [showDone, setShowDone] = useState(false);
  const today = useLocalToday();

  // A just-completed habit stays in the active list for the length of the
  // settle animation before collapsing into "Done today" — one satisfying
  // moment, then it moves (mockup motion rule).
  const SETTLE_MS = 450;
  const [settlingId, setSettlingId] = useState<string | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function celebrateCompletion(habitId: string) {
    setSettlingId(habitId);
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => setSettlingId(null), SETTLE_MS);

    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2000);
  }
  const activeHabits = today
    ? optimisticHabits.filter(
        (habit) =>
          !habit.entryDates.includes(today) || habit.id === settlingId,
      )
    : optimisticHabits;
  const doneHabits = today
    ? optimisticHabits.filter(
        (habit) =>
          habit.entryDates.includes(today) && habit.id !== settlingId,
      )
    : [];
  const total = optimisticHabits.length;
  const donePct = total === 0 ? 0 : (doneHabits.length / total) * 100;

  // Gentle, hour-aware microcopy for a fully-completed day. Only rendered
  // client-side (today !== null), so reading the clock here is safe.
  const dayWord = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "morning";
    if (hour < 18) return "afternoon";
    return "evening";
  })();

  const sectionLabel =
    "text-xs font-extrabold uppercase tracking-[0.09em] text-ink-soft";

  const renderRow = (habit: HabitData) => (
    <HabitRow
      key={habit.id}
      habit={habit}
      settling={habit.id === settlingId}
      onToggle={handleToggle}
      onDelete={handleDelete}
      renameAction={renameAction}
    />
  );

  return (
    // Mobile: single stacked column. Desktop: habits left, quilt right,
    // stats spanning the full width below (mockup layout). At xl the left
    // column is CAPPED (comfortable reading width for rows) and every extra
    // pixel goes to the quilt, so widening the screen makes the quilt more
    // prominent instead of stretching the rows.
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-x-10 xl:grid-cols-[minmax(0,42rem)_minmax(0,1fr)] xl:gap-x-14">
      <div className="flex flex-col gap-6">
        {createForm}

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className={sectionLabel}>Today</h2>
            {total > 0 && (
              <span className="text-sm font-bold text-ink-soft">
                {doneHabits.length} of {total} done
              </span>
            )}
          </div>
          {total > 0 && (
            <div className="h-2 overflow-hidden rounded-full bg-track">
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${donePct}%`,
                  background:
                    "linear-gradient(90deg, var(--color-sage), var(--color-honey))",
                }}
              />
            </div>
          )}

          {total === 0 ? (
            <p className="text-ink-soft">No habits yet. Add your first one.</p>
          ) : activeHabits.length === 0 && today ? (
            <p className="text-ink-soft">All done. Nice {dayWord}.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {activeHabits.map(renderRow)}
            </ul>
          )}
        </section>

        {doneHabits.length > 0 && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className={sectionLabel}>
                  Done today · {doneHabits.length}
                </h2>
                {/* Small stack of honey check dots (mockup) */}
                <div className="flex -space-x-1.5">
                  {doneHabits.slice(0, 5).map((habit) => (
                    <span
                      key={habit.id}
                      className="size-4 rounded-full bg-honey shadow-[inset_0_0_0_2px_rgba(255,255,255,.85)] ring-2 ring-bg"
                    />
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDone((value) => !value)}
                className="text-sm font-bold text-sage-deep transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
              >
                {showDone ? "Hide" : "Show"}
              </button>
            </div>
            {showDone && (
              <ul className="flex flex-col gap-3">
                {doneHabits.map(renderRow)}
              </ul>
            )}
          </section>
        )}
      </div>
      {/* Fed by optimisticHabits: the quilt and stats move in the same
          instant as the toggle dot, not after the server round-trip. */}
      <Quilt habits={optimisticHabits} />
      <div className="lg:col-span-2">
        <StatCards habits={optimisticHabits} />
      </div>

      {toastVisible && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-surface px-5 py-2.5 font-bold text-ink shadow-[0_2px_16px_rgba(59,64,58,.12)]"
        >
          Done. Nice.
        </div>
      )}
    </div>
  );
}
