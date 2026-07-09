"use server";

import { AuthError } from "next-auth";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/lib/auth";

export type AuthFormState = { error?: string };

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD_LENGTH = 8;
const BCRYPT_COST = 12;

export async function register(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const hashedPassword = await hash(password, BCRYPT_COST);
  await prisma.user.create({ data: { email, hashedPassword } });

  // Sign the new user in right away; signIn redirects on success.
  await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  return {};
}

export async function login(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      // Same message for unknown email and wrong password on purpose:
      // don't reveal which emails have accounts.
      return { error: "Invalid email or password." };
    }
    // Not an auth failure — this includes the redirect signIn throws on
    // success, which Next.js must receive to perform the navigation.
    throw error;
  }
}

export async function loginWithGoogle() {
  // Redirects to Google's consent screen; Auth.js handles the callback.
  await signIn("google", { redirectTo: "/dashboard" });
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
