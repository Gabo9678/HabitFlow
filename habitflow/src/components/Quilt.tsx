"use client";

import { lastNDays, quiltLevels } from "@/lib/analytics";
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

export default function Quilt({ habits }: { habits: HabitData[] }) {
  const today = useLocalToday();

  const days = today ? lastNDays(QUILT_DAYS, today) : [];
  const levels = today
    ? quiltLevels(habits, days)
    : Array<number>(QUILT_DAYS).fill(0);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xs font-extrabold uppercase tracking-[0.09em] text-ink-soft">
        Your quilt
      </h2>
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
        <div
          className="h-2 w-24 rounded-full border border-hairline"
          style={{
            background:
              "linear-gradient(90deg, var(--color-surface), var(--color-sage-tint), var(--color-sage), var(--color-olive), var(--color-honey))",
          }}
        />
        <span className="text-xs font-bold text-label-mute">more</span>
      </div>
    </section>
  );
}
