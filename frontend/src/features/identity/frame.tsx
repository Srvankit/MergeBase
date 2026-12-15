import { Logo } from "@/components/shared/logo";
import { ThemePicker } from "@/components/layout/theme";
import { AccountMenu } from "./account";
import { Button } from "@/components/ui/core";
import Link from "next/link";
import { useState } from "react";
import { identity } from "./session";
import type { Connection, Account } from "@/services/contracts/identity";
export function Circuit({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={compact ? "orbit short" : "orbit"}
      viewBox="0 0 480 320"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i} style={{ animationDelay: i * 70 + "ms" }}>
          <path
            d={
              "M-15 " +
              (44 + i * 58) +
              " H" +
              (58 + i * 12) +
              " Q" +
              (90 + i * 12) +
              " " +
              (44 + i * 58) +
              " 171 160 H308 Q362 160 405 " +
              (44 + i * 58) +
              " H500"
            }
            stroke="currentColor"
            opacity={i === 2 ? 1 : 0.55}
            strokeWidth="1.7"
          />
          <circle
            cx={44 + i * 10}
            cy={44 + i * 58}
            r={i === 2 ? 7 : 4}
            fill="var(--surface)"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="430" cy={44 + i * 58} r="4" fill="currentColor" />
        </g>
      ))}
      {[100, 81, 61].map((r) => (
        <circle
          key={r}
          cx="240"
          cy="160"
          r={r}
          opacity=".33"
          stroke="currentColor"
          strokeDasharray={r === 81 ? "3 7" : "none"}
        />
      ))}
      <rect
        x="194"
        y="114"
        width="92"
        height="92"
        rx="26"
        fill="var(--surface)"
        stroke="currentColor"
      />
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        <path d="M224 142 V160 Q224 170 240 176 V187 M256 142 V160 Q256 170 240 176 M240 130 V176" />
        {[224, 240, 256].map((x) => (
          <circle
            cx={x}
            cy={x === 240 ? 130 : 142}
            r="4"
            key={x}
            fill="var(--surface)"
          />
        ))}
      </g>
    </svg>
  );
}
export function Frame({
  children,
  account = false,
}: {
  children: React.ReactNode;
  account?: boolean;
}) {
  return (
    <div className="id-page">
      <header className="wrap row justify-between py-5">
        <Link href="/">
          <Logo compact />
        </Link>
        <div className="row">
          <ThemePicker />
          {account && <AccountMenu compact />}
        </div>
      </header>
      <main className="wrap id-main">{children}</main>
    </div>
  );
}
export function Hero({
  children,
  tag = "IDENTITY / 01",
}: {
  children: React.ReactNode;
  tag?: string;
}) {
  return (
    <div className="entry-grid appear">
      <aside className="illustration">
        <div className="mono-id">{tag}</div>
        <Circuit />
        <div>
          <h2>
            One identity.
            <br />
            Many ways to <em>contribute.</em>
          </h2>
          <p>Learn a stack, take on a challenge or help a project thrive.</p>
        </div>
      </aside>
      <section className="stack id-form">
        <div className="mono-id">◇ LOCAL DEMONSTRATION</div>
        {children}
      </section>
    </div>
  );
}
export function Preview({ a }: { a: Account }) {
  return (
    <div className="id-panel stack">
      <h2>Verification preview</h2>
      {Object.entries({
        Account: a.status === "restricted" ? "Restricted" : "Demonstration",
        Email: a.verification.email,
        GitHub: a.connection,
        Repository: a.verification.repository,
        Company: a.verification.company,
        Financial: a.verification.financial,
      }).map(([label, state]) => (
        <div key={label} className="row justify-between id-line">
          <span>{label}</span>
          <small>{state}</small>
        </div>
      ))}
      <p>
        All states are fictional. No repository, company or payment authority.
      </p>
    </div>
  );
}
export function ConnectionPreview({ a }: { a?: Account }) {
  const [status, set] = useState<Connection>(a?.connection ?? "Disconnected"),
    [error, show] = useState("");
  function connect(next: Connection) {
    try {
      if (!a && next === "Connected") identity.start("ada");
      if (a || next === "Connected") identity.connect(next);
      set(next);
    } catch (e) {
      show((e as Error).message);
    }
  }
  return (
    <div className="stack">
      <p>
        Preview matching contributions and discovering public repositories.
        Illustrative permissions include public profile and repository metadata.
        No OAuth exchange, account verification or repository approval occurs.
      </p>
      <div key={status} role="status" className="id-panel appear">
        <b>GitHub · {status}</b>
        <p>
          {status === "Connected"
            ? "Fictional connection only · @" + (a?.github?.login ?? "ada-demo")
            : status === "Failed"
              ? "Preview failed. Try again."
              : status === "Cancelled"
                ? "No connection made."
                : "Nothing connected."}
        </p>
      </div>
      {error && <span role="alert">{error}</span>}
      {status === "Connected" ? (
        <Button variant="outline" onClick={() => connect("Disconnected")}>
          Disconnect preview
        </Button>
      ) : (
        <>
          <Button onClick={() => connect("Connected")}>
            Simulate connection
          </Button>
          <div className="row">
            <Button variant="outline" onClick={() => connect("Failed")}>
              Preview failure
            </Button>
            <Button variant="ghost" onClick={() => connect("Cancelled")}>
              Cancel connection
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
