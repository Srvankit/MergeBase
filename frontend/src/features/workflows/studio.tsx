"use client";
import { WorkflowGate } from "../identity/account";
import { identity } from "../identity/session";
import Link from "next/link";

import { useState, useEffect, useCallback } from "react";
import { CircleCheck, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/core";
import { AlertDialog } from "@/components/ui/interactive";
import { modes } from "@/services/contracts/marketplace";
import {
  outcomes,
  type Draft,
  type RequestInput,
  type Outcome,
  type Receipt,
  type Saved,
} from "@/services/contracts/workflows";
import { workflows as service, due } from "@/services/providers/mock-workflows";
import { blank, policy, validateRequest } from "./policy";
import { Specification, Price, Diagram } from "./common";
import { Editor, Field, Picker, type Errors } from "./editor";
const steps = [
  "Repository & issue",
  "Specification",
  "Requirements",
  "Competition",
  "Reward & deadline",
  "Maintainer consent",
  "Review",
  "Sandbox funding",
  "Confirmation",
];
function useLocationQuery() {
  const [query, set] = useState<URLSearchParams>();
  useEffect(() => {
    void Promise.resolve().then(() =>
      set(new URLSearchParams(location.search)),
    );
  }, []);
  return query;
}
function focus(id = "step") {
  requestAnimationFrame(() => {
    const target =
      document.getElementById(id) ?? document.getElementById("step");
    target?.focus();
    target?.scrollIntoView({ block: "center" });
  });
}
function Faults({ errors }: { errors: Errors }) {
  return Object.keys(errors).length ? (
    <div role="alert" className="fault stack">
      {Object.entries(errors).map(([k, v]) => (
        <button
          key={k}
          className="text-left underline"
          onClick={() => focus(k)}
        >
          {v}
        </button>
      ))}
    </div>
  ) : null;
}
function RecoveryGate({ children }: { children: React.ReactNode }) {
  const query = useLocationQuery();
  return (
    <WorkflowGate>
      {query && service.needsRecovery() ? (
        <section className="stack" role="alert">
          <h1>Workflow history needs recovery</h1>
          <p>
            Some local records could not be validated. Draft and funding changes
            are blocked to preserve the original history.
          </p>
          <p>
            Keep this browser profile intact. Restore a trusted backup and
            reload, or use a separate browser profile for a new simulation.
          </p>
          <Link href="/marketplace">Browse marketplace</Link>
        </section>
      ) : (
        children
      )}
    </WorkflowGate>
  );
}
export function Wizard() {
  return (
    <RecoveryGate>
      <WizardContent />
    </RecoveryGate>
  );
}
function WizardContent() {
  const query = useLocationQuery();
  if (!query) return <p role="status">Preparing studio…</p>;
  const id = query.get("draft"),
    saved = service.drafts().find((x) => x.draft.id === id);
  const receipt = id ? service.receipt(id) : undefined;
  if (receipt) return <Studio receipt={receipt} issue={null} />;
  if (id && !saved) return <h1>Draft unavailable</h1>;
  return <Studio saved={saved} issue={query.get("issue")} />;
}
function Studio({
  saved,
  issue,
  receipt,
}: {
  receipt?: Receipt;
  saved?: Saved;
  issue: string | null;
}) {
  const [d, set] = useState<Draft>(() => {
    if (receipt) return receipt.draft;
    if (saved) return saved.draft;
    const s = service.sources().find((x) => x.id === issue);
    return {
      ...blank(crypto.randomUUID()),
      ...(s && {
        issue: s.id,
        language: s.language,
        tech: s.tech,
        difficulty: s.difficulty,
      }),
    };
  });
  const [step, setStep] = useState(() => {
    if (receipt) return 9;
    let i = 1;
    while (
      i < (saved?.step ?? 1) &&
      !Object.keys(service.validate(d, i)).length
    )
      i++;
    return i;
  });
  const [errors, report] = useState<Errors>({}),
    [stamp, stampAt] = useState(saved?.saved),
    [accepted, accept] = useState(false),
    [result, finish] = useState<Receipt | undefined>(receipt),
    [outcome, scenario] = useState<Outcome>("confirmed");
  const source = service.sources().find((s) => s.id === d.issue);
  function patch(change: Partial<Draft>) {
    set({ ...d, ...change });
    accept(false);
    report({});
  }
  const save = useCallback(
    (n: number) => {
      try {
        const record = service.save(d, n);
        stampAt(record.saved);
        if (!location.search.includes("draft="))
          history.replaceState(null, "", "?draft=" + d.id);
        return true;
      } catch (e) {
        report({ form: (e as Error).message });
        return false;
      }
    },
    [d],
  );
  useEffect(() => {
    if (result) return;
    const current = identity.capture();
    const timer = setTimeout(() => {
      if (current()) save(step);
    }, 450);
    return () => clearTimeout(timer);
  }, [save, step, result]);
  function go(n: number) {
    if (!save(n)) return;
    report({});
    setStep(n);
    if (n <= 7) accept(false);
    focus();
  }
  function next() {
    const issues = service.validate(d, step);
    if (step >= 7 && !accepted)
      issues.accept = "Confirm the reviewed specification.";
    if (Object.keys(issues).length) {
      report(issues);
      focus(Object.keys(issues)[0]);
      return;
    }
    if (step < 8) {
      go(step + 1);
      return;
    }
    try {
      finish(service.fund(d, accepted ? 1 : 0, outcome));
      setStep(9);
      focus();
    } catch (e) {
      report({ form: (e as Error).message });
    }
  }
  const active = result?.state === "confirmed";
  return (
    <div className="stack">
      <div className="row justify-between">
        <span className="kicker">
          BOUNTY STUDIO / {String(step).padStart(2, "0")} OF 09
        </span>
        {!result && (
          <small role="status" key={stamp} className="enter">
            {stamp
              ? "Saved on device · " + new Date(stamp).toLocaleString()
              : "Local draft"}
          </small>
        )}
      </div>
      <div
        role="progressbar"
        aria-label="Creation progress"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={9}
        className="meter"
      >
        {steps.map((s, i) => (
          <span key={s} data-done={i < step} />
        ))}
      </div>
      <div className="flow-grid">
        <section key={step} className="well stack enter">
          <h1 id="step" tabIndex={-1}>
            {steps[step - 1]}
          </h1>
          <Faults errors={errors} />
          {step <= 6 && (
            <Editor
              step={step}
              d={d}
              patch={patch}
              source={source}
              errors={errors}
            />
          )}
          {step === 6 &&
            source &&
            identity.scope().funder &&
            process.env.NODE_ENV === "development" &&
            ["Required", "Pending"].includes(service.consent(source)) && (
              <button
                type="button"
                className="action"
                onClick={() => {
                  try {
                    if (save(6)) {
                      service.propose(d);
                      location.assign("/workspace/funder/drafts");
                    }
                  } catch (e) {
                    report({ form: (e as Error).message });
                  }
                }}
              >
                Send v1 for simulated consent
              </button>
            )}
          {step === 7 && source && (
            <>
              <p>
                {source.repo.fullName} #{source.issue.number} · Consent{" "}
                {service.consent(source)}
              </p>
              <h2>{d.title}</h2>
              <Specification s={d} />
              <p>
                {modes[d.mode]} ·{" "}
                {d.mode === "limited-competition"
                  ? d.slots
                  : d.mode === "exclusive-assignment"
                    ? 1
                    : "Unlimited"}{" "}
                places · Active limits {policy.limits.join("/")} · Verified
                participants only. Deadline {due(d.duration)}. Competition locks
                at activation.
              </p>
              <div className="row">
                {steps.slice(0, 6).map((s, i) => (
                  <Button
                    key={s}
                    size="sm"
                    variant="outline"
                    onClick={() => go(i + 1)}
                  >
                    Edit {s}
                  </Button>
                ))}
              </div>
              <label className="row">
                <input
                  id="accept"
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => accept(e.target.checked)}
                />
                I confirm specification v1 and the funding breakdown.
              </label>
            </>
          )}
          {step === 8 && (
            <>
              <p>
                Sandbox only · No payment information or funds are collected.
              </p>
              <code>SIM-{d.id}</code>
              <p>✓ Reviewed v1 · ✓ Maintainer approval · ✓ Issue available</p>
              <label>
                Mock provider response
                <select
                  value={outcome}
                  onChange={(e) => scenario(e.target.value as Outcome)}
                >
                  {outcomes.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <p>
                Only a confirmed response activates the simulated bounty.
                Pending and unknown results require reconciliation.
              </p>
            </>
          )}
          {result && (
            <>
              <div className="seal">
                {active ? <CircleCheck /> : <GitBranch />}
              </div>
              <h2>
                {active
                  ? "Simulated bounty activated"
                  : "Funding " + result.state + " · inactive"}
              </h2>
              <p>{result.reference}</p>
              {identity.scope().funder && (
                <a
                  href={
                    "/workspace/funder/" +
                    (active
                      ? "bounties/" + result.id
                      : "transactions/fund-" + result.reference)
                  }
                >
                  Open Funder {active ? "management" : "receipt"} →
                </a>
              )}
              <b>{d.title} · v1</b>
              <p>{d.solution}</p>
              {active ? (
                <a
                  className="action"
                  data-look="primary"
                  href={"/bounties/" + result.id}
                >
                  View created bounty
                </a>
              ) : (
                <p>
                  {result.state === "failed"
                    ? "No activation. Start a fresh draft to retry."
                    : "Await provider review. Do not retry this transaction."}
                </p>
              )}
              <a href="/marketplace">Return to marketplace →</a>
            </>
          )}
          {!result && (
            <div className="row justify-between cut">
              {step > 1 && (
                <Button variant="outline" onClick={() => go(step - 1)}>
                  Back
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={() => {
                  if (save(step)) location.assign("/bounties/drafts");
                }}
              >
                Save &amp; exit
              </Button>
              <Button onClick={next}>
                {step === 8 ? "Simulate funding" : "Continue"}
              </Button>
            </div>
          )}
        </section>
        <aside className="well stack etched">
          <div className="kicker">LIVE PREVIEW · V1</div>
          <small>
            {source
              ? source.repo.fullName + " #" + source.issue.number
              : "Select a repository"}
          </small>
          <h2>{d.title || source?.title || "Your next contribution"}</h2>
          <p>
            {d.problem ||
              source?.description ||
              "Pick an open issue to start a structured brief."}
          </p>
          {step >= 4 && (
            <Diagram
              mode={d.mode}
              capacity={
                d.mode === "open-race"
                  ? null
                  : d.mode === "exclusive-assignment"
                    ? 1
                    : d.slots
              }
            />
          )}
          {step >= 5 ? (
            <Price value={d.reward} />
          ) : (
            <ol className="track">
              {steps.map((s, i) => (
                <li key={s} aria-current={i + 1 === step ? "step" : undefined}>
                  {s}
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </div>
  );
}
export function Drafts() {
  return (
    <RecoveryGate>
      <DraftsContent />
    </RecoveryGate>
  );
}
function DraftsContent() {
  const query = useLocationQuery(),
    [, refresh] = useState(0),
    [error, show] = useState("");
  const drafts = query ? service.drafts() : [];
  return (
    <div className="stack">
      <h1>Local drafts</h1>
      <p>
        On this browser only · {policy.maxDrafts} drafts maximum. Never enter
        secrets.
      </p>
      <Link href="/bounties/create">+ Create bounty</Link>
      {error && <p role="alert">{error}</p>}
      {query && !drafts.length && <p>No drafts yet.</p>}
      {drafts.map(({ draft: d, step, saved }) => (
        <section key={d.id} className="well stack">
          <small>
            {steps[step - 1]} · {new Date(saved).toLocaleString()}
          </small>
          <h2>{d.title || d.issue || "Untitled bounty"}</h2>
          <div className="row">
            <a
              className="action"
              data-look="primary"
              href={"/bounties/create?draft=" + d.id}
            >
              Resume draft
            </a>
            <AlertDialog
              title="Delete local draft?"
              trigger={<Button variant="outline">Delete</Button>}
              onConfirm={() => {
                try {
                  service.remove(d.id);
                  refresh((n) => n + 1);
                } catch (e) {
                  show((e as Error).message);
                }
              }}
            >
              This cannot be undone.
            </AlertDialog>
          </div>
        </section>
      ))}
    </div>
  );
}
export function RequestForm() {
  return (
    <RecoveryGate>
      <RequestFormContent />
    </RecoveryGate>
  );
}
function RequestFormContent() {
  const q = useLocationQuery();
  return q ? <Proposal issue={q.get("issue") ?? ""} /> : <p>Loading…</p>;
}
function Proposal({ issue }: { issue: string }) {
  const [r, set] = useState<RequestInput>({
      issue,
      why: "",
      impact: "",
      reward: "",
    }),
    [errors, report] = useState<Errors>({}),
    [review, toggle] = useState(false),
    [id, done] = useState("");
  const source = service
    .sources()
    .find((s) => s.kind === "discover" && s.id === r.issue);
  function submit() {
    const issues = validateRequest(r);
    if (!source) issues.issue = "Choose a discovered issue.";
    if (Object.keys(issues).length) {
      report(issues);
      focus(Object.keys(issues)[0]);
      return;
    }
    report({});
    if (!review) {
      toggle(true);
      focus();
      return;
    }
    try {
      done(service.request(r));
      focus();
    } catch (e) {
      report({ form: (e as Error).message });
    }
  }
  return (
    <div className="flow-grid">
      <div className="stack well enter">
        <span className="kicker">
          COMMUNITY / {review ? "REVIEW" : "PROPOSAL"}
        </span>
        <h1 id="step" tabIndex={-1}>
          {id
            ? "Simulated request submitted"
            : review
              ? "Review request"
              : "Request funding"}
        </h1>
        <Faults errors={errors} />
        {id ? (
          <a href={"/requests/" + id}>View request →</a>
        ) : (
          <>
            {review ? (
              <>
                <h2>{source?.title}</h2>
                <p>{r.why}</p>
                <p>Impact · {r.impact}</p>
                <Button variant="outline" onClick={() => toggle(false)}>
                  Edit
                </Button>
              </>
            ) : (
              <>
                <Picker
                  selected={source}
                  choose={(s) => set({ ...r, issue: s.id })}
                  errors={errors}
                  request
                />
                {(["why", "impact", "reward"] as const).map((k, i) => (
                  <Field
                    key={k}
                    name={k}
                    errors={errors}
                    value={r[k]}
                    label={
                      [
                        "Why fund this issue?",
                        "Expected impact",
                        "Suggested reward · USD (optional)",
                      ][i]!
                    }
                    change={(v) => set({ ...r, [k]: v })}
                    multi={k !== "reward"}
                  />
                ))}
              </>
            )}
            <Button onClick={submit}>
              {review ? "Submit simulated request" : "Review request"}
            </Button>
          </>
        )}
      </div>
      <aside className="stack well etched">
        <span className="kicker">UNFUNDED · SIMULATED</span>
        <h2>{source?.repo.fullName || "Community interest"}</h2>
        <strong className="figure">
          {r.reward ? "USD " + r.reward : "Open amount"}
        </strong>
        <p>
          Suggested only. No deposits, crowdfunding, approval or activation. One
          local request per issue.
        </p>
      </aside>
    </div>
  );
}
