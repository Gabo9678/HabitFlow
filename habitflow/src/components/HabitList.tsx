"use client";

import HabitRow from "./HabitRow";

export type HabitData = { id: string; name: string; entryDates: string[] };

export default function HabitList({ habits }: { habits: HabitData[] }) {
  if (habits.length === 0) {
    return <p className="text-ink-soft">No habits yet. Add your first one.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {habits.map((habit) => (
        <HabitRow
          key={habit.id}
          id={habit.id}
          name={habit.name}
          entryDates={habit.entryDates}
        />
      ))}
    </ul>
  );
}
