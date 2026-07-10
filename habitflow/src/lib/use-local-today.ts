"use client";

import { useSyncExternalStore } from "react";

// The user's local calendar day. Lives client-side on purpose: the server's
// clock (UTC on Vercel) can disagree with the user's wall clock.
function localToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// A "store" that never changes: useSyncExternalStore with a null server
// snapshot gives a client-only value while keeping the server render and
// hydration in agreement.
const emptySubscribe = () => () => {};

/** null during SSR/hydration, the browser's local YYYY-MM-DD after. */
export function useLocalToday(): string | null {
  return useSyncExternalStore(emptySubscribe, localToday, () => null);
}
