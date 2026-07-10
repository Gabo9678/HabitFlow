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
