import { useState } from "react";
import { Button } from "@/components/ui/core";
import { levels, modes } from "@/services/contracts/marketplace";
import type { Draft, Source } from "@/services/contracts/workflows";
import { workflows as service, due } from "@/services/providers/mock-workflows";
import { Diagram, Repo, rules } from "./common";
import { policy, fields, lists } from "./policy";
export type Errors = Record<string, string>;
export function Field({
  name,
  label,
  value,
  change,
  errors,
  multi = false,
  limit = policy.maxText,
  hint = "",
  decimal = false,
}: {
  name: string;
  label: string;
  value: string;
  change: (v: string) => void;
  errors: Errors;
  multi?: boolean;
  limit?: number;
  hint?: string;
  decimal?: boolean;
}) {
  const props = {
    id: name,
    value,
    maxLength: limit,
    "aria-invalid": !!errors[name],
    "aria-describedby": name + "-help",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      change(e.target.value),
  };
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      {multi ? (
        <textarea {...props} rows={3} />
      ) : (
        <input {...props} inputMode={decimal ? "decimal" : "text"} />
      )}
      <small id={name + "-help"} className={errors[name] ? "fault" : ""}>
        {errors[name] || hint}
      </small>
    </div>
  );
}
export function Picker({
  selected,
  choose,
  errors,
  request = false,
}: {
  selected?: Source;
  choose: (s: Source) => void;
  errors: Errors;
  request?: boolean;
}) {
  const [repo, setRepo] = useState(""),
    [term, setTerm] = useState("");
  const options = service
    .sources()
    .filter(
      (s) =>
        (!request || s.kind === "discover") &&
        s.repo.fullName.toLowerCase().includes(repo.toLowerCase()) &&
        (s.title + " #" + s.issue.number)
          .toLowerCase()
          .includes(term.toLowerCase()),
    );
  return (
    <div className="stack">
      <div className="pair">
        <label>
          Repository search
          <input
            type="search"
            placeholder="Owner or repository"
            value={repo}
            onChange={(e) => setRepo(e.target.value)}
          />
        </label>
        <label>
          Issue search
          <input
            type="search"
            placeholder="Keywords or #number"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </label>
      </div>
      <div
        role="group"
        id="issue"
        aria-label="Issue results"
        tabIndex={-1}
        className="choices"
      >
        {!options.length && <p>No matching issues</p>}
        {options
          .sort(
            (a, b) =>
              Number(b.kind === "discover") - Number(a.kind === "discover"),
          )
          .map((s) => (
            <button
              key={s.id}
              aria-pressed={selected?.id === s.id}
              onClick={() => choose(s)}
            >
              <small>
                {s.repo.fullName} · #{s.issue.number} /{" "}
                {s.kind === "funded"
                  ? "Active bounty"
                  : service.consent(s) + " consent"}
              </small>
              <b>{s.title}</b>
            </button>
          ))}
      </div>
      {errors.issue && <span className="fault">{errors.issue}</span>}
      {selected && <Repo o={selected} approval={service.consent(selected)} />}
    </div>
  );
}
export function Editor({
  step,
  d,
  patch,
  errors,
  source,
}: {
  step: number;
  d: Draft;
  patch: (p: Partial<Draft>) => void;
  errors: Errors;
  source?: Source;
}) {
  if (step === 1)
    return (
      <Picker
        selected={source}
        choose={(s) =>
          patch({
            issue: s.id,
            tech: s.tech,
            language: s.language,
            difficulty: s.difficulty,
          })
        }
        errors={errors}
      />
    );
  if (step === 2 || step === 3)
    return (
      <>
        {step === 3 && source && (
          <>
            <fieldset id="tech" tabIndex={-1}>
              <legend>Technologies · select all that apply</legend>
              <div className="row">
                {source.tech.map((t) => (
                  <label key={t} className="row">
                    <input
                      type="checkbox"
                      checked={d.tech.includes(t)}
                      onChange={(e) =>
                        patch({
                          tech: e.target.checked
                            ? [...d.tech, t]
                            : d.tech.filter((v) => v !== t),
                        })
                      }
                    />
                    {t}
                  </label>
                ))}
              </div>
              <small className="fault">{errors.tech}</small>
            </fieldset>
            <div className="pair">
              <label>
                Repository language
                <select
                  id="language"
                  value={d.language}
                  onChange={(e) => patch({ language: e.target.value })}
                >
                  <option>{source.language}</option>
                </select>
              </label>
              <label>
                Difficulty
                <select
                  value={d.difficulty}
                  onChange={(e) =>
                    patch({ difficulty: e.target.value as Draft["difficulty"] })
                  }
                >
                  {levels.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
            <p>
              Skills guide contributors. Only account, capacity, deadline,
              consent and specification checks control eligibility.
            </p>
          </>
        )}
        {(Object.keys(fields) as (keyof typeof fields)[])
          .filter(
            (k) =>
              ["skills", "contribution", "docs"].includes(k) === (step === 3),
          )
          .map((k) => (
            <Field
              key={k}
              name={k}
              label={fields[k]}
              value={d[k]}
              errors={errors}
              change={(v) => patch({ [k]: v })}
              multi={k !== "title" && k !== "skills"}
              limit={k === "title" ? policy.maxTitle : policy.maxText}
              hint={
                k === "title"
                  ? policy.minTitle + "–" + policy.maxTitle + " characters"
                  : ""
              }
            />
          ))}
        {step === 2 &&
          (Object.keys(lists) as (keyof typeof lists)[]).map((k) => (
            <div className="stack cut" key={k}>
              <h3>{lists[k]}</h3>
              {d[k].map((value, i) => (
                <div key={i}>
                  <Field
                    name={k + i}
                    label={lists[k] + " " + (i + 1)}
                    value={value}
                    change={(v) =>
                      patch({ [k]: d[k].map((s, n) => (n === i ? v : s)) })
                    }
                    errors={errors}
                  />
                  {d[k].length > 1 && (
                    <Button
                      variant="ghost"
                      onClick={() =>
                        patch({ [k]: d[k].filter((_, n) => i !== n) })
                      }
                    >
                      Remove item {i + 1}
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                disabled={d[k].length >= policy.maxItems}
                onClick={() => patch({ [k]: [...d[k], ""] })}
              >
                + Add item
              </Button>
            </div>
          ))}
      </>
    );
  if (step === 4)
    return (
      <>
        {(Object.keys(modes) as (keyof typeof modes)[]).map((m) => (
          <button
            className="well text-left"
            key={m}
            aria-pressed={m === d.mode}
            onClick={() => patch({ mode: m })}
          >
            <Diagram
              mode={m}
              capacity={
                m === "open-race"
                  ? null
                  : m === "exclusive-assignment"
                    ? 1
                    : d.slots
              }
            />
            <p>{rules[m]}</p>
          </button>
        ))}
        {d.mode === "limited-competition" && (
          <Field
            name="slots"
            label="Claim slots"
            errors={errors}
            value={String(d.slots || "")}
            change={(v) =>
              patch({ slots: /^\d{0,2}$/.test(v) ? Number(v) : 0 })
            }
            decimal
          />
        )}
        <p>
          Mode locks on activation. Review targets {policy.reviewHours} hours.
          Limited and exclusive queues use explicit offers.
        </p>
      </>
    );
  if (step === 5)
    return (
      <>
        <Field
          name="reward"
          label="Developer reward · USD"
          errors={errors}
          value={d.reward}
          decimal
          change={(reward) => patch({ reward })}
          hint={
            "USD " + policy.minReward / 100 + " to " + policy.maxReward / 100
          }
        />
        <Field
          name="duration"
          label="Duration in days"
          errors={errors}
          value={String(d.duration || "")}
          change={(v) =>
            patch({ duration: /^\d{0,3}$/.test(v) ? Number(v) : 0 })
          }
          decimal
          hint={
            policy.minDays +
            "–" +
            policy.maxDays +
            " days from sandbox activation"
          }
        />
        <p>Deadline · {due(d.duration)}</p>
      </>
    );
  if (step === 6 && source)
    return (
      <>
        <Repo o={source} approval={service.consent(source)} />
        <div id="consent" tabIndex={-1}>
          <h3>Provider scenario · {service.consent(source)}</h3>
          <p>
            Only the maintainer can approve paid work. Public visibility and
            repository trust alone are insufficient. The review follows the
            selected issue and submitted terms.
          </p>
          <p>
            Try discovery issues #384–388 for granted, required, pending, denied
            and revoked approval.
          </p>
        </div>
      </>
    );
}
