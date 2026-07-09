"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginWithGoogle } from "@/lib/actions/auth";
import type { AuthFormState } from "@/lib/actions/auth";

type AuthFormProps = {
  title: string;
  submitLabel: string;
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  footer: { text: string; linkLabel: string; href: string };
  passwordAutoComplete: "current-password" | "new-password";
};

export default function AuthForm({
  title,
  submitLabel,
  action,
  footer,
  passwordAutoComplete,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  const inputClasses =
    "w-full rounded-xl border-2 border-hairline bg-bg px-4 py-2.5 text-ink outline-none focus:border-sage";

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-[20px] bg-surface p-8 shadow-[0_2px_16px_rgba(59,64,58,.06)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-ink-soft">
          HabitFlow
        </p>
        <h1 className="font-display mt-2 mb-6 text-3xl text-ink">{title}</h1>

        <form action={formAction} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink-soft">Email</span>
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              className={inputClasses}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink-soft">
              Password
            </span>
            <input
              type="password"
              name="password"
              required
              minLength={8}
              autoComplete={passwordAutoComplete}
              className={inputClasses}
            />
          </label>

          {state.error && (
            <p role="alert" className="text-sm font-semibold text-sage-deep">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 rounded-xl bg-sage px-4 py-2.5 font-bold text-surface transition-colors hover:bg-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep disabled:opacity-60"
          >
            {pending ? "One moment…" : submitLabel}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-hairline" />
          <span className="text-xs font-bold uppercase tracking-[0.09em] text-label-mute">
            or
          </span>
          <span className="h-px flex-1 bg-hairline" />
        </div>

        <form action={loginWithGoogle}>
          <button
            type="submit"
            className="w-full rounded-xl border-2 border-hairline bg-bg px-4 py-2.5 font-bold text-ink transition-colors hover:border-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep"
          >
            Continue with Google
          </button>
        </form>

        <p className="mt-6 text-sm text-ink-soft">
          {footer.text}{" "}
          <Link
            href={footer.href}
            className="font-bold text-sage-deep underline underline-offset-2"
          >
            {footer.linkLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}
