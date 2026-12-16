"use client";
import Link from "next/link";
import { useState } from "react";
import { GitBranch, ArrowRight } from "lucide-react";
import { Avatar, Button } from "@/components/ui/core";
import { identity, useIdentity } from "./session";
import { Frame, Hero, ConnectionPreview, Preview } from "./frame";
import { signOut } from "./account";
import { initial, profileErrors, safeReturn, sessionReturn } from "./model";
import type { Demo, Session } from "@/services/contracts/identity";
export function AccessRequired({
  session: s,
  target,
}: {
  session: Session;
  target: string;
}) {
  const loading = s.state === "loading",
    expired = s.state === "expired",
    restricted = s.state === "restricted",
    error = s.state === "error",
    setup = s.state === "incomplete";
  const [failure, show] = useState("");
  return (
    <Frame>
      <Hero tag="ACCESS / DEMO">
        <h1>
          {loading
            ? "Loading session…"
            : expired
              ? "Demo session expired"
              : restricted
                ? "Restricted account"
                : error
                  ? "Session unavailable"
                  : setup
                    ? "Complete your setup"
                    : "Demo session required"}
        </h1>
        {!loading && (
          <>
            <p>
              {restricted
                ? "This fictional account cannot enter a workspace."
                : error
                  ? "Local session data could not be read. Reset the session to retry."
                  : "Your local drafts and saved opportunities stay in their original space."}
            </p>
            {setup ? (
              <Link
                className="action"
                data-look="primary"
                href={
                  "/onboarding?returnTo=" +
                  encodeURIComponent(safeReturn(target))
                }
              >
                Resume onboarding
              </Link>
            ) : restricted || error ? (
              <Button
                onClick={() => {
                  try {
                    signOut();
                  } catch (e) {
                    show((e as Error).message);
                  }
                }}
              >
                {error ? "Reset demo session" : "Sign out"}
              </Button>
            ) : (
              <Link
                className="action"
                data-look="primary"
                href={
                  "/auth/sign-in?returnTo=" +
                  encodeURIComponent(safeReturn(target))
                }
              >
                Sign in
              </Link>
            )}
            {failure && <span role="alert">{failure}</span>}
            <Link href="/marketplace">Browse public opportunities →</Link>
          </>
        )}
      </Hero>
    </Frame>
  );
}
export function Auth({ screen, target }: { screen: string; target: string }) {
  const s = useIdentity(),
    a = "account" in s ? s.account : undefined;
  const [name, setName] = useState("River Chen"),
    [handle, setHandle] = useState("river-demo"),
    [errors, report] = useState<Record<string, string>>({}),
    [recovery, show] = useState("Request");
  if (s.state === "loading" || s.state === "restricted" || s.state === "error")
    return <AccessRequired session={s} target={target} />;
  const dest = safeReturn(target),
    query = "?returnTo=" + encodeURIComponent(dest);
  function resume() {
    location.replace(
      identity.current().state === "active"
        ? sessionReturn(dest, identity.current())
        : "/onboarding" + query,
    );
  }
  function start(key: Demo) {
    try {
      if (key === "studio" && !identity.hasRegistration()) {
        location.assign("/auth/sign-up" + query);
        return;
      }
      identity.start(key);
      resume();
    } catch (e) {
      report({ form: (e as Error).message });
    }
  }
  function register() {
    const faults = profileErrors(initial(name, handle));
    report(faults);
    if (Object.keys(faults).length) return;
    try {
      identity.register(name, handle);
      resume();
    } catch (e) {
      report({ form: (e as Error).message });
    }
  }
  if (screen === "verify" && !a)
    return <AccessRequired session={s} target="/workspace" />;
  return (
    <Frame account={!!a}>
      <Hero>
        {errors.form && <span role="alert">{errors.form}</span>}
        {screen === "verify" && a ? (
          <>
            <h1>{a.profile.name}</h1>
            <p>
              @{a.profile.handle} · {a.profile.headline}
            </p>
            <p>{a.profile.bio}</p>
            <Preview a={a} />
            <Link href="/auth/connect-github">GitHub connection preview →</Link>
            <Link href="/workspace">Workspace →</Link>
          </>
        ) : screen === "connect-github" ? (
          <>
            <h1>Connect GitHub</h1>
            {!a && <p>Connecting starts Ada’s fictional demo.</p>}
            <ConnectionPreview a={a} />
            <Link
              href={
                a
                  ? s.state === "active"
                    ? sessionReturn(dest, s)
                    : "/onboarding" + query
                  : "/auth/sign-in" + query
              }
            >
              {a ? "Continue" : "Back to sign in"} →
            </Link>
          </>
        ) : screen === "recovery" ? (
          <>
            <h1>Recover access</h1>
            <p>
              Rehearse recovery with a fictional profile. No email or reset link
              will be sent.
            </p>
            <div className="id-panel appear" key={recovery} role="status">
              {recovery === "Request"
                ? "Demo · Ada Vale"
                : recovery === "Instructions"
                  ? "Instructions preview · Follow a recovery link from your inbox, then review your sessions. No link was generated."
                  : recovery === "Expired"
                    ? "Recovery request expired. Start a fresh preview."
                    : "Preview interrupted. Try again."}
            </div>
            <Button onClick={() => show("Instructions")}>
              {recovery === "Request"
                ? "Preview recovery instructions"
                : "Retry recovery preview"}
            </Button>
            <div className="row">
              <Button variant="outline" onClick={() => show("Expired")}>
                Preview expiry
              </Button>
              <Button variant="ghost" onClick={() => show("Error")}>
                Preview error
              </Button>
            </div>
            <Link href={"/auth/sign-in" + query}>Back to sign in →</Link>
          </>
        ) : a ? (
          <>
            <h1>Welcome, {a.profile.name}</h1>
            <p>Local demonstration session</p>
            <Button onClick={resume}>Continue</Button>
            <Button variant="outline" onClick={signOut}>
              Sign out
            </Button>
          </>
        ) : screen === "sign-up" ? (
          <>
            <h1>Create a demo profile</h1>
            <p>
              Use fictional details only. One registration slot is stored on
              this device.
            </p>
            {(["name", "handle"] as const).map((k) => (
              <div key={k}>
                <label htmlFor={k}>
                  {k === "name" ? "Display name" : "Demo username"}
                </label>
                <input
                  autoComplete="off"
                  id={k}
                  value={k === "name" ? name : handle}
                  maxLength={k === "name" ? 50 : 24}
                  onChange={(e) =>
                    (k === "name" ? setName : setHandle)(e.target.value)
                  }
                  aria-invalid={!!errors[k]}
                  aria-describedby={k + "-hint"}
                />
                <small id={k + "-hint"} role="alert">
                  {errors[k]}
                </small>
              </div>
            ))}
            <Button onClick={register}>
              Create demo &amp; start setup <ArrowRight />
            </Button>
            <p>Optional GitHub preview during setup.</p>
            <Link href={"/auth/sign-in" + query}>
              Already have a demo? Sign in →
            </Link>
          </>
        ) : (
          <>
            <h1>Welcome back.</h1>
            <p>
              Pick up where you left off. No real credentials, accounts or
              GitHub requests.
            </p>
            <Link
              className="action"
              data-look="primary"
              href={"/auth/connect-github" + query}
            >
              <GitBranch /> Continue with GitHub · preview
            </Link>
            <div className="mono-id id-line">OR CHOOSE A FICTIONAL PROFILE</div>
            {(["ada", "lin", "studio"] as const).map((key, i) => (
              <button
                key={key}
                className="account-option"
                onClick={() => start(key)}
              >
                <Avatar name={["Ada Vale", "Lin Park", "Studio"][i]!} />
                <span>
                  {["Ada Vale", "Lin Park", "Local studio"][i]}
                  <small>
                    {
                      [
                        "Contributor demo",
                        "Multi-role demo",
                        identity.hasRegistration()
                          ? "Resume local registration"
                          : "Start a local registration",
                      ][i]
                    }
                  </small>
                </span>
                <ArrowRight />
              </button>
            ))}
            <div className="row justify-between">
              <Link href={"/auth/sign-up" + query}>Create a demo</Link>
              <Link href={"/auth/recovery" + query}>Recover access</Link>
            </div>
            {process.env.NODE_ENV === "development" && (
              <details>
                <summary>Development scenarios</summary>
                <Button variant="outline" onClick={() => start("restricted")}>
                  Restricted account
                </Button>
              </details>
            )}
          </>
        )}
      </Hero>
    </Frame>
  );
}
