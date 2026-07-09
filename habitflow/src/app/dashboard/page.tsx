import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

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
      <p className="text-ink-soft">
        Signed in as {session.user.email}. Habit tracking arrives in the next
        step.
      </p>
    </main>
  );
}
