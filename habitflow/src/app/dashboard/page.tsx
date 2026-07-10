import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logout } from "@/lib/actions/auth";
import HabitCreateForm from "@/components/HabitCreateForm";
import HabitRow from "@/components/HabitRow";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const habits = await prisma.habit.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
    include: {
      entries: { select: { date: true }, orderBy: { date: "asc" } },
    },
  });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-ink-soft">
          HabitFlow
        </p>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-xl bg-surface px-4 py-2 text-sm font-bold text-sage-deep shadow-[0_2px_16px_rgba(59,64,58,.06)] hover:bg-honey-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
          >
            Log out
          </button>
        </form>
      </header>

      <h1 className="font-display text-4xl text-ink">Your habits</h1>

      <HabitCreateForm />

      {habits.length === 0 ? (
        <p className="text-ink-soft">No habits yet. Add your first one.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {habits.map((habit) => (
            <HabitRow
              key={habit.id}
              id={habit.id}
              name={habit.name}
              // date is a DATE column read as UTC midnight, so slicing the
              // ISO string is an exact YYYY-MM-DD round-trip
              entryDates={habit.entries.map((entry) =>
                entry.date.toISOString().slice(0, 10),
              )}
            />
          ))}
        </ul>
      )}
    </main>
  );
}
