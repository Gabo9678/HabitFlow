import Greeting from "@/components/Greeting";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-ink-soft">
        HabitFlow
      </p>
      <Greeting className="font-display text-4xl text-ink" />
      <p className="text-label-mute">Your habits will live here soon.</p>
      <a
        href="/dashboard"
        className="mt-4 rounded-xl bg-sage px-5 py-2.5 font-bold text-surface transition-colors hover:bg-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
      >
        Go to your dashboard
      </a>
    </main>
  );
}
