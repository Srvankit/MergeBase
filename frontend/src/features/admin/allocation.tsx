"use client";
import { useSyncExternalStore } from "react";
import { allocationTime } from "./controls";
import { identity } from "@/services/providers/mock-identity";

function subscribe(f: () => void) {
  window.addEventListener("storage", f);
  return () => window.removeEventListener("storage", f);
}
function visible() {
  try {
    const a = identity.current();
    return (
      a.state === "active" &&
      allocationTime(
        localStorage,
        a.account,
        process.env.NODE_ENV === "development",
      ) !== undefined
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
