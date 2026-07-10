import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logout } from "@/lib/actions/auth";
import Greeting from "@/components/Greeting";
import HabitCreateForm from "@/components/HabitCreateForm";
import HabitList from "@/components/HabitList";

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
    // Canvas behind, warm-oat app frame on top (mockup: the app sits on a
    // slightly darker page background on desktop)
    <div className="flex flex-1 flex-col bg-canvas lg:px-8 lg:py-10">
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 bg-bg p-6 sm:p-8 lg:flex-none lg:rounded-[28px] lg:p-10 lg:shadow-[0_2px_16px_rgba(59,64,58,.08)]">
        <header className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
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
          </div>
          <Greeting className="font-display text-4xl text-ink" />
        </header>

        <HabitList
          createForm={<HabitCreateForm />}
          habits={habits.map((habit) => ({
            id: habit.id,
            name: habit.name,
            // date is a DATE column read as UTC midnight, so slicing the
            // ISO string is an exact YYYY-MM-DD round-trip
            entryDates: habit.entries.map((entry) =>
              entry.date.toISOString().slice(0, 10),
            ),
            createdDate: habit.createdAt.toISOString().slice(0, 10),
          }))}
        />
      </main>
    </div>
  );
}
