import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import { login } from "@/lib/actions/auth";

export const metadata: Metadata = { title: "Log in — HabitFlow" };

export default function LoginPage() {
  return (
    <AuthForm
      title="Welcome back"
      submitLabel="Log in"
      action={login}
      passwordAutoComplete="current-password"
      footer={{
        text: "No account yet?",
        linkLabel: "Create one",
        href: "/register",
      }}
    />
  );
}
