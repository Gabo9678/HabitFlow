import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import { register } from "@/lib/actions/auth";

export const metadata: Metadata = { title: "Create account — HabitFlow" };

export default function RegisterPage() {
  return (
    <AuthForm
      title="Create your account"
      submitLabel="Create account"
      action={register}
      passwordAutoComplete="new-password"
      footer={{
        text: "Already have an account?",
        linkLabel: "Log in",
        href: "/login",
      }}
    />
  );
}
