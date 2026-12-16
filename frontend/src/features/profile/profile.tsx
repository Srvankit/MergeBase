"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Copy, Printer, Fingerprint, ArrowUpRight } from "lucide-react";
import type { PublicCard, Passport } from "@/services/contracts/profile";
import { profiles } from "@/services/providers/mock-profile";
import {
  Metrics,
  Skills,
  Collection,
  History,
  Activity,
  Orbit,
} from "./evidence";
import { version, summary, day, dimensions } from "./engine";
import "./profile.css";
export const address = (card: PublicCard) =>
  "/developers/" + encodeURIComponent(card.slug);
function CopyLinks({ card }: { card: PublicCard }) {
  const [message, set] = useState("");
  return (
    <div className="fp-share">
      <div className="fp-actions">
        {["", ...(card.passport ? ["/passport"] : [])].map((path) => (
          <button
            className="action"
            data-look="outline"
            key={path}
            onClick={async () => {
              try {
                const latest = profiles().lookup(card.slug);
                if (!latest || (path && !latest.passport))
                  return set("Address unavailable");
              } catch {
                return set("Address unavailable");
              }
              const link = new URL(address(card) + path, location.origin).href;
              try {
                await navigator.clipboard.writeText(link);
                set("Copied · " + link);
              } catch {
                set("Copy manually · " + link);
              }
            }}
          >
            <Copy />
            Copy {path ? "passport" : "profile"} address
          </button>
        ))}
      </div>
      <p role="status">
        {message || "Local demonstration · links require this browser’s data."}
      </p>
    </div>
  );
}
function Learning({ card }: { card: PublicCard }) {
  const l = card.learning;
  if (!l && !card.milestones?.length) return null;
  return (
    <section className="fp-panel">
      <h2>Learning evidence</h2>
      <small>
        Local simulation · separate from contributions and credentials
      </small>
      {l && (
        <p>
          Content v{l.version} · Modules completed {l.modules} · Assessments
          passed {l.passed} · Practice checks completed {l.practice} · Completed
          paths · {l.paths.join(", ") || "None completed"}
        </p>
      )}
      {!!card.milestones?.length && (
        <p>Learning previews · {card.milestones.join(" / ")}</p>
      )}
    </section>
  );
}
export function Profile({
  card,
  publicView = false,
}: {
  card: PublicCard;
  publicView?: boolean;
}) {
  const { work } = summary(card),
    featured =
      card.featured?.flatMap((id) => work.filter((w) => w.id === id)) ?? [];
  return (
    <>
      <section className="fp-hero">
        <div>
          <small>Developer record / simulation</small>
          <div className="fp-name">
            <span>
              {card.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </span>
            <h2>{card.name}</h2>
          </div>
          <small>
            @{card.slug}{" "}
            {card.connection && " · GitHub demo " + card.connection}
          </small>
          {card.headline && <h3>{card.headline}</h3>}
          <p>{card.bio}</p>
          {card.interests?.length ? (
            <p>Interests · {card.interests.join(" / ")}</p>
          ) : null}
        </div>
        <Orbit />
      </section>
      <Metrics card={card} />
      <Learning card={card} />
      {publicView && (
        <>
          <CopyLinks card={card} />
          <div className="fp-actions">
            {card.work && (
              <Link
                className="action"
                data-look="outline"
                href={address(card) + "/contributions"}
              >
                Contribution history
              </Link>
            )}
            {card.passport && (
              <Link
                className="action"
                data-look="primary"
                href={address(card) + "/passport"}
              >
                Open passport <ArrowUpRight />
              </Link>
            )}
          </div>
        </>
      )}
      {featured.length > 0 && (
        <section className="fp-panel">
          <h2>Featured work</h2>
          {featured.map((w) => (
            <p key={w.id}>
              {w.title} · {w.repository} · {w.id}
            </p>
          ))}
        </section>
      )}
      {card.work && (
        <>
          <History card={card} />
          <Activity work={work} />
        </>
      )}
      <Skills card={card} />
      <Collection card={card} />
    </>
  );
}
export function Document({
  card,
  snapshot,
}: {
  card: PublicCard;
  snapshot?: Passport;
}) {
  const { work, repos, coverage } = summary(card);
  return (
    <article className={snapshot ? "fp-paper export-ready" : "fp-paper"}>
      <div className="fp-hero">
        <div>
          <small>
            <Fingerprint /> MergeBase · simulation
          </small>
          <h2>Contribution Passport</h2>
          <h3>{card.name}</h3>
          <p>{card.headline}</p>
          <small>
            MB-{card.subject} / {version}
          </small>
          <small>
            {snapshot
              ? "Generated " + snapshot.generated
              : "Live preview · subject to change"}
          </small>
        </div>
        <Orbit />
      </div>
      <Metrics card={card} />
      <Learning card={card} />
      <section className="fp-panel">
        <h2>Evidence register</h2>
        <p>
          {coverage} of {dimensions.length} dimensions with visible supporting
          evidence · Unrated
        </p>
        {snapshot && (
          <>
            <small>Snapshot / {snapshot.snapshot}</small>
            <p>Included fields · {snapshot.visibility.join(", ")}</p>
          </>
        )}
        <p>Self-reported · {card.skills?.join(", ") || "None shared"}</p>
        <p>Repositories · {repos.join(", ") || "None shared"}</p>
        {work.map((w) => (
          <div key={w.id} className="fp-note">
            <h3>{w.title}</h3>
            <small>
              {w.id} · {w.repository} · {w.issue} · v{w.version}
            </small>
            <p>
              Provider simulation · verified merge {day(w.merged)} · accepted{" "}
              {day(w.at)} · {w.decision}
            </p>
            <p>
              {w.skills.join(", ") || "No skill attribution"} ·{" "}
              {w.attempts.length} attempts
            </p>
          </div>
        ))}
        {!work.length && <p>No accepted evidence available for this view.</p>}
        <p>
          Completed settlements with independent attribution ·{" "}
          {card.settled ?? "Private"}
        </p>
        <p>
          Unsigned demonstration. Historical attribution is incomplete. No
          certification, external verification or hiring guarantee. Printed
          copies can become outdated and cannot be recalled.
        </p>
      </section>
      {card.badges && <Collection card={card} />}
    </article>
  );
}
export function PublicProfile({
  slug,
  path,
}: {
  slug: string;
  path: string[];
}) {
  const [view, set] = useState<{
      card: PublicCard | null;
      snapshot?: Passport;
    }>(),
    [error, warn] = useState(false);
  const mode = path[0] ?? "";
  const capture = useRef<Passport | undefined>(undefined);
  useEffect(() => {
    function read() {
      try {
        const service = profiles(),
          card = service.lookup(slug, mode === "print" || mode === "passport");
        if (
          path.length > 1 ||
          !card ||
          !["", "contributions", "passport", "print"].includes(mode) ||
          ((mode === "passport" || mode === "print") && !card.passport)
        )
          set({ card: null });
        else if (mode === "print") {
          const captured = (capture.current ??= service.snapshot(slug));
          if (JSON.stringify(captured.card) !== JSON.stringify(card))
            set({ card: null });
          else set({ card: captured.card, snapshot: captured });
        } else set({ card });
      } catch {
        warn(true);
      }
    }
    read();
    window.addEventListener("storage", read);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("pageshow", read);
    };
  }, [slug, path.length, mode]);
  const card = view?.card;
  if (!view || error || !card)
    return (
      <div className="wrap py-8 stack">
        <h1 className="page-title">
          {error
            ? "Profile unavailable"
            : view
              ? "Profile or record unavailable"
              : "Loading developer record…"}
        </h1>
        <p>
          {view
            ? "This profile may be hidden or unavailable in this browser."
            : "Checking visibility…"}
        </p>
        <button
          className="action"
          data-look="outline"
          onClick={() => location.reload()}
        >
          Reload
        </button>
      </div>
    );
  return (
    <div className="wrap fp py-8">
      <h1>
        {mode === "print"
          ? "Export preview"
          : mode === "passport"
            ? "Developer passport"
            : mode
              ? "Contribution history"
              : "Developer profile"}
      </h1>
      {mode && <Link href={address(card)}>← Developer profile</Link>}
      {mode === "contributions" ? (
        <>
          <History card={card} />
          {card.work && <Activity work={card.work} />}
        </>
      ) : mode ? (
        <>
          {mode === "print" ? (
            <button
              className="action"
              data-look="primary"
              onClick={() => {
                try {
                  const latest = profiles().lookup(slug, true);
                  if (
                    latest?.passport &&
                    JSON.stringify(latest) === JSON.stringify(card)
                  )
                    window.print();
                  else set({ card: null });
                } catch {
                  set({ card: null });
                }
              }}
            >
              <Printer />
              Print or save PDF
            </button>
          ) : (
            <Link
              className="action"
              data-look="primary"
              href={address(card) + "/print"}
            >
              Preview export
            </Link>
          )}
          <Document card={card} snapshot={view.snapshot} />
          {mode === "passport" && <CopyLinks card={card} />}
        </>
      ) : (
        <Profile card={card} publicView />
      )}
    </div>
  );
}
