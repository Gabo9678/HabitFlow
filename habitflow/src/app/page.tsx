"use client";

function greetingForHour(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Home() {
  const greeting = greetingForHour(new Date().getHours());

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-ink-soft">
        HabitFlow
      </p>
      <h1 className="font-display text-4xl text-ink" suppressHydrationWarning>
        {greeting}
      </h1>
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
