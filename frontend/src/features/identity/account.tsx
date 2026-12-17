"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Dropdown } from "@/components/ui/interactive";
import { Avatar, Button, initials } from "@/components/ui/core";
import { sessionKey, profileKey } from "@/services/providers/mock-identity";
import { useIdentity, identity } from "./session";
import { safeReturn } from "./model";
export function SessionSync() {
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      const s = identity.current();
      if (
        !e.key ||
        e.key === sessionKey ||
        ("account" in s && e.key === profileKey(s.account.key))
      )
        location.reload();
    };
    const resume = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", resume);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", resume);
    };
  }, []);
  return null;
}
export function signOut() {
  identity.end();
  location.replace("/auth/sign-in");
}
export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const s = useIdentity();
  const [error, show] = useState("");
  if (s.state === "loading") return <span className="meta">…</span>;
  if (!("account" in s))
    return (
      <Button
        variant="ghost"
        onClick={() =>
          location.assign(
            "/auth/sign-in?returnTo=" +
              encodeURIComponent(
                safeReturn(location.pathname + location.search),
              ),
          )
        }
      >
        Sign in
      </Button>
    );
  const p = s.account.profile;
  const jump = (label: string, path: string) => ({
    label,
    run: () => location.assign(path),
  });
  const items = [
    jump(p.name + " · Demo · " + (p.active ?? "Setup"), "/auth/verify"),
    jump(
      s.state === "active" ? "Workspace" : "Continue setup",
      s.state === "active" ? "/workspace" : "/onboarding",
    ),
    jump("Profile preview", "/auth/verify"),
    ...(s.state === "active"
      ? [
          jump("Switch workspace role", "/workspace#roles"),
          jump("Preferences preview", "/workspace#preferences"),
          jump("Settings Centre", "/workspace/settings"),
          jump("Notification Centre", "/workspace/notifications"),
        ]
      : []),
    {
      label: "Sign out",
      run: () => {
        try {
          signOut();
        } catch (e) {
          show((e as Error).message);
        }
      },
    },
  ];
  return (
    <>
      <Dropdown
        trigger={
          <Button
            aria-label={
              "Demo account menu · " +
              initials(p.name) +
              (compact ? "" : " Demo · " + (p.active ?? "Setup")) +
              " · " +
              p.name
            }
            variant="ghost"
            className="px-1"
          >
            <Avatar name={p.name} />{" "}
            {!compact && (
              <span className="max-w-32 truncate text-sm">
                Demo · {p.active ?? "Setup"}
              </span>
            )}
            <ChevronDown />
          </Button>
        }
        items={items}
      />
      {error && <span role="alert">{error}</span>}
    </>
  );
}
export function WorkflowGate({ children }: { children: React.ReactNode }) {
  const s = useIdentity();
  if (
    s.state === "out" ||
    (s.state === "active" && s.account.grants.includes("proposal"))
  )
    return children;
  if (s.state === "loading") return <p role="status">Loading sandbox…</p>;
  return (
    <div className="stack">
      <h1>Sandbox access</h1>
      <p>
        Complete your demonstration setup or sign out to use your guest sandbox.
      </p>
      <Link href={s.state === "incomplete" ? "/onboarding" : "/auth/sign-in"}>
        Continue →
      </Link>
    </div>
  );
}
