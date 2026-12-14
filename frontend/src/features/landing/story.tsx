import {
  Check,
  GitMerge,
  GitPullRequest,
  FileCode2,
  BookOpen,
  Search,
  Users,
  GraduationCap,
  Coins,
  BriefcaseBusiness,
  BadgeCheck,
} from "lucide-react";
import {
  DeveloperIdentity,
  Achievement,
  VerifiedContribution,
  ReputationBadge,
  Tags,
  PaymentStatus,
  Activity,
} from "@/components/shared/domain";
import { AvatarGroup } from "@/components/ui/core";
import { brand } from "@/config/brand";
import { journey, workflow, finance, roadmap } from "./content";
import { Intro } from "./heading";
import { Competition, Lessons } from "./interactive";
import type { LandingData } from "./data";
const icons = [
  Search,
  BookOpen,
  GraduationCap,
  GitPullRequest,
  Coins,
  BadgeCheck,
  BriefcaseBusiness,
];
export function RouteMap() {
  return (
    <div className="route-map wrap">
      <div className="row justify-between">
        <strong>{brand.tagline}</strong>
        <span className="caption">Planned developer journey</span>
      </div>
      <ol>
        {icons.map((Icon, i) => (
          <li key={i}>
            <a href={"#step-" + i}>
              <Icon aria-hidden size={20} />
              {journey[i]![0]}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
export function Features({ sample: s }: LandingData) {
  return (
    <section id="features" className="band wrap">
      <Intro
        tag="The open-source developer economy"
        title="Know what you’re taking on."
      >
        A good issue can be hard to find. {brand.name} brings the scope, people
        and funding behind a change into one planned workspace.
      </Intro>
      <div className="bento">
        <article className="enter">
          <h3>Find work that fits</h3>
          <p>
            Separate funded requests from the backlog and narrow the search to
            your stack.
          </p>
          <div className="mini">
            <div className="row">
              <Search size={16} /> {s.tags[0]}{" "}
              <span className="ml-auto text-primary">Funded</span>
            </div>
            <hr />
            <span className="row">
              <FileCode2 />
              {s.issue.title}
            </span>
          </div>
        </article>
        <article className="enter">
          <h3>Check the acceptance criteria</h3>
          <p>Agree on what counts before writing code.</p>
          <div className="mini">
            {["Reproduce the bug", "Pass the retry tests"].map((x) => (
              <span className="row" key={x}>
                <Check className="text-primary" size={16} />
                {x}
              </span>
            ))}
          </div>
        </article>
        <article className="enter">
          <h3>See who’s involved</h3>
          <p>Check participation rules and active claims upfront.</p>
          <div className="mini">
            <AvatarGroup names={s.people} />
            <span className="meta">Open Race · Sample</span>
          </div>
        </article>
        <article className="enter">
          <h3>Show the work behind a skill</h3>
          <p>
            Turn fragmented pull requests into evidence a future team can
            inspect.
          </p>
          <div className="mini">
            <div className="row">
              <GitPullRequest />#{s.pull}
              <span className="grow border-t border-dashed border-primary" />
              <GitMerge />
              <VerifiedContribution />
            </div>
          </div>
        </article>
      </div>
      <p className="caption mt-3">
        Illustrative feature previews · Sample repository and contributors
      </p>
    </section>
  );
}
export function Process({ sample: s }: LandingData) {
  return (
    <>
      <section id="workflow" className="band wrap split">
        <div className="sticky-story">
          <Intro tag="How it works" title="From issue to impact.">
            Follow a funded issue through submission, review and settlement. A
            merge alone never releases money.
          </Intro>
          <div className="row meta mt-6">
            <GitPullRequest /> Issue #{s.issue.number}{" "}
            <span className="text-primary">→</span> PR #{s.pull} · Sample
          </div>
        </div>
        <ol className="rail">
          {workflow.map(([name, text], i) => (
            <li className="enter" key={name}>
              <span>0{i + 1}</span>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="modes" className="band wrap split">
        <Intro tag="Competition modes" title="Who else can take part?">
          A bounty’s mode determines who can participate. The first pull request
          has no automatic right to a reward. The diagrams show examples, not
          fixed limits.
        </Intro>
        <Competition sample={s} />
      </section>
    </>
  );
}
export function Career({ sample: s }: LandingData) {
  return (
    <>
      <section id="journey" className="band wrap split">
        <div className="sticky-story">
          <Intro tag="For developers" title="Build a body of work.">
            A possible path from your first practice patch to work you can show
            a hiring team. Follow it at your own pace.
          </Intro>
          <div className="mt-8 hidden md:block">
            <svg viewBox="0 0 480 220" className="journey-chart" aria-hidden>
              <defs>
                <pattern
                  id="dots"
                  width="14"
                  height="14"
                  patternUnits="userSpaceOnUse"
                >
                  <circle
                    cx="7"
                    cy="7"
                    r="1"
                    fill="var(--input)"
                    opacity=".45"
                  />
                </pattern>
              </defs>
              <rect width="480" height="220" fill="url(#dots)" />
              <g fill="none" strokeWidth="2">
                <path
                  d="M27 180H110Q130 180 130 160V132Q130 112 150 112H287Q307 112 307 92V58Q307 38 327 38H453"
                  stroke="var(--border)"
                />
                <path
                  className="climb"
                  pathLength="1"
                  d="M27 180H110Q130 180 130 160V132Q130 112 150 112H287Q307 112 307 92V58Q307 38 327 38H453"
                  stroke="var(--primary)"
                />
                {icons.map((Icon, i) => (
                  <g
                    key={i}
                    transform={
                      "translate(" +
                      [27, 100, 160, 218, 276, 345, 453][i] +
                      " " +
                      [180, 180, 112, 112, 112, 38, 38][i] +
                      ")"
                    }
                  >
                    <circle
                      r="20"
                      fill="var(--surface)"
                      stroke="var(--primary)"
                    />
                    <Icon x="-9" y="-9" size={18} stroke="var(--foreground)" />
                  </g>
                ))}
              </g>
            </svg>
          </div>
        </div>
        <ol className="rail">
          {journey.map(([name, title, text], i) => (
            <li className="enter" id={"step-" + i} key={name}>
              <span>{name}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="band wrap split" id="talent">
        <article className="panel stack passport enter">
          <div className="row justify-between">
            <span className="meta">Sample passport</span>
            <ReputationBadge level={s.developer.level} />
          </div>
          <DeveloperIdentity {...s.developer} />
          <Tags items={s.tags} />
          <hr />
          <p className="caption">Review history · Quality & collaboration</p>
          {s.history.map((t) => (
            <div className="row" key={t}>
              <GitMerge size={16} className="text-primary" />
              {t}
            </div>
          ))}
          <Activity text={s.activity} />
          <div className="row">
            <VerifiedContribution />
            <Achievement text={s.achievement} />
          </div>
        </article>
        <Intro
          tag="Contribution passport · Planned"
          title="A record you can stand behind."
        >
          Show the repositories, reviewed changes and skills behind your
          profile. A new contributor starts unrated. You choose whether teams
          can find your profile.
        </Intro>
      </section>
      <section id="learn" className="band wrap split">
        <Intro
          tag="Learning & practice · Planned"
          title="Try it on a practice branch."
        >
          Learn Git in small steps, then test a change in a guided repository.
          Practice achievements stay separate from verified paid work.
        </Intro>
        <Lessons sample={s} />
      </section>
    </>
  );
}
export function Partners({ sample: s }: LandingData) {
  return (
    <>
      <section id="maintainers" className="band wrap split">
        <Intro tag="For maintainers" title="Keep control of your repository.">
          Define the acceptance criteria, choose a competition mode and review
          proposed changes. Maintainers can withdraw consent or opt out.
        </Intro>
        <div className="panel stack enter">
          <div className="row justify-between">
            <span className="meta">Sample review</span>
            <span>{s.repository.fullName}</span>
          </div>
          <h3>{s.issue.title}</h3>
          <pre className="diff">
            <code>
              − retry(request.url)
              <br />
              <span className="text-primary">+ retry(request.clone())</span>
            </code>
          </pre>
          <p className="row secondary">
            <GitPullRequest size={16} />
            Awaiting maintainer review
          </p>
        </div>
      </section>
      <section id="funders" className="band wrap">
        <Intro
          tag="For funders · Planned"
          title="Follow the reward, step by step."
        >
          Funding reserves a reward for a defined task. Activation also requires
          verified maintainer consent. Acceptance confirms the work. Settlement
          has its own checks and authorization.
        </Intro>
        <div className="panel stack mt-8">
          <PaymentStatus state={s.funding} value={s.bounty.reward} />
          <ol className="flow">
            {finance.map((step, i) => (
              <li className="enter" key={step}>
                <span className="meta">0{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <p className="caption">
            Illustrative lifecycle only. No funds move in this preview.
          </p>
        </div>
      </section>
      <section className="band wrap split" id="companies">
        <Intro
          tag="For companies · Planned"
          title="Start the conversation with a real change."
        >
          Discover developers who choose to share their work. Review their
          approach to a bug, a test or a code review. Paid trials and enterprise
          tools are longer-term plans.
        </Intro>
        <div className="blueprint panel grid place-items-center py-16">
          <div className="panel stack enter">
            <span className="meta">Sample · Opted into discovery</span>
            <DeveloperIdentity {...s.developer} />
            <Tags items={s.tags} />
            <p className="row">
              <Users size={16} />
              Repository collaboration
            </p>
          </div>
        </div>
      </section>
      <section className="band wrap" id="roadmap">
        <Intro tag="Roadmap" title="Where we’re headed." />
        <ol className="flow">
          {roadmap.map(([stage, name, text]) => (
            <li className="enter" key={stage}>
              <span className="meta">{stage}</span>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
