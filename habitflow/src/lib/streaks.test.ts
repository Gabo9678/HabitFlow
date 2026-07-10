import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateStreaks } from "./streaks.ts";

const TODAY = "2026-07-10";

test("no entries: everything zero", () => {
  assert.deepEqual(calculateStreaks([], TODAY), {
    current: 0,
    longest: 0,
    doneToday: false,
  });
});

test("only today marked: streak of 1", () => {
  assert.deepEqual(calculateStreaks(["2026-07-10"], TODAY), {
    current: 1,
    longest: 1,
    doneToday: true,
  });
});

test("grace rule: today unmarked, yesterday's streak still counts", () => {
  const result = calculateStreaks(["2026-07-08", "2026-07-09"], TODAY);
  assert.equal(result.current, 2);
  assert.equal(result.doneToday, false);
});

test("streak broken: last entry two days ago", () => {
  const result = calculateStreaks(["2026-07-07", "2026-07-08"], TODAY);
  assert.equal(result.current, 0);
  assert.equal(result.longest, 2);
});

test("run ending today counts today", () => {
  const result = calculateStreaks(
    ["2026-07-08", "2026-07-09", "2026-07-10"],
    TODAY,
  );
  assert.equal(result.current, 3);
  assert.equal(result.doneToday, true);
});

test("gap in history: current counts only the latest run", () => {
  const dates = ["2026-07-01", "2026-07-02", "2026-07-09", "2026-07-10"];
  const result = calculateStreaks(dates, TODAY);
  assert.equal(result.current, 2);
  assert.equal(result.longest, 2);
});

test("longest run in the past beats current", () => {
  const dates = [
    "2026-06-01",
    "2026-06-02",
    "2026-06-03",
    "2026-06-04",
    "2026-07-10",
  ];
  const result = calculateStreaks(dates, TODAY);
  assert.equal(result.current, 1);
  assert.equal(result.longest, 4);
});

test("duplicates and unsorted input are tolerated", () => {
  const dates = ["2026-07-10", "2026-07-08", "2026-07-09", "2026-07-09"];
  const result = calculateStreaks(dates, TODAY);
  assert.equal(result.current, 3);
  assert.equal(result.longest, 3);
});

test("month boundary is a consecutive day", () => {
  const result = calculateStreaks(["2026-06-30", "2026-07-01"], "2026-07-01");
  assert.equal(result.current, 2);
});

test("future entry does not inflate current streak", () => {
  const result = calculateStreaks(["2026-07-10", "2026-07-11"], TODAY);
  assert.equal(result.current, 1);
  assert.equal(result.doneToday, true);
});
