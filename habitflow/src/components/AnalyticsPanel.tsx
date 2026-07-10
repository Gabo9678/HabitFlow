"use client";

import { dashboardStats, lastNDays, quiltLevels } from "@/lib/analytics";
import { useLocalToday } from "@/lib/use-local-today";
import type { HabitData } from "./HabitList";

const QUILT_DAYS = 35; // 5 rows x 7 columns, ending today

// Index = intensity level from quiltLevels (0 none -> 4 all habits done)
const LEVEL_CLASSES = [
  "bg-surface border border-hairline",
  "bg-sage-tint",
  "bg-sage",
  "bg-olive",
  "bg-honey",
];

const SECTION_LABEL =
  "text-xs font-extrabold uppercase tracking-[0.09em] text-ink-soft";

export default function AnalyticsPanel({ habits }: { habits: HabitData[] }) {
  // Same client-side "today" as the rows and the toggle: all analytics are
  // relative to the user's wall clock, never the server's.
  const today = useLocalToday();

  const days = today ? lastNDays(QUILT_DAYS, today) : [];
  const levels = today
    ? quiltLevels(habits, days)
    : Array<number>(QUILT_DAYS).fill(0);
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
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className={SECTION_LABEL}>Your quilt</h2>
        <div className="grid grid-cols-7 gap-1.5">
          {levels.map((level, i) => (
            <div
              key={days[i] ?? i}
              title={days[i]}
              className={`aspect-square rounded-lg ${LEVEL_CLASSES[level]}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 self-end">
          <span className="text-xs font-bold text-label-mute">less</span>
          <div className="flex gap-1">
            {LEVEL_CLASSES.map((classes) => (
              <div key={classes} className={`size-3 rounded ${classes}`} />
            ))}
          </div>
          <span className="text-xs font-bold text-label-mute">more</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-[20px] bg-surface p-5 shadow-[0_2px_16px_rgba(59,64,58,.06)]"
          >
            <p className="text-3xl font-extrabold text-sage-deep">
              {card.value}
            </p>
            <p className="mt-1 text-sm text-ink-soft">{card.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
