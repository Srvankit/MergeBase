"use client";
import { useState } from "react";
import { GitPullRequest, Code2, Check, GitMerge } from "lucide-react";
import {
  Button,
  ButtonGroup,
  Avatar,
  Badge,
  Card,
  Progress,
} from "@/components/ui/core";
import { Tabs } from "@/components/ui/interactive";
import {
  RepositoryMetadata,
  BountyCard,
  Tags,
  IssueReference,
  DeveloperIdentity,
  ReputationBadge,
} from "@/components/shared/domain";
import type { LandingData } from "./data";
import { Slide, Indicator } from "./motion";
import { categories, modes } from "./content";
function Choice({
  label,
  options,
  index,
  select,
}: {
  label: string;
  options: string[];
  index: number;
  select: (n: number) => void;
}) {
  return (
    <ButtonGroup label={label}>
      {options.map((name, i) => (
        <Button
          key={name}
          className="relative"
          variant="ghost"
          aria-pressed={i === index}
          onClick={() => select(i)}
        >
          {name}
          {index === i && <Indicator id={label} />}
        </Button>
      ))}
    </ButtonGroup>
  );
}
export function Explorer({ sample: s }: LandingData) {
  const [category, set] = useState(0);
  const [tech, filter] = useState("All technologies");
  const example = s.opportunities[category - 1];
  const technologies = [
    "All technologies",
    ...new Set([...s.tags, ...s.opportunities.flatMap((x) => x.tags)]),
  ];
  const [kind, description] = categories[category]!;
  return (
    <div className="window panel">
      <div className="row justify-between border-b pb-4">
        <span className="meta">Product preview / Sample data</span>
        <Badge tone="primary">Interactive</Badge>
      </div>
      <Tabs
        label="Product preview"
        items={{
          Opportunities: (
            <div className="stack">
              <div className="row justify-between">
                <Choice
                  label="Opportunity type"
                  options={categories.map((c) => c[0]!)}
                  index={category}
                  select={(i) => {
                    set(i);
                    filter(technologies[0]!);
                  }}
                />
                <label className="relative">
                  <span className="sr-only">Technology filter</span>
                  <select
                    className="field"
                    value={tech}
                    onChange={(e) => {
                      const value = e.target.value;
                      filter(value);
                      if (
                        value !== technologies[0] &&
                        !(example?.tags ?? s.tags).includes(value)
                      )
                        set(
                          s.tags.includes(value)
                            ? 0
                            : 1 +
                                s.opportunities.findIndex((x) =>
                                  x.tags.includes(value),
                                ),
                        );
                    }}
                  >
                    {technologies.map((v, i) => (
                      <option key={i} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div aria-live="polite">
                <Slide key={kind}>
                  <p className="secondary">{description}</p>
                  {example ? (
                    <Card className="stack">
                      <RepositoryMetadata
                        repository={s.repository}
                        activity={s.activity}
                      />
                      <h3 className="section-title">
                        <IssueReference {...example} />
                      </h3>
                      <Tags items={example.tags} />
                      <div>
                        <Badge>{example.kind} · No paid claim</Badge>
                      </div>
                    </Card>
                  ) : (
                    <BountyCard {...s} />
                  )}
                </Slide>
              </div>
            </div>
          ),
          Repository: (
            <Slide>
              <RepositoryMetadata
                repository={s.repository}
                activity={s.activity}
              />
              <h3 className="section-title">{s.issue.title}</h3>
              <p className="secondary">Acceptance criteria</p>
              <p className="row">
                <Check />
                Retain custom headers on the second request.
              </p>
              <p className="row">
                <Check />
                Add a regression test for retried requests.
              </p>
            </Slide>
          ),
          Activity: (
            <Slide>
              <div className="row">
                <DeveloperIdentity {...s.developer} />
                <ReputationBadge level={s.developer.level} />
              </div>
              {s.history.map((t) => (
                <p key={t} className="row border-t pt-3">
                  <GitMerge className="text-primary" />
                  {t}
                </p>
              ))}
            </Slide>
          ),
        }}
      />
    </div>
  );
}
export function Competition({ sample: s }: LandingData) {
  const [mode, set] = useState(0);
  const active = [3, 1, 2][mode]!;
  return (
    <div className="stack">
      <Choice
        label="Competition"
        options={modes.map((m) => m[0]!)}
        index={mode}
        select={set}
      />
      <div className="panel stack" aria-live="polite">
        <p className="meta">Sample participation · {active} active</p>
        <div className="flex items-center justify-between py-4">
          <div className="stack">
            {s.people.map((name, i) => (
              <div className="row gap-2" key={name}>
                <Avatar name={name} />
                <span className="caption">
                  {i < active ? "Active" : "Outside"}
                </span>
              </div>
            ))}
          </div>
          <svg
            className="min-w-0 flex-1 text-primary"
            height="140"
            viewBox="0 0 300 140"
            preserveAspectRatio="none"
            aria-hidden
          >
            <g key={mode}>
              {[18, 70, 122].map((y, i) => (
                <path
                  key={y}
                  className={i < active ? "draw" : ""}
                  pathLength="1"
                  d={"M8 " + y + " C140 " + y + " 160 70 292 70"}
                  stroke={i < active ? "currentColor" : "var(--border)"}
                  strokeWidth="2"
                  fill="none"
                />
              ))}
            </g>
          </svg>
          <div className="stack justify-items-center">
            <GitPullRequest />
            <span className="caption">Review</span>
          </div>
        </div>
        <Slide key={mode}>
          <p>{modes[mode]![1]}</p>
        </Slide>
      </div>
    </div>
  );
}
export function Lessons({ sample: s }: LandingData) {
  return (
    <Card className="stack">
      <p className="meta">Sample learning path</p>
      <Tabs
        label="Practice lessons"
        items={Object.fromEntries(
          s.courses.map((c, i) => [
            "0" + (i + 1),
            <Slide key={c.title}>
              <Code2 className="text-primary" />
              <h3 className="section-title">{c.title}</h3>
              <p>{c.task}</p>
              <Progress label={c.title} value={c.progress} />
              <span className="meta">{c.progress}% · Practice only</span>
            </Slide>,
          ]),
        )}
      />
    </Card>
  );
}
