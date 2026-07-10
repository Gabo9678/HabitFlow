"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type HabitFormState = { error?: string };

const MAX_NAME_LENGTH = 60;

async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function createHabit(
  _prevState: HabitFormState,
  formData: FormData,
): Promise<HabitFormState> {
  const userId = await requireUserId();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    return { error: "Give your habit a name." };
  }
  if (name.length > MAX_NAME_LENGTH) {
    return { error: `Keep it under ${MAX_NAME_LENGTH} characters.` };
  }

  await prisma.habit.create({ data: { name, userId } });

  revalidatePath("/dashboard");
  return {};
}

export async function updateHabit(
  _prevState: HabitFormState,
  formData: FormData,
): Promise<HabitFormState> {
  const userId = await requireUserId();

  const habitId = String(formData.get("habitId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!habitId) return { error: "Something went wrong. Reload and try again." };
  if (!name) {
    return { error: "Give your habit a name." };
  }
  if (name.length > MAX_NAME_LENGTH) {
    return { error: `Keep it under ${MAX_NAME_LENGTH} characters.` };
  }

  // Same ownership rule as delete: the compound filter makes renaming
  // someone else's habit a no-op.
  await prisma.habit.updateMany({
    where: { id: habitId, userId },
    data: { name },
  });

  revalidatePath("/dashboard");
  return {};
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

// The date arrives from the browser (the user's local calendar day). Accept
// it only if it is a real date within one day of the server's UTC date —
// wide enough for every timezone, narrow enough to forbid backfilling.
function isAllowedEntryDate(date: string): boolean {
  if (!DATE_PATTERN.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  // Round-trip guard: JS rolls impossible dates over (Feb 31 -> Mar 3)
  if (parsed.toISOString().slice(0, 10) !== date) return false;

  const now = new Date();
  const serverUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  return Math.abs(parsed.getTime() - serverUtcMidnight) <= DAY_MS;
}

export async function toggleHabitDone(formData: FormData) {
  const userId = await requireUserId();

  const habitId = String(formData.get("habitId") ?? "");
  const date = String(formData.get("date") ?? "");
  const done = String(formData.get("done") ?? "") === "true";
  if (!habitId || !isAllowedEntryDate(date)) return;

  const entryDate = new Date(`${date}T00:00:00Z`);

  if (done) {
    // create can't be relation-filtered, so prove ownership first
    const habit = await prisma.habit.findFirst({
      where: { id: habitId, userId },
      select: { id: true },
    });
    if (!habit) return;

    // Upsert on the (habitId, date) unique constraint: a double submit is
    // a no-op instead of a crash.
    await prisma.habitEntry.upsert({
      where: { habitId_date: { habitId, date: entryDate } },
      create: { habitId, date: entryDate },
      update: {},
    });
  } else {
    // Unmark deletes the row (a day is done iff its row exists); the
    // relation filter scopes it to the session user's habits.
    await prisma.habitEntry.deleteMany({
      where: { habitId, date: entryDate, habit: { userId } },
    });
  }

  revalidatePath("/dashboard");
}

export async function deleteHabit(formData: FormData) {
  const userId = await requireUserId();

  const habitId = String(formData.get("habitId") ?? "");
  if (!habitId) return;

  // Scoped by userId: the id comes from the browser, so the query itself
  // must guarantee you can only delete your own habits. deleteMany allows
  // the compound filter (delete requires a unique where); entries go with
  // the habit via the schema's cascade.
  await prisma.habit.deleteMany({ where: { id: habitId, userId } });

  revalidatePath("/dashboard");
}
