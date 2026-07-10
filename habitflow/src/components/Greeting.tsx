"use client";

function greetingForHour(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// Client component: the greeting follows the user's clock, not the
// server's. suppressHydrationWarning because the prerendered hour can
// legitimately differ from the browser's.
export default function Greeting({ className }: { className?: string }) {
  return (
    <h1 className={className} suppressHydrationWarning>
      {greetingForHour(new Date().getHours())}
    </h1>
  );
}
