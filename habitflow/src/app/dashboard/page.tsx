import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logout } from "@/lib/actions/auth";
import { deleteHabit } from "@/lib/actions/habits";
import HabitCreateForm from "@/components/HabitCreateForm";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const habits = await prisma.habit.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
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
            <li
              key={habit.id}
              className="flex items-center justify-between rounded-[18px] bg-surface px-5 py-4 shadow-[0_2px_16px_rgba(59,64,58,.06)]"
            >
              <span className="font-semibold text-ink">{habit.name}</span>
              <form action={deleteHabit}>
                <input type="hidden" name="habitId" value={habit.id} />
                <button
                  type="submit"
                  className="text-sm font-bold text-label-mute transition-colors hover:text-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
                >
                  Delete
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
