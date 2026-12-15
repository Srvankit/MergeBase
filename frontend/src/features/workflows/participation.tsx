import { identity } from "../identity/session";
import { useState } from "react";
import { Button } from "@/components/ui/core";
import { Dialog } from "@/components/ui/interactive";
import {
  personas,
  type Actor,
  type Action,
  type Scenario,
} from "@/services/contracts/workflows";
import type { Funded } from "@/services/contracts/marketplace";
import { workflows as service } from "@/services/providers/mock-workflows";
import { Diagram, rules } from "./common";
import { policy } from "./policy";
const labels = {
  claim: "Confirm simulated claim",
  join: "Join queue",
  leave: "Leave queue",
  withdraw: "Withdraw claim",
  accept: "Accept offer",
  offer: "Simulate vacancy & offer",
  expire: "Advance to offer expiry",
};
export function Participation({
  o,
  actor,
  select,
  scenario,
  refresh,
}: {
  o: Funded;
  actor: Actor;
  select: (a: Actor) => void;
  scenario: Scenario;
  refresh: () => void;
}) {
  const result = service.eligibility(o.id, actor, scenario);
  const [ack, setAck] = useState(false),
    [message, setMessage] = useState(""),
    [fail, setFail] = useState(false);
  const queue = service.queue(o.id),
    action = result.action;
  function perform(a: Action) {
    try {
      if (fail) {
        setFail(false);
        setMessage("Simulation interrupted. Retry the action.");
        return;
      }
      service.participate(o.id, actor, a, ack ? 1 : 0, scenario);
      setAck(false);
      setMessage(
        {
          claim: "Claim active · specification v1",
          withdraw: "Claim released",
          join: "Joined queue",
          leave: "Left queue",
          offer: "Offer sent to first participant",
          expire: "Offer expired",
          accept: "Offer accepted · claim active",
        }[a],
      );
      refresh();
    } catch (e) {
      setMessage((e as Error).message);
    }
  }
  const confirm = action === "claim" || action === "accept";
  return (
    <div className="stack">
      <Diagram
        mode={o.bounty.mode}
        capacity={o.capacity}
        count={o.participants}
      />
      <p>{rules[o.bounty.mode]}</p>
      <details>
        <summary>Eligibility &amp; review</summary>
        <p>
          Verified demo account, open deadline, consent and accepted v1
          required. Inactivity limit · {policy.idleDays} days. Active limits by
          tier · {policy.limits.join(" / ")}.{" "}
          {o.capacity !== null &&
            "FIFO demonstration · " + policy.offerHours + " hour offers."}{" "}
          A merge still requires acceptance and settlement checks.
        </p>
      </details>
      {process.env.NODE_ENV === "development" &&
        identity.current().state === "out" && (
          <label>
            Development participant · fictional
            <select
              value={actor}
              onChange={(e) => {
                select(e.target.value as Actor);
                setAck(false);
                setMessage("");
              }}
            >
              {personas.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        )}
      <p className="cut" role="status">
        {result.reason}
      </p>
      <Dialog
        title="Simulated participation"
        onOpenChange={() => setAck(false)}
        trigger={<Button>Review participation</Button>}
      >
        <div className="flow stack">
          <b>{o.title}</b>
          <p>{rules[o.bounty.mode]}</p>
          <p>{result.reason}</p>
          {confirm && (
            <label className="row">
              <input
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
              />
              I accept specification v1 and the competition rules.
            </label>
          )}
          {action && (
            <>
              <Button
                disabled={confirm && !ack}
                onClick={() => perform(action)}
              >
                {labels[action]}
              </Button>
              {action === "accept" && (
                <Button variant="outline" onClick={() => perform("leave")}>
                  Leave queue
                </Button>
              )}
              <label className="row">
                <input
                  type="checkbox"
                  checked={fail}
                  onChange={(e) => setFail(e.target.checked)}
                />
                Simulate one service interruption
              </label>
            </>
          )}
          <span role="status">{message}</span>
        </div>
      </Dialog>
      {identity.scope().participate &&
        queue.length > 0 &&
        scenario === "normal" && (
          <div className="stack cut enter">
            <b>Waiting queue · {queue.length}</b>
            {queue.map((s, i) => (
              <p key={s.actor}>
                {i + 1}. {s.actor} · {s.state}
              </p>
            ))}
            {queue[0]?.state === "waiting" ? (
              <Button variant="outline" onClick={() => perform("offer")}>
                {labels.offer}
              </Button>
            ) : (
              <Button variant="outline" onClick={() => perform("expire")}>
                {labels.expire}
              </Button>
            )}
          </div>
        )}
      {message && (
        <span className="meta" role="status">
          {message}
        </span>
      )}
    </div>
  );
}
