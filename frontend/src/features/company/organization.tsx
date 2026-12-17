"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { blankOrganization, trial } from "@/mocks/company";
import type { Organization } from "@/services/contracts/company";
import { Jump, useBoard, useLocal, Weave } from "./shared";
const labels = {
  name: "Display name",
  industry: "Industry",
  size: "Company size range",
  technology: "Technical interests",
  goals: "Recruitment objectives",
  sponsorship: "Sponsorship objectives",
  region: "General region (optional)",
  website: "HTTPS homepage (optional)",
};
const keys = Object.keys(labels) as (keyof typeof labels)[];
function Profile({ p }: { p: Organization }) {
  return (
    <article>
      <small>Self-reported · {p.published ? "Public" : "Private"}</small>
      {keys.map(
        (k) =>
          p[k] && (
            <div className="co-line" key={k}>
              <small>{labels[k]}</small>
              {p[k]}
            </div>
          ),
      )}
    </article>
  );
}
function Published({ id }: { id: string }) {
  const { data } = useLocal((api) => api.published(id));
  return (
    <div className="wrap co py-8">
      <h1>{data?.name ?? "Organization unavailable"}</h1>
      {data && <Profile p={data} />}
      <Link href="/business">For companies</Link>
    </div>
  );
}
const subscribe = () => () => {};
export function PublicOrg({ id }: { id: string }) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return ready ? (
    <Published id={id} />
  ) : (
    <p role="status">Checking publication…</p>
  );
}
export function Setup({ intro }: { intro: boolean }) {
  const { board: b, run } = useBoard(),
    [p, set] = useState(b.profile ?? blankOrganization),
    [step, next] = useState(intro ? 0 : 1);
  if (b.seat !== "Owner")
    return b.profile ? (
      <Profile p={b.profile} />
    ) : (
      <p>Owner access required.</p>
    );
  return (
    <>
      <small>
        Step {step + 1} / 3 · {b.label}
      </small>
      {step === 0 ? (
        <section className="co-hero">
          <Weave />
          <h2>Build your company presence.</h2>
          <p>
            Describe the team, choose publication and review. Use fictional
            details only. Membership and verification are assigned separately.
          </p>
          <button onClick={() => next(1)}>Begin profile</button>
        </section>
      ) : step === 1 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            next(2);
          }}
        >
          <p>
            Plain text, 2–100 characters. No contact information. Public
            profiles show every field.
          </p>
          <div className="co-grid">
            {keys.map((k) => (
              <label key={k}>
                {labels[k]}
                <input
                  value={p[k]}
                  required={!["region", "website"].includes(k)}
                  minLength={k === "region" ? 0 : 2}
                  maxLength={100}
                  type={k === "website" ? "url" : "text"}
                  onChange={(e) => set({ ...p, [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <label className="row">
            <input
              type="checkbox"
              checked={p.published}
              onChange={(e) => set({ ...p, published: e.target.checked })}
            />
            Publish organization locally
          </label>
          <button>Review profile</button>
          {b.profile?.published && (
            <Link href={"/companies/" + b.id}>Public profile ↗</Link>
          )}
        </form>
      ) : (
        <>
          <Profile p={p} />
          <p>
            I agree to respect developer consent, avoid unsolicited repeat
            contact and keep personal details private.
          </p>
          <div className="row">
            <button onClick={() => next(1)}>Edit profile</button>
            <button
              onClick={() => {
                if (run({ kind: "Profile", profile: p, confirmed: true }))
                  next(1);
              }}
            >
              Agree and save profile
            </button>
          </div>
        </>
      )}
    </>
  );
}
export function Preview({ page }: { page: string }) {
  if (page === "opportunities")
    return (
      <section>
        <small>Simulated sponsorship · attribution restricted</small>
        <h2>No attributable opportunities</h2>
        <p>
          Existing drafts, consent decisions, funded listings and settlements
          belong to the Funder workflow. No record carries supported company
          ownership. Personal funding stays outside organization totals,
          including funding by members.
        </p>
        <p>
          Switch to an independently authorized Funder role for personal
          proposals, participation and refunds. Repository approval and
          simulated funding remain separate.
        </p>
        <Link href="/workspace">Switch role ↗</Link>
        <Link href="/workspace/funder">Funder dashboard ↗</Link>
      </section>
    );
  return (
    <section className="co-hero">
      <Weave />
      <small>Future concept · inactive</small>
      <h2>{trial.title}</h2>
      <p>{trial.objective}</p>
      <p>{trial.deliverables}</p>
      {page === "trials" ? (
        <>
          <h3>{trial.duration}</h3>
          <p>
            Separate agreement, compensation policy and explicit developer
            consent required. No enrollment or payment.
          </p>
          <Jump to="evaluation">Review criteria</Jump>
        </>
      ) : (
        <>
          <p>{trial.review}</p>
          <p>
            Published contribution context and learning can inform questions.
            Neither establishes employment suitability. No score or hiring
            decision.
          </p>
          <Jump to="trials">Trial outline</Jump>
        </>
      )}
    </section>
  );
}
