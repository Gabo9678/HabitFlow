import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // The adapter persists OAuth users and their linked accounts in Postgres.
  // Sessions still use JWT (below), so no Session table is involved.
  adapter: PrismaAdapter(prisma),
  // Credentials logins only work with JWT sessions: the session lives in an
  // encrypted cookie, so no session table and no DB read per request.
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Google({
      // Reads AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET from the environment.
      // "Dangerous" linking is safe for Google specifically: it verifies
      // email ownership, so a Google sign-in may attach to the existing
      // credentials account with the same address.
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        // hashedPassword is null for future OAuth-only accounts; they can't
        // log in with credentials.
        if (!user?.hashedPassword) return null;

        const passwordMatches = await compare(password, user.hashedPassword);
        if (!passwordMatches) return null;

        return { id: user.id, email: user.email };
      },
    }),
  ],
  callbacks: {
    // The user object only exists at sign-in; persist its id into the token
    // so every later request can read it without touching the DB.
    jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      return session;
    },
  },
});
