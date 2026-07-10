import { test } from "node:test";
import assert from "node:assert/strict";
import {
  lastNDays,
  quiltLevels,
  dashboardStats,
  type HabitAnalyticsInput,
} from "./analytics.ts";

const TODAY = "2026-07-10";

function habit(
  entryDates: string[],
  createdDate = "2026-01-01",
): HabitAnalyticsInput {
  return { entryDates, createdDate };
}

test("lastNDays: ascending, ends today, crosses month boundary", () => {
  const days = lastNDays(3, "2026-07-01");
  assert.deepEqual(days, ["2026-06-29", "2026-06-30", "2026-07-01"]);
});

test("lastNDays: crosses year boundary", () => {
  assert.deepEqual(lastNDays(2, "2026-01-01"), ["2025-12-31", "2026-01-01"]);
});

test("quilt: no habits -> all zero", () => {
  assert.deepEqual(quiltLevels([], ["2026-07-09", "2026-07-10"]), [0, 0]);
});

test("quilt: quartile levels from fraction done", () => {
  // 4 habits, all existing; a day with 1/4, 2/4, 3/4, 4/4, 0/4 done
  const habits = [
    habit(["2026-07-06", "2026-07-07", "2026-07-08", "2026-07-09"]),
    habit(["2026-07-07", "2026-07-08", "2026-07-09"]),
    habit(["2026-07-08", "2026-07-09"]),
    habit(["2026-07-09"]),
  ];
  const days = [
    "2026-07-05",
    "2026-07-06",
    "2026-07-07",
    "2026-07-08",
    "2026-07-09",
  ];
  assert.deepEqual(quiltLevels(habits, days), [0, 1, 2, 3, 4]);
});

test("quilt: habits not yet created are excluded from the denominator", () => {
  // One old habit done that day, one habit created later: fraction is 1/1
  const habits = [
    habit(["2026-07-05"], "2026-07-01"),
    habit([], "2026-07-08"),
  ];
  assert.deepEqual(quiltLevels(habits, ["2026-07-05"]), [4]);
});

test("quilt: day before any habit existed is level 0", () => {
  const habits = [habit(["2026-07-05"], "2026-07-03")];
  assert.deepEqual(quiltLevels(habits, ["2026-07-02"]), [0]);
});

test("stats: empty dashboard is all zeros", () => {
  assert.deepEqual(dashboardStats([], TODAY), {
    bestCurrentStreak: 0,
    bestStreakEver: 0,
    monthCompletionRate: 0,
  });
});

test("stats: best current and best ever come from different habits", () => {
  const habits = [
    // current streak 2 (today + yesterday), longest 2
    habit(["2026-07-09", "2026-07-10"]),
    // broken streak but longest 3 earlier in history
    habit(["2026-06-01", "2026-06-02", "2026-06-03"]),
  ];
  const stats = dashboardStats(habits, TODAY);
  assert.equal(stats.bestCurrentStreak, 2);
  assert.equal(stats.bestStreakEver, 3);
});

test("stats: month rate counts only this month's days", () => {
  // Habit existed all month: 10 possible days (Jul 1-10), 5 done.
  // June entries must not count.
  const habits = [
    habit([
      "2026-06-28",
      "2026-06-29",
      "2026-07-01",
      "2026-07-02",
      "2026-07-03",
      "2026-07-04",
      "2026-07-05",
    ]),
  ];
  assert.equal(dashboardStats(habits, TODAY).monthCompletionRate, 50);
});

test("stats: habit created mid-month has a smaller denominator", () => {
  // Created Jul 9 -> possible days Jul 9-10 = 2, done 2 -> 100%
  const habits = [habit(["2026-07-09", "2026-07-10"], "2026-07-09")];
  assert.equal(dashboardStats(habits, TODAY).monthCompletionRate, 100);
});

test("stats: habit created today counts one possible day", () => {
  const habits = [habit([], TODAY)];
  assert.equal(dashboardStats(habits, TODAY).monthCompletionRate, 0);
  const done = [habit([TODAY], TODAY)];
  assert.equal(dashboardStats(done, TODAY).monthCompletionRate, 100);
});
