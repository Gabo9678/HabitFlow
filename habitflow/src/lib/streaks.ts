// Pure streak math — no DB, no clock. `today` is a parameter so the caller
// decides whose "today" applies (the client component passes the user's
// local day; a server caller could pass any reference date). Dates are
// YYYY-MM-DD strings treated as UTC midnights, so day arithmetic is exact
// millisecond steps with no DST surprises.

export type StreakResult = {
  current: number;
  longest: number;
  doneToday: boolean;
};

const DAY_MS = 86_400_000;

function toUtcMs(date: string): number {
  return new Date(`${date}T00:00:00Z`).getTime();
}

export function calculateStreaks(
  dates: readonly string[],
  today: string,
): StreakResult {
  const uniqueDays = [...new Set(dates)]
    .map(toUtcMs)
    .filter((ms) => !Number.isNaN(ms))
    .sort((a, b) => a - b);
  const daySet = new Set(uniqueDays);
  const todayMs = toUtcMs(today);

  const doneToday = daySet.has(todayMs);

  // Current streak: anchored at today if done, otherwise at yesterday
  // (grace rule: an unmarked today doesn't break the streak until the day
  // is actually over). No anchor -> streak is 0.
  let current = 0;
  let anchor: number | null = doneToday
    ? todayMs
    : daySet.has(todayMs - DAY_MS)
      ? todayMs - DAY_MS
      : null;
  while (anchor !== null && daySet.has(anchor)) {
    current += 1;
    anchor -= DAY_MS;
  }

  // Longest streak: longest run of consecutive days anywhere in history.
  let longest = 0;
  let run = 0;
  let previous: number | null = null;
  for (const day of uniqueDays) {
    run = previous !== null && day - previous === DAY_MS ? run + 1 : 1;
    previous = day;
    if (run > longest) longest = run;
  }

  return { current, longest, doneToday };
}
