import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  Palette,
  MousePointer2,
  TextCursorInput,
  Boxes,
  Layers,
  PanelLeft,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemePicker } from "@/components/layout/theme";
import { AvatarGroup, Badge, Card, LinkAction } from "@/components/ui/core";
import {
  BountyCard,
  DeveloperIdentity,
  VerifiedContribution,
  ReputationBadge,
  Achievement,
  RepositoryMetadata,
  PaymentStatus,
  Sandbox,
  Tags,
} from "@/components/shared/domain";
import {
  SectionHeader,
  PageHeader,
  MetricCard,
} from "@/components/shared/dashboard";
import { Actions, Forms, States, Ledger } from "@/features/preview/examples";
import { getSample } from "@/features/preview/samples";
const sections = [
  ["Foundations", Palette],
  ["Interactions", MousePointer2],
  ["Forms", TextCursorInput],
  ["Feedback", Layers],
  ["Domain", Boxes],
  ["Dashboard", PanelLeft],
] as const;
function Index() {
  return (
    <nav aria-label="Showcase sections" className="row gap-1 lg:grid">
      {sections.map(([name, Icon]) => (
        <Link
          key={name}
          className="item secondary hover:bg-(--hover) hover:text-foreground"
          href={"#" + name.toLowerCase()}
        >
          <Icon aria-hidden />
          {name}
        </Link>
      ))}
    </nav>
  );
}
function Section({
  name,
  children,
}: {
  name: (typeof sections)[number][0];
  children: React.ReactNode;
}) {
  return (
    <section id={name.toLowerCase()} className="stack">
      <SectionHeader title={name}>
        <span className="meta">
          0{sections.findIndex(([n]) => n === name) + 1} / 06
        </span>
      </SectionHeader>
      {children}
    </section>
  );
}
function Foundations() {
  return (
    <Section name="Foundations">
      <div className="grid gap-4 sm:grid-cols-[1.6fr_1fr]">
        <div className="blueprint panel relative grid min-h-48 place-items-center">
          <span className="meta absolute top-4 left-5">
            01A · Primary lockup
          </span>
          <div className="scale-125">
            <Logo />
          </div>
          <span className="meta absolute right-4 bottom-3">Provisional</span>
        </div>
        <Card className="stack content-between">
          <span className="caption">Mark / Monochrome</span>
          <div className="row gap-5">
            <Logo icon />
            <Logo icon mono />
          </div>
          <hr />
          <Logo compact />
        </Card>
      </div>
      <Card className="stack">
        <div className="row justify-between">
          <h3 className="card-title">Colour palette</h3>
          <span className="meta">Semantic tokens</span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-5">
          {[
            "background",
            "surface",
            "elevated",
            "border",
            "foreground",
            "primary",
            "success",
            "warning",
            "error",
            "information",
          ].map((t) => (
            <div key={t}>
              <div
                style={{ background: "var(--" + t + ")" }}
                className="mb-2 h-14 rounded-md border"
              />
              <code className="caption">{t}</code>
            </div>
          ))}
        </div>
        <details>
          <summary className="secondary py-2">Interaction tokens</summary>
          <div className="row">
            {[
              "secondary",
              "accent",
              "muted",
              "input",
              "ring",
              "disabled",
              "selection",
              "hover",
              "active",
              "overlay",
            ].map((t) => (
              <span className="row meta" key={t}>
                <span
                  className="size-5 rounded border"
                  style={{ background: "var(--" + t + ")" }}
                />
                {t}
              </span>
            ))}
          </div>
        </details>
      </Card>
      <Card className="stack">
        <h3 className="card-title">Typography</h3>
        {[
          "display",
          "page-title",
          "section-title",
          "card-title",
          "body-text",
          "secondary",
          "small",
          "label",
          "caption",
          "meta",
          "amount",
        ].map((t) => (
          <div key={t} className="row justify-between border-t pt-3">
            <span className={t}>
              {t === "amount"
                ? "1,234.56"
                : t === "meta"
                  ? "src/components"
                  : "Contribute"}
            </span>
            <code className="caption">{t}</code>
          </div>
        ))}
        <h3 className="card-title">Spacing · 4px base</h3>
        <div className="row items-end">
          {[1, 2, 3, 4, 6, 8, 12, 16].map((n) => (
            <div key={n} className="meta">
              <div
                className="mb-2 w-5 rounded-sm bg-primary"
                style={{ height: "calc(var(--unit) * " + n + ")" }}
              />
              {4 * n}
            </div>
          ))}
        </div>
      </Card>
    </Section>
  );
}
export default async function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  const sample = await getSample();
  return (
    <>
      <header className="sticky top-0 z-(--sticky) border-b bg-background">
        <div className="wrap row min-h-(--header) justify-between gap-1">
          <Link href="/" className="flex">
            <Logo compact />
          </Link>
          <ThemePicker />
        </div>
      </header>
      <div className="wrap grid items-start gap-6 py-8 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-12 lg:py-12">
        <aside className="lg:sticky lg:top-24">
          <p className="meta mb-3 pl-2 uppercase tracking-widest">
            Library · F01
          </p>
          <Index />
          <hr className="my-4" />
          <Link
            href="/design-system/application"
            className="item text-primary hover:underline"
          >
            App shell <ArrowUpRight aria-hidden />
          </Link>
          <Link className="item secondary hover:underline" href="/">
            Public shell <ArrowUpRight aria-hidden />
          </Link>
        </aside>
        <main className="stack min-w-0 gap-12">
          <PageHeader
            title="Design system"
            description="Brand, components and interaction patterns. All examples use sample data."
          >
            <Badge tone="primary">Development only</Badge>
          </PageHeader>
          <Foundations />
          <Section name="Interactions">
            <Actions />
          </Section>
          <Section name="Forms">
            <Forms />
          </Section>
          <Section name="Feedback">
            <States />
          </Section>
          <Section name="Domain">
            <div className="row justify-between">
              <h3 className="card-title">Bounty · Sample</h3>
              <Sandbox />
            </div>
            <BountyCard {...sample} />
            <Card className="stack">
              <h3 className="card-title">Developer · Sample</h3>
              <div className="row justify-between">
                <DeveloperIdentity {...sample.developer} />
                <AvatarGroup names={sample.people} />
              </div>
              <div className="row">
                <ReputationBadge level={sample.developer.level} />
                <VerifiedContribution />
                <Achievement text={sample.achievement} />
              </div>
              <Tags items={sample.tags} />
              <hr />
              <h3 className="card-title">Repository · Sample</h3>
              <RepositoryMetadata
                repository={sample.repository}
                activity={sample.activity}
              />
              <hr />
              <h3 className="card-title">Financial presentation</h3>
              <PaymentStatus
                state={sample.funding}
                value={sample.bounty.reward}
              />
            </Card>
          </Section>
          <Section name="Dashboard">
            <MetricCard title="Sample transactions" description="Sandbox only">
              {sample.transactions.length}
            </MetricCard>
            <Ledger sample={sample} />
            <div className="row">
              <LinkAction href="/design-system/application">
                Application navigation
              </LinkAction>
              <LinkAction href="/">Public navigation</LinkAction>
            </div>
          </Section>
        </main>
      </div>
    </>
  );
}
