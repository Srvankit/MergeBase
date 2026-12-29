"use client";
import { useState, useRef, createContext, useContext } from "react";
import Link from "next/link";
import { Desk } from "../identity/desk";
import { Live, Resource, useCommand, type Access } from "../identity/live";
import { Shell } from "@/components/layout/shell";
import { Button, Card } from "@/components/ui/core";
import {
  learning,
  visibleProgress,
  submitLearning,
  type Submission,
  type Lesson,
  type Progress,
} from "@/services/api/education";
import type { Scope } from "@/services/api/scope";

export function Practice() {
  return <Learn practice />;
}
export function Catalogue() {
  return <Learn />;
}
function Learn({ practice = false }: { practice?: boolean }) {
  return (
    <Shell>
      <main className="wrap stack py-10">
        <h1 className="text-4xl font-semibold">
          {practice ? "Practice Arena" : "Learning Centre"}
        </h1>
        <p>
          Educational progress is separate from paid work and professional
          reputation.
        </p>
        <Live guest={(scope) => <Lessons scope={scope} practice={practice} />}>
          {(a) => (
            <Lessons
              scope={a.scope}
              practice={practice}
              access={a.user.active === "Learner" ? a : undefined}
            />
          )}
        </Live>
      </main>
    </Shell>
  );
}
export function LearnerDesk() {
  return (
    <Desk title="Learning Centre" role="Learner">
      {(a) => <Lessons scope={a.scope} access={a} />}
    </Desk>
  );
}
function Lessons({
  scope,
  access,
  practice,
}: {
  scope: Scope;
  access?: Access;
  practice?: boolean;
}) {
  const [cursor, next] = useState("");
  return (
    <Resource
      key={cursor}
      load={() =>
        learning(scope, false, {
          ...(cursor ? { cursor } : {}),
          ...(practice ? { filter: "kind=practice" } : {}),
        })
      }
    >
      {(catalogue) => {
        const items = catalogue.items.filter((x): x is Lesson => "kind" in x);
        if (!items.length) return <p>No published content.</p>;
        const list = (tag?: string, progress: Progress[] = []) => (
          <div className="stack">
            {items.map((item) => (
              <Card className="stack" key={item.id}>
                <small>
                  {item.kind} · Edition {item.edition}
                </small>
                <h2>{item.title}</h2>
                <p className="whitespace-pre-wrap">{item.body}</p>
                {access && tag ? (
                  <Activity
                    key={tag + item.id}
                    item={item}
                    access={access}
                    tag={tag}
                    previous={progress.find(
                      (p) => p.id === item.id && p.edition === item.edition,
                    )}
                  />
                ) : (
                  <Link href="/workspace">Continue with a Learner account</Link>
                )}
              </Card>
            ))}
            {catalogue.cursor && (
              <Button onClick={() => next(catalogue.cursor!)}>
                More lessons
              </Button>
            )}
          </div>
        );
        return access ? (
          <Resource<{ items: Progress[]; tag: string }>
            load={(signal) => visibleProgress(scope, items, !!practice, signal)}
          >
            {(data) => (
              <RevisionProvider key={data.tag} tag={data.tag}>
                {list(data.tag, data.items)}
              </RevisionProvider>
            )}
          </Resource>
        ) : (
          list()
        );
      }}
    </Resource>
  );
}
const Revision = createContext<React.RefObject<string> | null>(null);
function RevisionProvider({
  tag,
  children,
}: {
  tag: string;
  children: React.ReactNode;
}) {
  const current = useRef(tag);
  return <Revision.Provider value={current}>{children}</Revision.Provider>;
}
function Activity({
  access,
  item,
  tag,
  previous,
}: {
  access: Access;
  item: Lesson;
  tag: string;
  previous?: Progress;
}) {
  const { pending, run, feedback } = useCommand();
  const [current, set] = useState({ item: previous, tag });
  const revision = useContext(Revision);
  function send(input: Submission) {
    void run(
      () =>
        submitLearning(
          access.scope,
          access.user.csrf,
          item.id,
          item.edition,
          revision?.current ?? current.tag,
          input,
        ),
      (result) => {
        if (revision) revision.current = result.tag;
        set(result);
      },
    );
  }
  const actions = {
    path: ["enroll"],
    lesson: ["begin", "complete"],
    assessment: ["quiz"],
    practice: ["start"],
    module: [],
  } as const;
  return (
    <>
      {current.item && (
        <p role="status">
          {current.item.state}{" "}
          {current.item.grade !== null &&
            " · Grade " + current.item.grade + "%"}{" "}
          {current.item.diagnostic} {current.item.achievements.join(" · ")}
        </p>
      )}
      <div className="row">
        {actions[item.kind].map((action) => (
          <Button
            key={action}
            disabled={pending}
            onClick={() => send({ operation: "learn", action })}
          >
            {action}
          </Button>
        ))}
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => send({ operation: "learn", action: "save" })}
        >
          Save
        </Button>
      </div>
      {item.kind === "assessment" && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            send({
              operation: "assess",
              action:
                (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                  "value",
                ) === "draft"
                  ? "draft"
                  : "grade",
              answers: Object.fromEntries(
                item.questions.map((q) => [q.id, f.getAll(q.id).map(String)]),
              ),
            });
          }}
        >
          {item.questions.map((q) => (
            <fieldset key={q.id}>
              <legend>{q.prompt}</legend>
              {q.choices.map((v) => (
                <label key={v} className="row">
                  <input type="checkbox" name={q.id} value={v} />
                  {v}
                </label>
              ))}
            </fieldset>
          ))}
          <Button disabled={pending} type="submit" value="draft">
            Save answers
          </Button>
          <Button type="submit" disabled={pending}>
            Submit assessment
          </Button>
        </form>
      )}
      {item.kind === "practice" && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              v = f.get("choice");
            send({
              operation: "practice",
              notes: String(f.get("notes")),
              sample: String(f.get("sample")),
              checked: f.has("checked"),
              choice: v === "a" || v === "b" ? v : "",
            });
          }}
        >
          <label>
            Notes
            <textarea className="field" required name="notes" />
          </label>
          <label>
            Sample
            <textarea className="field" name="sample" />
          </label>
          <label>
            Choice
            <select name="choice">
              <option value="">None</option>
              <option>a</option>
              <option>b</option>
            </select>
          </label>
          <label>
            <input type="checkbox" name="checked" /> Reviewed my work
          </label>
          <Button type="submit" disabled={pending}>
            Submit practice
          </Button>
        </form>
      )}
      {feedback}
    </>
  );
}
