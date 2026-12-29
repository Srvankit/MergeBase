import { AccountMenu } from "./account";
import { Button } from "@/components/ui/core";

import { useState } from "react";
import { identity } from "./session";
import type { Connection, Account } from "@/services/contracts/identity";
import { Entry, Hero as IdentityHero } from "./entry";
export { Circuit } from "./entry";
export function Frame({
  children,
  account = false,
}: {
  children: React.ReactNode;
  account?: boolean;
}) {
  return <Entry account={account && <AccountMenu compact />}>{children}</Entry>;
}
export function Hero({
  children,
  tag = "IDENTITY / 01",
}: {
  children: React.ReactNode;
  tag?: string;
}) {
  return (
    <IdentityHero tag={tag} label="◇ LOCAL DEMONSTRATION">
      {children}
    </IdentityHero>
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
