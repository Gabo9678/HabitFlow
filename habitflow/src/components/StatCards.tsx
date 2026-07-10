"use client";

import { dashboardStats } from "@/lib/analytics";
import { useLocalToday } from "@/lib/use-local-today";
import type { HabitData } from "./HabitList";

export default function StatCards({ habits }: { habits: HabitData[] }) {
  const today = useLocalToday();
  const stats = today ? dashboardStats(habits, today) : null;

  const cards = [
    {
      value: stats ? String(stats.bestCurrentStreak) : "–",
      label: "current streak",
    },
    {
      value: stats ? `${stats.monthCompletionRate}%` : "–",
      label: "done this month",
    },
    {
      value: stats ? String(stats.bestStreakEver) : "–",
      label: "best streak",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-[20px] bg-surface p-5 shadow-[0_2px_16px_rgba(59,64,58,.06)]"
        >
          <p className="text-4xl font-extrabold text-sage-deep">{card.value}</p>
          <p className="mt-1.5 text-sm text-ink-soft">{card.label}</p>
        </div>
      ))}
    </div>
  );
}
