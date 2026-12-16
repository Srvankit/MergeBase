"use client";
import { useSyncExternalStore } from "react";
import { history, key } from "./controls";
import { identity } from "@/services/providers/mock-identity";
import { specimen } from "@/mocks/admin";
function subscribe(f: () => void) {
  window.addEventListener("storage", f);
  return () => window.removeEventListener("storage", f);
}
function visible() {
  try {
    const a = identity.current();
    return (
      process.env.NODE_ENV === "development" &&
      a.state === "active" &&
      ((a.account.key === specimen.owner &&
        a.account.profile.active === "Funder") ||
        (a.account.key === specimen.author &&
          a.account.profile.active === "Hunter")) &&
      !!localStorage.getItem(key) &&
      history(localStorage).some((e) => e.action === "Authorize settlement")
    );
  } catch {
    return false;
  }
}
export function Allocation() {
  return useSyncExternalStore(subscribe, visible, () => false) ? (
    <p role="status" className="card p-4">
      Separate simulation · SET-901 authorized · $100.00 USD · payout not
      initiated. Excluded from earnings and portfolio totals.
    </p>
  ) : null;
}
