// Pure dashboard analytics — same philosophy as streaks.ts: no DB, no
// clock, `today` is a parameter (the caller passes the user's local day).
// All dates are YYYY-MM-DD strings.

import { calculateStreaks } from "./streaks.ts";

export type HabitAnalyticsInput = {
  entryDates: readonly string[];
  // The habit's creation day: days before it don't count against the habit
  // in the quilt denominator or the monthly completion rate.
  createdDate: string;
};

export type DashboardStats = {
  bestCurrentStreak: number;
  bestStreakEver: number;
  // 0-100, rounded. 0 when there are no habits or no possible days.
  monthCompletionRate: number;
};

const DAY_MS = 86_400_000;

function toUtcMs(date: string): number {
  return new Date(`${date}T00:00:00Z`).getTime();
}

function toDateString(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** The n consecutive days ending at `today`, ascending. */
export function lastNDays(n: number, today: string): string[] {
  const todayMs = toUtcMs(today);
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    days.push(toDateString(todayMs - i * DAY_MS));
  }
  return days;
}

/**
 * Quilt intensity level (0-4) for each requested day.
 * Level = fraction of the habits EXISTING that day that were done that day:
 * 0 -> none, then quartiles up to 4 -> all. Days where no habit existed
 * yet are level 0.
 */
export function quiltLevels(
  habits: readonly HabitAnalyticsInput[],
  days: readonly string[],
): number[] {
  return days.map((day) => {
    const active = habits.filter((habit) => habit.createdDate <= day);
    if (active.length === 0) return 0;
    const done = active.filter((habit) =>
      habit.entryDates.includes(day),
    ).length;
    if (done === 0) return 0;
    const fraction = done / active.length;
    if (fraction <= 0.25) return 1;
    if (fraction <= 0.5) return 2;
    if (fraction <= 0.75) return 3;
    return 4;
  });
}

/** Aggregate stat-card numbers for the whole dashboard. */
export function dashboardStats(
  habits: readonly HabitAnalyticsInput[],
  today: string,
): DashboardStats {
  let bestCurrentStreak = 0;
  let bestStreakEver = 0;
  for (const habit of habits) {
    const { current, longest } = calculateStreaks(habit.entryDates, today);
    if (current > bestCurrentStreak) bestCurrentStreak = current;
    if (longest > bestStreakEver) bestStreakEver = longest;
  }

  // Month completion: per habit, possible days run from the later of
  // (1st of this month, habit creation day) through today.
  const monthStart = `${today.slice(0, 8)}01`;
  let possibleDays = 0;
  let doneDays = 0;
  for (const habit of habits) {
    const start = habit.createdDate > monthStart ? habit.createdDate : monthStart;
    if (start > today) continue;
    possibleDays += Math.round((toUtcMs(today) - toUtcMs(start)) / DAY_MS) + 1;
    doneDays += habit.entryDates.filter(
      (date) => date >= start && date <= today,
    ).length;
  }

  return {
    bestCurrentStreak,
    bestStreakEver,
    monthCompletionRate:
      possibleDays === 0 ? 0 : Math.round((doneDays / possibleDays) * 100),
  };
}
