"use client";
import { useEffect, useState, createContext, useContext } from "react";
import Link from "next/link";
import { identity } from "../identity/session";
import { createCompany } from "@/services/providers/mock-company";
import type {
  Workspace,
  CompanyService,
  Command,
} from "@/services/contracts/company";
import "./company.css";
export const root = "/workspace/company";
export const CompanyContext = createContext<{
  board: Workspace;
  run: (a: Command) => boolean;
} | null>(null);
export function useBoard() {
  return useContext(CompanyContext)!;
}
export function Jump({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}) {
  return <Link href={root + (to ? "/" + to : "")}>{children} ↗</Link>;
}
export function useLocal<T>(read: (api: CompanyService) => T) {
  const [initial] = useState(() => {
    try {
      const api = createCompany(
        localStorage,
        identity,
        process.env.NODE_ENV === "development",
      );
      return { api, data: read(api) };
    } catch {
      return null;
    }
  });
  const [data, set] = useState<T | null>(initial?.data ?? null),
    [message, say] = useState("");
  useEffect(() => {
    function reload() {
      location.reload();
    }
    function restore(e: PageTransitionEvent) {
      if (e.persisted) reload();
    }
    window.addEventListener("storage", reload);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("storage", reload);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  function act(fn: (api: CompanyService) => T) {
    try {
      set(fn(initial!.api));
      say("Saved locally");
      return true;
    } catch {
      set(null);
      return false;
    }
  }
  return { data, act, message };
}
export function Failure() {
  return (
    <section role="alert">
      <h2>Access unavailable</h2>
      <p>
        Check your role, membership, input and current consent. Local records
        may have changed.
      </p>
      <div className="row">
        <Link href="/workspace">Workspace</Link>
        <button onClick={() => location.reload()}>Reload</button>
      </div>
    </section>
  );
}
export function Weave() {
  return (
    <div aria-hidden className="co-weave">
      {Array.from({ length: 26 }, (_, i) => (
        <i
          key={i}
          style={{
            transform:
              "rotate(" + i * 5 + "deg) scale(" + (1 - i * 0.022) + ")",
          }}
        />
      ))}
    </div>
  );
}
