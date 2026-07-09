import type { DefaultSession } from "next-auth";

// Auth.js's default Session type has no user id; we add it in the session
// callback, so widen the type to match.
declare module "next-auth" {
  interface Session {
    user: { id: string } & DefaultSession["user"];
  }
}
